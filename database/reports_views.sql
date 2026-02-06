-- =============================================================================
-- ERP Reports Database Views
-- Run this SQL in your Supabase SQL Editor
-- These views provide read-only data for the Reports module
-- All business logic (calculations, aggregations) is done here, NOT in frontend
-- =============================================================================
-- 
-- UPDATED: 2026-02-05 - Fixed payment allocation for multi-invoice orders
-- Payment is now allocated PROPORTIONALLY based on invoice share of order total
-- 
-- SCHEMA NOTE: order_payments table has order_id only (NO invoice_id)
--              All payments are order-level payments
-- =============================================================================

-- -----------------------------------------------------------------------------
-- 1) v_invoice_register - Complete invoice listing with PROPORTIONAL payment allocation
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
-- 2) v_payment_register - Complete payment listing (FIXED - order-level payments)
-- Shows Order ID as primary reference + ALL related invoices
-- -----------------------------------------------------------------------------
CREATE OR REPLACE VIEW v_payment_register AS
WITH order_invoices AS (
    -- Get ALL invoice numbers for each order as a comma-separated list
    SELECT 
        order_id,
        string_agg(invoice_number, ', ' ORDER BY invoice_number) AS invoice_numbers,
        COUNT(*) AS invoice_count
    FROM invoices
    GROUP BY order_id
)
SELECT 
    p.id AS payment_id,
    p.created_at::date AS payment_date,
    COALESCE(o.customer_id, NULL) AS customer_id,
    COALESCE(o.customer_name, 'Unknown') AS customer_name,
    p.order_id,
    oi.invoice_numbers,  -- All invoices: "INV-000001, INV-000002, INV-000003"
    oi.invoice_count,    -- Number of invoices for this order
    COALESCE(p.payment_mode, 'cash') AS payment_mode,
    COALESCE(p.amount, 0) AS amount,
    p.created_by,
    p.created_at
FROM order_payments p
LEFT JOIN orders o ON p.order_id = o.id
LEFT JOIN order_invoices oi ON p.order_id = oi.order_id
ORDER BY p.created_at DESC;

-- Grant access
GRANT SELECT ON v_payment_register TO authenticated;

-- -----------------------------------------------------------------------------
-- 3) v_outstanding_invoices - Unpaid/partial invoices with ageing (FIXED)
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
-- 4) v_customer_ledger - Transaction ledger per customer
-- Note: Running balance requires ordering by date within RPC for accuracy
-- -----------------------------------------------------------------------------
CREATE OR REPLACE VIEW v_customer_ledger AS
SELECT 
    customer_id,
    customer_name,
    txn_date,
    txn_type,
    ref_no,
    debit_amount,
    credit_amount
FROM (
    -- Invoices as debits
    SELECT 
        o.customer_id,
        o.customer_name,
        i.created_at::date AS txn_date,
        'invoice' AS txn_type,
        i.invoice_number AS ref_no,
        COALESCE(i.total_amount, 0) AS debit_amount,
        0 AS credit_amount,
        i.created_at AS sort_date
    FROM invoices i
    LEFT JOIN orders o ON i.order_id = o.id
    WHERE o.customer_id IS NOT NULL
    
    UNION ALL
    
    -- Payments as credits
    SELECT 
        o.customer_id,
        o.customer_name,
        p.created_at::date AS txn_date,
        'payment' AS txn_type,
        p.id::text AS ref_no,
        0 AS debit_amount,
        COALESCE(p.amount, 0) AS credit_amount,
        p.created_at AS sort_date
    FROM order_payments p
    LEFT JOIN orders o ON p.order_id = o.id
    WHERE o.customer_id IS NOT NULL
) ledger
ORDER BY customer_id, txn_date, sort_date;

-- Grant access
GRANT SELECT ON v_customer_ledger TO authenticated;

-- -----------------------------------------------------------------------------
-- 5) v_dispatch_register - Dispatch tracking (ERP-grade)
-- -----------------------------------------------------------------------------
CREATE OR REPLACE VIEW v_dispatch_register AS
SELECT 
    d.id AS dispatch_id,
    d.created_at::date AS dispatch_date,
    d.order_id,
    o.order_number,
    i.id AS invoice_id,
    i.invoice_number,
    o.customer_name,
    CASE 
        WHEN d.is_reversed THEN 'reversed'
        ELSE 'dispatched'
    END AS dispatch_status,
    COALESCE(i.status, 'pending') AS invoice_status,
    COALESCE(o.payment_status, 'pending') AS payment_status,
    d.created_by,
    d.created_at,
    d.updated_at AS last_updated
FROM dispatches d
LEFT JOIN orders o ON d.order_id = o.id
LEFT JOIN invoices i ON i.order_id = o.id
ORDER BY d.created_at DESC;

-- Grant access
GRANT SELECT ON v_dispatch_register TO authenticated;

-- -----------------------------------------------------------------------------
-- 6) v_sales_summary_daily - Daily sales aggregation
-- -----------------------------------------------------------------------------
CREATE OR REPLACE VIEW v_sales_summary_daily AS
SELECT 
    i.created_at::date AS sales_date,
    COUNT(DISTINCT i.id) AS invoices_count,
    COALESCE(SUM(i.subtotal), 0) AS taxable_total,
    COALESCE(SUM(i.gst_amount), 0) AS gst_total,
    COALESCE(SUM(i.total_amount), 0) AS grand_total
FROM invoices i
WHERE i.status != 'cancelled'
GROUP BY i.created_at::date
ORDER BY sales_date DESC;

-- Grant access
GRANT SELECT ON v_sales_summary_daily TO authenticated;

-- -----------------------------------------------------------------------------
-- 6b) v_sales_summary_monthly - Monthly sales aggregation
-- -----------------------------------------------------------------------------
CREATE OR REPLACE VIEW v_sales_summary_monthly AS
SELECT 
    DATE_TRUNC('month', i.created_at)::date AS sales_month,
    TO_CHAR(i.created_at, 'YYYY-MM') AS month_key,
    TO_CHAR(i.created_at, 'Mon YYYY') AS month_label,
    COUNT(DISTINCT i.id) AS invoices_count,
    COALESCE(SUM(i.subtotal), 0) AS taxable_total,
    COALESCE(SUM(i.gst_amount), 0) AS gst_total,
    COALESCE(SUM(i.total_amount), 0) AS grand_total
FROM invoices i
WHERE i.status != 'cancelled'
GROUP BY DATE_TRUNC('month', i.created_at), TO_CHAR(i.created_at, 'YYYY-MM'), TO_CHAR(i.created_at, 'Mon YYYY')
ORDER BY sales_month DESC;

-- Grant access
GRANT SELECT ON v_sales_summary_monthly TO authenticated;

-- -----------------------------------------------------------------------------
-- 7) v_product_sales - Product-wise sales aggregation
-- -----------------------------------------------------------------------------
CREATE OR REPLACE VIEW v_product_sales AS
SELECT 
    ii.sku,
    ii.product_name,
    COALESCE(pc.name, 'Uncategorized') AS category_name,
    COALESCE(SUM(ii.cartons), 0) AS total_cartons_sold,
    COALESCE(SUM(ii.qty_pcs), 0) AS total_pcs_sold,
    COALESCE(SUM(ii.line_total), 0) AS taxable_total,
    COALESCE(SUM(ii.line_total * 0.05), 0) AS gst_total,  -- 5% GST for confectionery
    COALESCE(SUM(ii.line_total * 1.05), 0) AS grand_total,
    COUNT(DISTINCT i.id) AS invoices_count
FROM invoice_items ii
LEFT JOIN invoices i ON ii.invoice_id = i.id
LEFT JOIN products p ON ii.sku = p.sku
LEFT JOIN product_categories pc ON p.category_id = pc.id
WHERE i.status != 'cancelled'
GROUP BY ii.sku, ii.product_name, pc.name
ORDER BY grand_total DESC;

-- Grant access
GRANT SELECT ON v_product_sales TO authenticated;

-- -----------------------------------------------------------------------------
-- 8) v_data_quality_pricing_coverage - Admin data quality metrics
-- -----------------------------------------------------------------------------
CREATE OR REPLACE VIEW v_data_quality_pricing_coverage AS
WITH product_counts AS (
    SELECT COUNT(*) AS total_products FROM products WHERE is_active = true
),
price_list_coverage AS (
    SELECT 
        pl.id AS price_list_id,
        pl.name AS price_list_name,
        COUNT(DISTINCT pli.sku) AS covered_products
    FROM price_lists pl
    LEFT JOIN price_list_items pli ON pl.id = pli.price_list_id
    WHERE pl.is_active = true
    GROUP BY pl.id, pl.name
)
SELECT 
    plc.price_list_name,
    pc.total_products - plc.covered_products AS missing_price_list_items_count,
    0 AS missing_levels_count,  -- Placeholder for customer level coverage
    0 AS missing_conversions_count,  -- Placeholder for UOM conversion coverage
    NOW() AS last_checked_at
FROM price_list_coverage plc
CROSS JOIN product_counts pc
ORDER BY missing_price_list_items_count DESC;

-- Grant access (admin only in practice via RLS)
GRANT SELECT ON v_data_quality_pricing_coverage TO authenticated;

-- -----------------------------------------------------------------------------
-- 9) v_invoice_kpis - KPI aggregations for invoice register
-- -----------------------------------------------------------------------------
CREATE OR REPLACE VIEW v_invoice_kpis AS
SELECT 
    COUNT(*) AS total_invoices,
    COALESCE(SUM(total_amount), 0) AS total_value,
    COUNT(*) FILTER (WHERE created_at::date = CURRENT_DATE) AS today_invoices,
    COALESCE(SUM(total_amount) FILTER (WHERE created_at::date = CURRENT_DATE), 0) AS today_value,
    COUNT(*) FILTER (WHERE status = 'pending') AS pending_count,
    COUNT(*) FILTER (WHERE status = 'paid') AS paid_count
FROM invoices;

-- Grant access
GRANT SELECT ON v_invoice_kpis TO authenticated;

-- -----------------------------------------------------------------------------
-- 10) v_receivables_kpis - KPI aggregations for receivables/outstanding (FIXED)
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
-- 11) v_ageing_buckets_summary - Ageing bucket aggregations (FIXED)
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
-- End of Reports Views
-- =============================================================================
