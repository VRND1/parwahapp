-- =============================================================================
-- Category-Based Invoice Generation with Correct GST Rates
-- =============================================================================
-- 
-- FIXED VERSION - Uses correct schema with inventory_items lookup
-- 
-- BUSINESS RULES:
-- 1. Orders with multiple product categories generate SEPARATE invoices
-- 2. GST Rates:
--    - Batteries category: 18% GST
--    - Hair Dye category: 18% GST  
--    - All other products (Confectionery, Toothbrush, etc.): 5% GST
-- 3. Each invoice gets its own invoice number
--
-- RUN THIS IN SUPABASE SQL EDITOR
-- =============================================================================

-- -----------------------------------------------------------------------------
-- 0. Add necessary columns to invoices table (if not exist)
-- -----------------------------------------------------------------------------
DO $$ 
BEGIN
  -- Add gst_rate column to invoices
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'invoices' AND column_name = 'gst_rate') THEN
    ALTER TABLE invoices ADD COLUMN gst_rate NUMERIC(5,2) DEFAULT 5.00;
  END IF;

  -- Add category tracking
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'invoices' AND column_name = 'category_name') THEN
    ALTER TABLE invoices ADD COLUMN category_name TEXT;
  END IF;

  -- Add updated_at column if missing
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'invoices' AND column_name = 'updated_at') THEN
    ALTER TABLE invoices ADD COLUMN updated_at TIMESTAMPTZ DEFAULT NOW();
  END IF;

  -- Add discount_amount column if missing
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'invoices' AND column_name = 'discount_amount') THEN
    ALTER TABLE invoices ADD COLUMN discount_amount NUMERIC(12,2) DEFAULT 0;
  END IF;
END $$;

-- Add uom_code column to invoice_items if missing
DO $$ 
BEGIN
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'invoice_items' AND column_name = 'uom_code') THEN
    ALTER TABLE invoice_items ADD COLUMN uom_code TEXT DEFAULT 'CARTON';
  END IF;
END $$;

-- Set default values for required columns (in case they don't have defaults)
ALTER TABLE invoices ALTER COLUMN gst_amount SET DEFAULT 0;
ALTER TABLE invoices ALTER COLUMN subtotal SET DEFAULT 0;
ALTER TABLE invoices ALTER COLUMN total_amount SET DEFAULT 0;

-- -----------------------------------------------------------------------------
-- 1. Helper function: Determine GST rate based on category name
-- -----------------------------------------------------------------------------
-- Drop existing function first to avoid return type conflicts
DROP FUNCTION IF EXISTS get_gst_rate_for_category(TEXT);
DROP FUNCTION IF EXISTS generate_invoices_by_category(UUID);
DROP FUNCTION IF EXISTS recalc_invoice_totals(UUID, TEXT, NUMERIC);

CREATE OR REPLACE FUNCTION get_gst_rate_for_category(p_category_name TEXT)
RETURNS NUMERIC(5,2)
LANGUAGE plpgsql
IMMUTABLE
AS $$
BEGIN
  -- 18% GST for Batteries and Hair Dye
  IF p_category_name IS NOT NULL AND (
     LOWER(p_category_name) LIKE '%batter%' OR 
     LOWER(p_category_name) LIKE '%hair%' OR 
     LOWER(p_category_name) LIKE '%dye%'
  ) THEN
    RETURN 18.00;
  END IF;
  
  -- 5% GST for everything else (Confectionery, Toothbrush, etc.)
  RETURN 5.00;
END;
$$;

-- Grant execute
GRANT EXECUTE ON FUNCTION get_gst_rate_for_category(TEXT) TO authenticated;

-- -----------------------------------------------------------------------------
-- 2. Main function: Generate separate invoices by category (GST rate)
-- -----------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION generate_invoices_by_category(p_order_id UUID)
RETURNS JSON
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  v_order RECORD;
  v_category RECORD;
  v_item RECORD;
  v_invoice_id UUID;
  v_invoice_number TEXT;
  v_gst_rate NUMERIC(5,2);
  v_subtotal NUMERIC(12,2);
  v_gst_amount NUMERIC(12,2);
  v_total_amount NUMERIC(12,2);
  v_invoices_created INTEGER := 0;
  v_result_invoices JSONB := '[]'::JSONB;
BEGIN
  -- 1. Validate order exists
  SELECT o.id, o.customer_name, o.customer_id, o.price_list_id, o.invoice_status,
         o.order_number
  INTO v_order
  FROM orders o
  WHERE o.id = p_order_id;

  IF v_order.id IS NULL THEN
    RAISE EXCEPTION 'Order % not found', p_order_id;
  END IF;

  -- 2. Delete any existing invoices for this order (clean slate)
  DELETE FROM invoice_items WHERE invoice_id IN (SELECT id FROM invoices WHERE order_id = p_order_id);
  DELETE FROM invoices WHERE order_id = p_order_id;

  -- 3. Get distinct categories from order items
  --    We join order_items -> inventory_items -> products -> product_categories
  FOR v_category IN
    WITH order_cats AS (
      SELECT DISTINCT
        COALESCE(pc.name, 'Uncategorized') AS category_name,
        get_gst_rate_for_category(pc.name) AS gst_rate
      FROM order_items oi
      LEFT JOIN inventory_items ii ON oi.inventory_item_id = ii.id
      LEFT JOIN products p ON ii.sku = p.sku OR ii.product_name = p.product_name
      LEFT JOIN product_categories pc ON p.category_id = pc.id
      WHERE oi.order_id = p_order_id
    )
    SELECT * FROM order_cats ORDER BY gst_rate DESC, category_name
  LOOP
    -- 4. Generate unique invoice number
    SELECT 'INV-' || LPAD((COALESCE(MAX(CAST(REPLACE(invoice_number, 'INV-', '') AS INTEGER)), 0) + 1)::TEXT, 6, '0')
    INTO v_invoice_number
    FROM invoices;

    -- Ensure GST rate is never NULL (default to 5%)
    v_gst_rate := COALESCE(v_category.gst_rate, 5.00);
    v_invoice_id := gen_random_uuid();
    v_subtotal := 0;

    -- 5. Create the invoice record with explicit 0 values
    INSERT INTO invoices (
      id, invoice_number, order_id, category_name, gst_rate,
      subtotal, gst_amount, total_amount, status, created_at
    ) VALUES (
      v_invoice_id, v_invoice_number, p_order_id, v_category.category_name, v_gst_rate,
      0.00::NUMERIC, 0.00::NUMERIC, 0.00::NUMERIC, 'pending', NOW()
    );

    -- 6. Insert invoice items for this category
    FOR v_item IN
      SELECT  
        oi.id AS order_item_id,
        ii.sku,
        ii.product_name,
        COALESCE(oi.quantity, 1) AS item_qty,
        COALESCE(oi.unit_price, 0) AS item_unit_price,
        COALESCE(oi.total_price, 0) AS item_total_price,
        COALESCE(oi.jar_per_carton_snapshot, 12) AS jar_per_carton,
        u.code AS uom_code,
        COALESCE(pc.name, 'Uncategorized') AS cat_name
      FROM order_items oi
      LEFT JOIN inventory_items ii ON oi.inventory_item_id = ii.id
      LEFT JOIN products p ON ii.sku = p.sku OR ii.product_name = p.product_name
      LEFT JOIN product_categories pc ON p.category_id = pc.id
      LEFT JOIN uoms u ON oi.order_uom_id = u.id
      WHERE oi.order_id = p_order_id
        AND COALESCE(pc.name, 'Uncategorized') = v_category.category_name
    LOOP
      -- Calculate line values with NULL protection
      DECLARE
        v_line_subtotal NUMERIC(12,2) := COALESCE(v_item.item_total_price, 0);
        v_line_gst NUMERIC(12,2) := ROUND(COALESCE(v_item.item_total_price, 0) * COALESCE(v_gst_rate, 5.00) / 100, 2);
        v_line_total NUMERIC(12,2) := COALESCE(v_item.item_total_price, 0) + ROUND(COALESCE(v_item.item_total_price, 0) * COALESCE(v_gst_rate, 5.00) / 100, 2);
      BEGIN
        INSERT INTO invoice_items (
          id, invoice_id, order_item_id, sku, product_name,
          hsn_sac, mrp, cartons, jar_per_carton, pcs_per_jar, qty_pcs,
          jar_price, carton_price, line_subtotal,
          gst_percent, gst_line_amount, line_total, uom_code, created_at
        ) VALUES (
          gen_random_uuid(),
          v_invoice_id,
          v_item.order_item_id,
          COALESCE(v_item.sku, 'UNKNOWN'),
          COALESCE(v_item.product_name, 'Unknown Product'),
          '',  -- hsn_sac
          0,   -- mrp
          v_item.item_qty,
          v_item.jar_per_carton,
          1,
          v_item.item_qty * v_item.jar_per_carton,
          COALESCE(v_item.item_unit_price / NULLIF(v_item.jar_per_carton, 0), 0),
          COALESCE(v_item.item_unit_price, 0),
          v_line_subtotal,
          COALESCE(v_gst_rate, 5.00),
          v_line_gst,
          v_line_total,
          COALESCE(v_item.uom_code, 'CARTON'),
          NOW()
        );

        v_subtotal := COALESCE(v_subtotal, 0) + COALESCE(v_line_subtotal, 0);
      END;
    END LOOP;

    -- 7. Update invoice totals with NULL protection
    v_subtotal := COALESCE(v_subtotal, 0);
    v_gst_amount := ROUND(COALESCE(v_subtotal, 0) * COALESCE(v_gst_rate, 5.00) / 100, 2);
    v_total_amount := COALESCE(v_subtotal, 0) + COALESCE(v_gst_amount, 0);

    UPDATE invoices
    SET subtotal = COALESCE(v_subtotal, 0),
        gst_amount = COALESCE(v_gst_amount, 0),
        total_amount = COALESCE(v_total_amount, 0)
    WHERE id = v_invoice_id;

    -- Track created invoices
    v_invoices_created := v_invoices_created + 1;
    v_result_invoices := v_result_invoices || jsonb_build_object(
      'invoice_id', v_invoice_id,
      'invoice_number', v_invoice_number,
      'category_name', v_category.category_name,
      'gst_rate', v_gst_rate,
      'subtotal', v_subtotal,
      'gst_amount', v_gst_amount,
      'total_amount', v_total_amount
    );
  END LOOP;

  -- 8. Update order status
  UPDATE orders 
  SET invoice_status = 'invoiced',
      updated_at = NOW()
  WHERE id = p_order_id;

  -- 9. Return result
  RETURN json_build_object(
    'success', true,
    'order_id', p_order_id,
    'invoices_count', v_invoices_created,
    'invoices', v_result_invoices
  );
END;
$$;

-- Grant execute
GRANT EXECUTE ON FUNCTION generate_invoices_by_category(UUID) TO authenticated;

-- -----------------------------------------------------------------------------
-- 3. Updated recalc_invoice_totals with dynamic GST rate
-- -----------------------------------------------------------------------------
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
  v_subtotal NUMERIC(12,2);
  v_discount_amount NUMERIC(12,2);
  v_discounted_subtotal NUMERIC(12,2);
  v_gst_rate NUMERIC(5,2);
  v_gst_amount NUMERIC(12,2);
  v_total_amount NUMERIC(12,2);
BEGIN
  -- Validate inputs
  IF p_discount_type NOT IN ('PERCENT', 'AMOUNT') THEN
    RAISE EXCEPTION 'Invalid discount type. Must be PERCENT or AMOUNT.';
  END IF;

  IF p_discount_value < 0 THEN
    RAISE EXCEPTION 'Discount value cannot be negative.';
  END IF;

  -- Get subtotal and GST rate from invoice
  SELECT 
    COALESCE(SUM(ii.line_subtotal), 0),
    COALESCE(i.gst_rate, 5.00)
  INTO v_subtotal, v_gst_rate
  FROM invoices i
  LEFT JOIN invoice_items ii ON ii.invoice_id = i.id
  WHERE i.id = p_invoice_id
  GROUP BY i.id, i.gst_rate;

  IF v_subtotal IS NULL THEN
    -- Fallback to invoice's stored subtotal
    SELECT subtotal, COALESCE(gst_rate, 5.00)
    INTO v_subtotal, v_gst_rate
    FROM invoices WHERE id = p_invoice_id;
  END IF;

  IF v_subtotal IS NULL OR v_subtotal = 0 THEN
    RAISE EXCEPTION 'Invoice not found or has no items.';
  END IF;

  -- Calculate discount
  IF p_discount_type = 'PERCENT' THEN
    IF p_discount_value > 100 THEN
      RAISE EXCEPTION 'Percentage discount cannot exceed 100.';
    END IF;
    v_discount_amount := ROUND(v_subtotal * p_discount_value / 100, 2);
  ELSE
    IF p_discount_value > v_subtotal THEN
      RAISE EXCEPTION 'Fixed discount cannot exceed subtotal of %.', v_subtotal;
    END IF;
    v_discount_amount := ROUND(p_discount_value, 2);
  END IF;

  -- Calculate final amounts
  v_discounted_subtotal := v_subtotal - v_discount_amount;
  v_gst_amount := ROUND(v_discounted_subtotal * v_gst_rate / 100, 2);
  v_total_amount := v_discounted_subtotal + v_gst_amount;

  -- Update invoice
  UPDATE invoices
  SET subtotal = v_subtotal,
      discount_type = p_discount_type,
      discount_value = p_discount_value,
      discount_amount = v_discount_amount,
      gst_amount = v_gst_amount,
      total_amount = v_total_amount,
      updated_at = NOW()
  WHERE id = p_invoice_id;

  RETURN json_build_object(
    'success', true,
    'invoice_id', p_invoice_id,
    'subtotal', v_subtotal,
    'discount_type', p_discount_type,
    'discount_value', p_discount_value,
    'discount_amount', v_discount_amount,
    'discounted_subtotal', v_discounted_subtotal,
    'gst_rate', v_gst_rate,
    'gst_amount', v_gst_amount,
    'total_amount', v_total_amount
  );
END;
$$;

-- Grant execute
GRANT EXECUTE ON FUNCTION recalc_invoice_totals(UUID, TEXT, NUMERIC) TO authenticated;

-- -----------------------------------------------------------------------------
-- 4. View to list all invoices per order
-- -----------------------------------------------------------------------------
CREATE OR REPLACE VIEW v_order_invoices AS
SELECT 
  i.id AS invoice_id,
  i.invoice_number,
  i.order_id,
  o.order_number,
  o.customer_name,
  i.category_name,
  COALESCE(i.gst_rate, 5.00) AS gst_rate,
  i.subtotal,
  COALESCE(i.discount_amount, 0) AS discount_amount,
  i.gst_amount,
  i.total_amount,
  i.status,
  i.created_at
FROM invoices i
LEFT JOIN orders o ON i.order_id = o.id
ORDER BY i.created_at DESC;

GRANT SELECT ON v_order_invoices TO authenticated;

-- =============================================================================
-- USAGE EXAMPLES:
-- =============================================================================
-- 
-- Generate invoices (one per category/GST rate):
--   SELECT generate_invoices_by_category('order-uuid');
--
-- Apply discount to specific invoice:
--   SELECT recalc_invoice_totals('invoice-uuid', 'PERCENT', 10);
--
-- View all invoices for an order:
--   SELECT * FROM v_order_invoices WHERE order_id = 'order-uuid';
--
-- =============================================================================

COMMENT ON FUNCTION generate_invoices_by_category IS 
  'Generates separate invoices per product category. 18% GST for batteries/hair dye, 5% for others.';
