-- =============================================================================
-- FIX: Proportional Payment Allocation for Multi-Invoice Orders
-- =============================================================================
-- 
-- PROBLEM: When a payment is made at the ORDER level and the order has multiple
--          invoices (e.g., one per category), the payment was being attributed
--          to EACH invoice fully, causing inflated "paid" amounts.
--
-- SOLUTION: Allocate order-level payments PROPORTIONALLY across invoices
--           based on each invoice's share of the total order value.
--
-- SCHEMA NOTE: The order_payments table only has order_id, NOT invoice_id
--              All payments are order-level payments
--
-- RUN THIS IN SUPABASE SQL EDITOR
-- =============================================================================


-- -----------------------------------------------------------------------------
-- STEP 1: First run this query to find your order-148's order_id
-- -----------------------------------------------------------------------------
-- Run this to find the order_id for verification:
-- 
-- SELECT id, order_number, customer_name 
-- FROM orders 
-- WHERE order_number LIKE '%148%';
--
-- Copy the 'id' value (UUID) for use in verification queries later.
-- -----------------------------------------------------------------------------


-- -----------------------------------------------------------------------------
-- DROP existing views first to avoid conflicts
-- -----------------------------------------------------------------------------
DROP VIEW IF EXISTS v_invoice_register CASCADE;
DROP VIEW IF EXISTS v_outstanding_invoices CASCADE;
DROP VIEW IF EXISTS v_receivables_kpis CASCADE;
DROP VIEW IF EXISTS v_ageing_buckets_summary CASCADE;


-- -----------------------------------------------------------------------------
-- 1) v_invoice_register - FIXED with proportional payment allocation
-- -----------------------------------------------------------------------------
CREATE OR REPLACE VIEW v_invoice_register AS
WITH 
-- Step 1: Calculate total amount per order (sum of all invoice totals for that order)
order_totals AS (
    SELECT 
        order_id,
        SUM(COALESCE(total_amount, 0)) AS order_total
    FROM invoices
    GROUP BY order_id
),
-- Step 2: Calculate total payments per order from order_payments table
order_payments_sum AS (
    SELECT 
        order_id,
        COALESCE(SUM(amount), 0) AS total_paid
    FROM order_payments
    GROUP BY order_id
),
-- Step 3: Calculate each invoice's proportional share of order payments
invoice_proportional_payments AS (
    SELECT 
        i.id AS invoice_id,
        -- Proportional share of order-level payments based on invoice's share of order total
        CASE 
            WHEN COALESCE(ot.order_total, 0) > 0 
            THEN ROUND(
                COALESCE(ops.total_paid, 0) * COALESCE(i.total_amount, 0) / ot.order_total, 
                2
            )
            ELSE 0
        END AS paid_amount
    FROM invoices i
    LEFT JOIN order_totals ot ON i.order_id = ot.order_id
    LEFT JOIN order_payments_sum ops ON ops.order_id = i.order_id
)
SELECT 
    i.id AS invoice_id,
    i.invoice_number,
    i.created_at::date AS invoice_date,
    i.order_id,
    o.order_number,
    o.customer_id,
    o.customer_name,
    o.customer_level_snapshot,
    o.price_list_id,
    pl.name AS price_list_name,
    COALESCE(i.subtotal, 0) AS subtotal_taxable,
    COALESCE(i.discount_type, 'NONE') AS discount_type,
    COALESCE(i.discount_value, 0) AS discount_value,
    COALESCE(i.discount_amount, 0) AS discount_amount,
    COALESCE(i.subtotal, 0) - COALESCE(i.discount_amount, 0) AS taxable_after_discount,
    COALESCE(i.gst_amount, 0) AS gst_amount,
    COALESCE(i.total_amount, 0) AS grand_total,
    COALESCE(ipp.paid_amount, 0) AS paid_amount,
    GREATEST(0, COALESCE(i.total_amount, 0) - COALESCE(ipp.paid_amount, 0)) AS balance_due,
    COALESCE(i.status, 'pending') AS invoice_status,
    -- Dynamically calculate payment_status based on actual payments
    CASE 
        WHEN COALESCE(ipp.paid_amount, 0) >= COALESCE(i.total_amount, 0) THEN 'paid'
        WHEN COALESCE(ipp.paid_amount, 0) > 0 THEN 'partial'
        ELSE 'unpaid'
    END AS payment_status,
    COALESCE(o.dispatch_status, 'pending') AS dispatch_status,
    i.created_at
FROM invoices i
LEFT JOIN orders o ON i.order_id = o.id
LEFT JOIN price_lists pl ON o.price_list_id = pl.id
LEFT JOIN invoice_proportional_payments ipp ON ipp.invoice_id = i.id
ORDER BY i.created_at DESC;

-- Grant access
GRANT SELECT ON v_invoice_register TO authenticated;


-- -----------------------------------------------------------------------------
-- 2) v_outstanding_invoices - FIXED with proportional payment allocation
-- -----------------------------------------------------------------------------
CREATE OR REPLACE VIEW v_outstanding_invoices AS
WITH 
order_totals AS (
    SELECT 
        order_id,
        SUM(COALESCE(total_amount, 0)) AS order_total
    FROM invoices
    GROUP BY order_id
),
order_payments_sum AS (
    SELECT 
        order_id,
        COALESCE(SUM(amount), 0) AS total_paid
    FROM order_payments
    GROUP BY order_id
),
invoice_proportional_payments AS (
    SELECT 
        i.id AS invoice_id,
        CASE 
            WHEN COALESCE(ot.order_total, 0) > 0 
            THEN ROUND(
                COALESCE(ops.total_paid, 0) * COALESCE(i.total_amount, 0) / ot.order_total, 
                2
            )
            ELSE 0
        END AS paid_amount
    FROM invoices i
    LEFT JOIN order_totals ot ON i.order_id = ot.order_id
    LEFT JOIN order_payments_sum ops ON ops.order_id = i.order_id
)
SELECT 
    i.id AS invoice_id,
    i.invoice_number,
    i.created_at::date AS invoice_date,
    o.customer_id,
    o.customer_name,
    COALESCE(i.total_amount, 0) AS grand_total,
    COALESCE(ipp.paid_amount, 0) AS paid_amount,
    GREATEST(0, COALESCE(i.total_amount, 0) - COALESCE(ipp.paid_amount, 0)) AS balance_due,
    EXTRACT(DAY FROM NOW() - i.created_at)::integer AS ageing_days,
    CASE 
        WHEN EXTRACT(DAY FROM NOW() - i.created_at) <= 7 THEN '0-7'
        WHEN EXTRACT(DAY FROM NOW() - i.created_at) <= 15 THEN '8-15'
        WHEN EXTRACT(DAY FROM NOW() - i.created_at) <= 30 THEN '16-30'
        WHEN EXTRACT(DAY FROM NOW() - i.created_at) <= 60 THEN '31-60'
        ELSE '60+'
    END AS ageing_bucket,
    CASE 
        WHEN COALESCE(ipp.paid_amount, 0) >= COALESCE(i.total_amount, 0) THEN 'paid'
        WHEN COALESCE(ipp.paid_amount, 0) > 0 THEN 'partial'
        ELSE 'unpaid'
    END AS payment_status
FROM invoices i
LEFT JOIN orders o ON i.order_id = o.id
LEFT JOIN invoice_proportional_payments ipp ON ipp.invoice_id = i.id
WHERE COALESCE(i.total_amount, 0) - COALESCE(ipp.paid_amount, 0) > 0
ORDER BY ageing_days DESC, i.created_at DESC;

-- Grant access
GRANT SELECT ON v_outstanding_invoices TO authenticated;


-- -----------------------------------------------------------------------------
-- 3) v_receivables_kpis - FIXED with proportional payment allocation
-- -----------------------------------------------------------------------------
CREATE OR REPLACE VIEW v_receivables_kpis AS
WITH 
order_totals AS (
    SELECT 
        order_id,
        SUM(COALESCE(total_amount, 0)) AS order_total
    FROM invoices
    GROUP BY order_id
),
order_payments_sum AS (
    SELECT 
        order_id,
        COALESCE(SUM(amount), 0) AS total_paid
    FROM order_payments
    GROUP BY order_id
),
invoice_proportional_payments AS (
    SELECT 
        i.id AS invoice_id,
        i.total_amount,
        i.created_at,
        CASE 
            WHEN COALESCE(ot.order_total, 0) > 0 
            THEN ROUND(
                COALESCE(ops.total_paid, 0) * COALESCE(i.total_amount, 0) / ot.order_total, 
                2
            )
            ELSE 0
        END AS paid_amount
    FROM invoices i
    LEFT JOIN order_totals ot ON i.order_id = ot.order_id
    LEFT JOIN order_payments_sum ops ON ops.order_id = i.order_id
),
outstanding AS (
    SELECT 
        invoice_id,
        total_amount,
        paid_amount,
        GREATEST(0, COALESCE(total_amount, 0) - paid_amount) AS balance_due,
        EXTRACT(DAY FROM NOW() - created_at) AS ageing_days
    FROM invoice_proportional_payments
    WHERE COALESCE(total_amount, 0) - paid_amount > 0
)
SELECT 
    COALESCE(SUM(balance_due), 0) AS total_outstanding,
    COUNT(*) FILTER (WHERE paid_amount = 0) AS unpaid_count,
    COUNT(*) FILTER (WHERE paid_amount > 0 AND paid_amount < total_amount) AS partial_count,
    ROUND(COALESCE(AVG(ageing_days), 0)::numeric, 1) AS avg_ageing_days
FROM outstanding;

-- Grant access
GRANT SELECT ON v_receivables_kpis TO authenticated;


-- -----------------------------------------------------------------------------
-- 4) v_ageing_buckets_summary - FIXED with proportional payment allocation
-- -----------------------------------------------------------------------------
CREATE OR REPLACE VIEW v_ageing_buckets_summary AS
WITH 
order_totals AS (
    SELECT 
        order_id,
        SUM(COALESCE(total_amount, 0)) AS order_total
    FROM invoices
    GROUP BY order_id
),
order_payments_sum AS (
    SELECT 
        order_id,
        COALESCE(SUM(amount), 0) AS total_paid
    FROM order_payments
    GROUP BY order_id
),
invoice_proportional_payments AS (
    SELECT 
        i.id AS invoice_id,
        i.total_amount,
        i.created_at,
        CASE 
            WHEN COALESCE(ot.order_total, 0) > 0 
            THEN ROUND(
                COALESCE(ops.total_paid, 0) * COALESCE(i.total_amount, 0) / ot.order_total, 
                2
            )
            ELSE 0
        END AS paid_amount
    FROM invoices i
    LEFT JOIN order_totals ot ON i.order_id = ot.order_id
    LEFT JOIN order_payments_sum ops ON ops.order_id = i.order_id
),
buckets AS (
    SELECT 
        CASE 
            WHEN EXTRACT(DAY FROM NOW() - created_at) <= 7 THEN '0-7'
            WHEN EXTRACT(DAY FROM NOW() - created_at) <= 15 THEN '8-15'
            WHEN EXTRACT(DAY FROM NOW() - created_at) <= 30 THEN '16-30'
            WHEN EXTRACT(DAY FROM NOW() - created_at) <= 60 THEN '31-60'
            ELSE '60+'
        END AS bucket,
        GREATEST(0, COALESCE(total_amount, 0) - paid_amount) AS balance_due
    FROM invoice_proportional_payments
    WHERE COALESCE(total_amount, 0) - paid_amount > 0
)
SELECT 
    bucket,
    COUNT(*) AS invoice_count,
    COALESCE(SUM(balance_due), 0) AS total_amount
FROM buckets
GROUP BY bucket
ORDER BY 
    CASE bucket
        WHEN '0-7' THEN 1
        WHEN '8-15' THEN 2
        WHEN '16-30' THEN 3
        WHEN '31-60' THEN 4
        WHEN '60+' THEN 5
    END;

-- Grant access
GRANT SELECT ON v_ageing_buckets_summary TO authenticated;


-- =============================================================================
-- VERIFICATION QUERIES
-- =============================================================================

-- STEP 1: Find order-148's order_id (run this first)
-- SELECT id, order_number, customer_name FROM orders WHERE order_number LIKE '%148%';

-- STEP 2: After finding the order_id, verify the fix
-- Replace 'YOUR_ORDER_ID' with the actual UUID from step 1
-- SELECT 
--     invoice_number,
--     grand_total,
--     paid_amount,
--     balance_due,
--     payment_status
-- FROM v_invoice_register
-- WHERE order_id = 'YOUR_ORDER_ID';

-- STEP 3: Verify total collected is correct
-- SELECT 
--     SUM(grand_total) as total_invoice_value,
--     SUM(paid_amount) as total_paid_allocated
-- FROM v_invoice_register
-- WHERE order_id = 'YOUR_ORDER_ID';

-- The SUM of paid_amount should equal the actual payment (₹10,000), NOT ₹40,000
-- =============================================================================
