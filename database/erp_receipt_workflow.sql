-- =====================================================
-- ERP Receipt Workflow Upgrade - Phase 1
-- Industry-Standard Receipt System (Tally/Busy Style)
-- =====================================================

-- =====================================================
-- STEP 1: Add new columns to order_payments
-- =====================================================

-- Add receipt_no column (unique, auto-generated)
ALTER TABLE order_payments 
ADD COLUMN IF NOT EXISTS receipt_no TEXT UNIQUE;

-- Add status column (POSTED / VOID)
ALTER TABLE order_payments 
ADD COLUMN IF NOT EXISTS status TEXT DEFAULT 'POSTED' 
CHECK (status IN ('POSTED', 'VOID'));

-- Add balance_after_receipt (customer's total outstanding after this receipt)
ALTER TABLE order_payments 
ADD COLUMN IF NOT EXISTS balance_after_receipt NUMERIC(12,2);

-- Add remarks column (additional notes beyond reference_note)
ALTER TABLE order_payments 
ADD COLUMN IF NOT EXISTS remarks TEXT;

-- Add payment_date (separate from created_at for backdating)
ALTER TABLE order_payments 
ADD COLUMN IF NOT EXISTS payment_date DATE DEFAULT CURRENT_DATE;

-- Add voided_at and voided_by for audit trail
ALTER TABLE order_payments 
ADD COLUMN IF NOT EXISTS voided_at TIMESTAMPTZ;

ALTER TABLE order_payments 
ADD COLUMN IF NOT EXISTS voided_by UUID REFERENCES auth.users(id);

ALTER TABLE order_payments 
ADD COLUMN IF NOT EXISTS void_reason TEXT;

-- =====================================================
-- STEP 2: Create receipt number sequence
-- =====================================================

-- Create sequence for receipt numbers
CREATE SEQUENCE IF NOT EXISTS receipt_no_seq START WITH 1 INCREMENT BY 1;

-- Function to generate receipt number (RCPT-0001 format)
CREATE OR REPLACE FUNCTION generate_receipt_number()
RETURNS TEXT AS $$
DECLARE
    v_next_val INTEGER;
BEGIN
    SELECT nextval('receipt_no_seq') INTO v_next_val;
    RETURN 'RCPT-' || LPAD(v_next_val::TEXT, 4, '0');
END;
$$ LANGUAGE plpgsql;

-- =====================================================
-- STEP 3: Create payment_allocations table
-- =====================================================

CREATE TABLE IF NOT EXISTS payment_allocations (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    payment_id UUID NOT NULL REFERENCES order_payments(id) ON DELETE CASCADE,
    invoice_id UUID NOT NULL REFERENCES invoices(id) ON DELETE CASCADE,
    allocated_amount NUMERIC(12,2) NOT NULL CHECK (allocated_amount > 0),
    created_at TIMESTAMPTZ DEFAULT NOW(),
    
    -- Ensure one allocation per payment-invoice pair
    UNIQUE(payment_id, invoice_id)
);

-- Index for performance
CREATE INDEX IF NOT EXISTS idx_payment_allocations_payment ON payment_allocations(payment_id);
CREATE INDEX IF NOT EXISTS idx_payment_allocations_invoice ON payment_allocations(invoice_id);

-- Grant access
GRANT ALL ON payment_allocations TO authenticated;

-- =====================================================
-- STEP 4: Trigger to auto-generate receipt_no on INSERT
-- =====================================================

CREATE OR REPLACE FUNCTION trg_generate_receipt_no()
RETURNS TRIGGER AS $$
BEGIN
    -- Only generate if receipt_no is not already set
    IF NEW.receipt_no IS NULL THEN
        NEW.receipt_no := generate_receipt_number();
    END IF;
    
    -- Set payment_date if not provided
    IF NEW.payment_date IS NULL THEN
        NEW.payment_date := CURRENT_DATE;
    END IF;
    
    -- Set default status
    IF NEW.status IS NULL THEN
        NEW.status := 'POSTED';
    END IF;
    
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Drop and recreate trigger
DROP TRIGGER IF EXISTS trg_order_payments_receipt_no ON order_payments;
CREATE TRIGGER trg_order_payments_receipt_no
    BEFORE INSERT ON order_payments
    FOR EACH ROW
    EXECUTE FUNCTION trg_generate_receipt_no();

-- =====================================================
-- STEP 5: Function to calculate customer outstanding balance
-- =====================================================

CREATE OR REPLACE FUNCTION get_customer_outstanding(p_customer_id UUID)
RETURNS NUMERIC AS $$
DECLARE
    v_total_invoiced NUMERIC := 0;
    v_total_paid NUMERIC := 0;
BEGIN
    -- Total invoiced amount for this customer
    SELECT COALESCE(SUM(i.total_amount), 0)
    INTO v_total_invoiced
    FROM invoices i
    JOIN orders o ON i.order_id = o.id
    WHERE o.customer_id = p_customer_id
    AND i.status != 'cancelled';
    
    -- Total paid (only POSTED payments)
    SELECT COALESCE(SUM(op.amount), 0)
    INTO v_total_paid
    FROM order_payments op
    JOIN orders o ON op.order_id = o.id
    WHERE o.customer_id = p_customer_id
    AND op.status = 'POSTED';
    
    RETURN v_total_invoiced - v_total_paid;
END;
$$ LANGUAGE plpgsql;

-- =====================================================
-- STEP 6: Function to record payment with allocations
-- =====================================================

CREATE OR REPLACE FUNCTION record_payment_with_receipt(
    p_order_id UUID,
    p_amount NUMERIC,
    p_payment_mode TEXT,
    p_reference_note TEXT DEFAULT NULL,
    p_remarks TEXT DEFAULT NULL,
    p_payment_date DATE DEFAULT CURRENT_DATE
)
RETURNS JSON AS $$
DECLARE
    v_payment_id UUID;
    v_receipt_no TEXT;
    v_customer_id UUID;
    v_balance_before NUMERIC;
    v_balance_after NUMERIC;
    v_remaining_amount NUMERIC := p_amount;
    v_invoice RECORD;
    v_allocate_amount NUMERIC;
BEGIN
    -- Get customer_id from order
    SELECT customer_id INTO v_customer_id
    FROM orders WHERE id = p_order_id;
    
    IF v_customer_id IS NULL THEN
        RAISE EXCEPTION 'Order not found or has no customer';
    END IF;
    
    -- Calculate balance BEFORE this payment
    v_balance_before := get_customer_outstanding(v_customer_id);
    
    -- Calculate balance AFTER this payment
    v_balance_after := v_balance_before - p_amount;
    
    -- Insert payment record (trigger will generate receipt_no)
    INSERT INTO order_payments (
        order_id, amount, payment_mode, reference_note, remarks,
        payment_date, balance_after_receipt, created_by, status
    ) VALUES (
        p_order_id, p_amount, p_payment_mode, p_reference_note, p_remarks,
        p_payment_date, v_balance_after, auth.uid(), 'POSTED'
    )
    RETURNING id, receipt_no INTO v_payment_id, v_receipt_no;
    
    -- Auto-allocate to unpaid/partially paid invoices (FIFO - oldest first)
    FOR v_invoice IN 
        SELECT 
            i.id AS invoice_id,
            i.total_amount,
            COALESCE(SUM(pa.allocated_amount), 0) AS already_paid,
            i.total_amount - COALESCE(SUM(pa.allocated_amount), 0) AS due_amount
        FROM invoices i
        LEFT JOIN payment_allocations pa ON i.id = pa.invoice_id
        LEFT JOIN order_payments op ON pa.payment_id = op.id AND op.status = 'POSTED'
        WHERE i.order_id = p_order_id
        AND i.status != 'cancelled'
        GROUP BY i.id, i.total_amount, i.created_at
        HAVING i.total_amount - COALESCE(SUM(pa.allocated_amount), 0) > 0
        ORDER BY i.created_at ASC
    LOOP
        EXIT WHEN v_remaining_amount <= 0;
        
        -- Calculate how much to allocate to this invoice
        v_allocate_amount := LEAST(v_remaining_amount, v_invoice.due_amount);
        
        -- Insert allocation
        INSERT INTO payment_allocations (payment_id, invoice_id, allocated_amount)
        VALUES (v_payment_id, v_invoice.invoice_id, v_allocate_amount);
        
        -- Update invoice paid_amount
        UPDATE invoices 
        SET paid_amount = COALESCE(paid_amount, 0) + v_allocate_amount,
            payment_status = CASE 
                WHEN COALESCE(paid_amount, 0) + v_allocate_amount >= total_amount THEN 'paid'
                ELSE 'partial'
            END
        WHERE id = v_invoice.invoice_id;
        
        v_remaining_amount := v_remaining_amount - v_allocate_amount;
    END LOOP;
    
    RETURN json_build_object(
        'success', true,
        'payment_id', v_payment_id,
        'receipt_no', v_receipt_no,
        'amount', p_amount,
        'balance_before', v_balance_before,
        'balance_after', v_balance_after
    );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- =====================================================
-- STEP 7: Function to VOID a receipt (full reversal)
-- =====================================================

CREATE OR REPLACE FUNCTION void_receipt(
    p_payment_id UUID,
    p_void_reason TEXT
)
RETURNS JSON AS $$
DECLARE
    v_payment RECORD;
    v_customer_id UUID;
    v_allocation RECORD;
BEGIN
    -- Get payment details
    SELECT op.*, o.customer_id
    INTO v_payment
    FROM order_payments op
    JOIN orders o ON op.order_id = o.id
    WHERE op.id = p_payment_id;
    
    IF v_payment IS NULL THEN
        RAISE EXCEPTION 'Payment not found';
    END IF;
    
    IF v_payment.status = 'VOID' THEN
        RAISE EXCEPTION 'Payment is already voided';
    END IF;
    
    v_customer_id := v_payment.customer_id;
    
    -- Reverse all allocations
    FOR v_allocation IN 
        SELECT * FROM payment_allocations WHERE payment_id = p_payment_id
    LOOP
        -- Reduce invoice paid_amount
        UPDATE invoices 
        SET paid_amount = GREATEST(0, COALESCE(paid_amount, 0) - v_allocation.allocated_amount),
            payment_status = CASE 
                WHEN GREATEST(0, COALESCE(paid_amount, 0) - v_allocation.allocated_amount) <= 0 THEN 'pending'
                WHEN GREATEST(0, COALESCE(paid_amount, 0) - v_allocation.allocated_amount) < total_amount THEN 'partial'
                ELSE 'paid'
            END
        WHERE id = v_allocation.invoice_id;
    END LOOP;
    
    -- Delete allocations
    DELETE FROM payment_allocations WHERE payment_id = p_payment_id;
    
    -- Mark payment as VOID
    UPDATE order_payments
    SET status = 'VOID',
        voided_at = NOW(),
        voided_by = auth.uid(),
        void_reason = p_void_reason,
        -- Recalculate balance after void
        balance_after_receipt = get_customer_outstanding(v_customer_id)
    WHERE id = p_payment_id;
    
    RETURN json_build_object(
        'success', true,
        'message', 'Receipt voided successfully',
        'receipt_no', v_payment.receipt_no,
        'voided_amount', v_payment.amount
    );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- =====================================================
-- STEP 8: Update existing payments with receipt numbers
-- =====================================================

-- Generate receipt numbers for existing payments that don't have one
DO $$
DECLARE
    v_payment RECORD;
BEGIN
    FOR v_payment IN 
        SELECT id FROM order_payments 
        WHERE receipt_no IS NULL 
        ORDER BY created_at ASC
    LOOP
        UPDATE order_payments 
        SET receipt_no = generate_receipt_number(),
            status = COALESCE(status, 'POSTED'),
            payment_date = COALESCE(payment_date, created_at::date)
        WHERE id = v_payment.id;
    END LOOP;
END $$;

-- =====================================================
-- STEP 9: Grant permissions
-- =====================================================

GRANT EXECUTE ON FUNCTION generate_receipt_number() TO authenticated;
GRANT EXECUTE ON FUNCTION get_customer_outstanding(UUID) TO authenticated;
GRANT EXECUTE ON FUNCTION record_payment_with_receipt(UUID, NUMERIC, TEXT, TEXT, TEXT, DATE) TO authenticated;
GRANT EXECUTE ON FUNCTION void_receipt(UUID, TEXT) TO authenticated;

-- =====================================================
-- VERIFICATION
-- =====================================================

-- Check order_payments structure
-- SELECT column_name, data_type FROM information_schema.columns 
-- WHERE table_name = 'order_payments' ORDER BY ordinal_position;

-- Check a sample payment
-- SELECT receipt_no, status, balance_after_receipt, payment_date FROM order_payments LIMIT 5;
