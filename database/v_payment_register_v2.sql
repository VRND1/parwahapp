-- =====================================================
-- ERP Receipt Workflow - Phase 2
-- Updated v_payment_register View
-- =====================================================

DROP VIEW IF EXISTS v_payment_register;

CREATE OR REPLACE VIEW v_payment_register AS
WITH invoice_allocations AS (
    -- Get allocation details per payment
    SELECT 
        pa.payment_id,
        string_agg(i.invoice_number, ', ' ORDER BY i.invoice_number) AS invoice_numbers,
        COUNT(DISTINCT i.id) AS invoice_count,
        SUM(pa.allocated_amount) AS total_allocated
    FROM payment_allocations pa
    JOIN invoices i ON pa.invoice_id = i.id
    GROUP BY pa.payment_id
),
order_invoices AS (
    -- Fallback: Get all invoices for orders (for payments without allocations)
    SELECT 
        order_id,
        string_agg(invoice_number, ', ' ORDER BY invoice_number) AS invoice_numbers,
        COUNT(*) AS invoice_count
    FROM invoices
    GROUP BY order_id
)
SELECT 
    op.id AS payment_id,
    op.receipt_no,
    COALESCE(op.payment_date, op.created_at::date) AS payment_date,
    o.customer_id,
    COALESCE(o.customer_name, 'Unknown') AS customer_name,
    op.order_id,
    COALESCE(o.order_number, 'ORD-' || LEFT(op.order_id::text, 6)) AS order_number,
    
    -- Prefer allocated invoices, fallback to order invoices
    COALESCE(ia.invoice_numbers, oi.invoice_numbers) AS invoice_numbers,
    COALESCE(ia.invoice_count, oi.invoice_count, 0) AS invoice_count,
    
    op.amount AS amount_received,
    COALESCE(op.payment_mode, 'cash') AS payment_mode,
    
    -- Entered by (user who created the payment)
    op.created_by AS entered_by_id,
    COALESCE(p.full_name, 'System') AS entered_by_name,
    
    -- Reference and remarks
    op.reference_note,
    op.remarks,
    
    -- Status and void info
    COALESCE(op.status, 'POSTED') AS status,
    op.voided_at,
    op.voided_by,
    pv.full_name AS voided_by_name,
    op.void_reason,
    
    -- Balance after this receipt
    op.balance_after_receipt,
    
    -- Timestamps
    op.created_at

FROM order_payments op
LEFT JOIN orders o ON op.order_id = o.id
LEFT JOIN invoice_allocations ia ON op.id = ia.payment_id
LEFT JOIN order_invoices oi ON op.order_id = oi.order_id
LEFT JOIN profiles p ON op.created_by = p.id
LEFT JOIN profiles pv ON op.voided_by = pv.id
ORDER BY op.created_at DESC;

-- Grant access
GRANT SELECT ON v_payment_register TO authenticated;

-- =====================================================
-- Verification Query
-- =====================================================
-- SELECT 
--     receipt_no, payment_date, customer_name, order_number,
--     invoice_numbers, amount_received, payment_mode,
--     entered_by_name, status, balance_after_receipt
-- FROM v_payment_register
-- LIMIT 10;
