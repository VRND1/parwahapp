-- =============================================
-- Invoice Discount RPC Function
-- =============================================
-- This function recalculates invoice totals after applying a discount.
-- 
-- IMPORTANT: 
-- - Discount is applied ONLY on the invoice subtotal (GST excluded)
-- - After discount, GST (5%) is calculated on the discounted amount
-- - This is the single source of truth for all calculations
-- - Frontend should NOT perform any recalculations
--
-- Usage:
--   SELECT recalc_invoice_totals(
--     p_invoice_id := 'uuid-here',
--     p_discount_type := 'PERCENT',  -- or 'AMOUNT'
--     p_discount_value := 10.00
--   );
-- =============================================

-- First, add the discount columns to the invoices table if they don't exist
DO $$ 
BEGIN
  -- Add discount_type column
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_name = 'invoices' AND column_name = 'discount_type'
  ) THEN
    ALTER TABLE invoices ADD COLUMN discount_type TEXT CHECK (discount_type IN ('PERCENT', 'AMOUNT'));
  END IF;

  -- Add discount_value column
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_name = 'invoices' AND column_name = 'discount_value'
  ) THEN
    ALTER TABLE invoices ADD COLUMN discount_value NUMERIC(12, 2) DEFAULT 0;
  END IF;

  -- Add discount_amount column
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_name = 'invoices' AND column_name = 'discount_amount'
  ) THEN
    ALTER TABLE invoices ADD COLUMN discount_amount NUMERIC(12, 2) DEFAULT 0;
  END IF;
END $$;

-- Create or replace the RPC function
CREATE OR REPLACE FUNCTION recalc_invoice_totals(
  p_invoice_id UUID,
  p_discount_type TEXT,
  p_discount_value NUMERIC
)
RETURNS JSON
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  v_subtotal NUMERIC(12, 2);
  v_discount_amount NUMERIC(12, 2);
  v_discounted_subtotal NUMERIC(12, 2);
  v_gst_amount NUMERIC(12, 2);
  v_total_amount NUMERIC(12, 2);
  v_result JSON;
BEGIN
  -- Validate discount type
  IF p_discount_type NOT IN ('PERCENT', 'AMOUNT') THEN
    RAISE EXCEPTION 'Invalid discount type. Must be PERCENT or AMOUNT.';
  END IF;

  -- Validate discount value
  IF p_discount_value < 0 THEN
    RAISE EXCEPTION 'Discount value cannot be negative.';
  END IF;

  -- Get current subtotal (sum of line_total from invoice_items)
  -- This is the pre-discount, pre-GST amount based on line items
  SELECT COALESCE(SUM(line_subtotal), 0) INTO v_subtotal
  FROM invoice_items
  WHERE invoice_id = p_invoice_id;

  IF v_subtotal = 0 THEN
    -- Try getting subtotal from the invoice itself
    SELECT subtotal INTO v_subtotal
    FROM invoices
    WHERE id = p_invoice_id;
  END IF;

  IF v_subtotal IS NULL OR v_subtotal = 0 THEN
    RAISE EXCEPTION 'Invoice not found or has no items.';
  END IF;

  -- Calculate discount amount based on type
  IF p_discount_type = 'PERCENT' THEN
    IF p_discount_value > 100 THEN
      RAISE EXCEPTION 'Percentage discount cannot exceed 100%%.';
    END IF;
    v_discount_amount := ROUND((v_subtotal * p_discount_value / 100), 2);
  ELSE
    IF p_discount_value > v_subtotal THEN
      RAISE EXCEPTION 'Fixed discount cannot exceed subtotal of %.', v_subtotal;
    END IF;
    v_discount_amount := ROUND(p_discount_value, 2);
  END IF;

  -- Calculate discounted subtotal
  v_discounted_subtotal := v_subtotal - v_discount_amount;

  -- Calculate GST (5%) on the discounted subtotal
  v_gst_amount := ROUND((v_discounted_subtotal * 0.05), 2);

  -- Calculate final total
  v_total_amount := v_discounted_subtotal + v_gst_amount;

  -- Update the invoice with new values
  UPDATE invoices
  SET 
    subtotal = v_subtotal,
    discount_type = p_discount_type,
    discount_value = p_discount_value,
    discount_amount = v_discount_amount,
    gst_amount = v_gst_amount,
    total_amount = v_total_amount,
    updated_at = NOW()
  WHERE id = p_invoice_id;

  -- Return the updated values
  v_result := json_build_object(
    'success', true,
    'invoice_id', p_invoice_id,
    'subtotal', v_subtotal,
    'discount_type', p_discount_type,
    'discount_value', p_discount_value,
    'discount_amount', v_discount_amount,
    'discounted_subtotal', v_discounted_subtotal,
    'gst_amount', v_gst_amount,
    'total_amount', v_total_amount
  );

  RETURN v_result;
END;
$$;

-- Grant execute permission to authenticated users
GRANT EXECUTE ON FUNCTION recalc_invoice_totals(UUID, TEXT, NUMERIC) TO authenticated;

-- Add comments for documentation
COMMENT ON FUNCTION recalc_invoice_totals IS 'Recalculates invoice totals after applying a discount. Discount is applied to subtotal, then GST (5%) is calculated on the discounted amount.';
