-- =====================================================
-- FIX: v_payment_register - Better representation for order-level payments
-- Shows Order Number + ALL related invoices (comma-separated)
-- =====================================================

DROP VIEW IF EXISTS v_payment_register;

-- Create the improved view
-- Shows Order Number as primary reference + list of all related invoices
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
    COALESCE(o.order_number, 'ORD-' || LEFT(p.order_id::text, 6)) AS order_number,  -- Human-readable order number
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

-- Verify: Should show 1 row with order_number and all invoices listed
-- SELECT * FROM v_payment_register;
