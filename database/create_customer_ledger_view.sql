-- =============================================================================
-- CREATE v_customer_ledger view
-- Run this in Supabase SQL Editor to fix the Customer Ledger page
-- =============================================================================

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

-- =============================================================================
-- Verify by running:
-- SELECT DISTINCT customer_id, customer_name FROM v_customer_ledger LIMIT 10;
-- =============================================================================
