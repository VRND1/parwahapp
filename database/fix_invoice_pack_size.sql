-- =============================================================================
-- FIX: Invoice Pack Size (jar_per_carton) Calculation
-- =============================================================================
-- 
-- PROBLEM: Invoice items show wrong pack size (defaulting to 12 instead of 
--          correct values from product_uom_conversions table)
--
-- SOLUTION: Update the generate_invoices_by_category function to fetch the
--           correct conversion factor based on the order UOM and product
--
-- NOTE: This requires the product_uom_conversions table to be properly set up
--       with conversion factors for each product.
--
-- For different categories, the pack size means different things:
-- - Batteries: CARTON -> BOX (10), BOX -> SHEET (10), SHEET -> PCS (10)
-- - Hair Dye: CARTON -> BOX (40), BOX -> PCS (12)
-- - Confectionery: CARTON -> JAR (varies), JAR -> PCS (varies)
--
-- RUN THIS IN SUPABASE SQL EDITOR
-- =============================================================================

-- Drop existing function to recreate with updated logic
DROP FUNCTION IF EXISTS generate_invoices_by_category(UUID);

-- Create helper function to get pack size for a product and UOM
CREATE OR REPLACE FUNCTION get_pack_size_for_uom(
  p_product_id UUID,
  p_uom_code TEXT
)
RETURNS INTEGER
LANGUAGE plpgsql
STABLE
AS $$
DECLARE
  v_from_uom_id UUID;
  v_to_uom_id UUID;
  v_conversion_factor NUMERIC;
  v_category_name TEXT;
BEGIN
  -- Get from_uom_id (the current UOM)
  SELECT id INTO v_from_uom_id 
  FROM uoms 
  WHERE UPPER(code) = UPPER(p_uom_code);
  
  IF v_from_uom_id IS NULL THEN
    RETURN 12; -- Default fallback
  END IF;
  
  -- Get the product's category to determine the UOM hierarchy
  SELECT pc.name INTO v_category_name
  FROM products p
  LEFT JOIN product_categories pc ON p.category_id = pc.id
  WHERE p.id = p_product_id;
  
  -- Determine the "to" UOM based on category and current UOM
  -- Batteries: CARTON -> BOX -> SHEET -> PCS
  -- Hair Dye: CARTON -> BOX -> PCS
  -- Confectionery: CARTON -> JAR -> PCS
  -- Toothbrush: CARTON -> BOX -> PCS
  
  IF v_category_name IS NOT NULL AND LOWER(v_category_name) LIKE '%batter%' THEN
    -- Batteries hierarchy
    SELECT id INTO v_to_uom_id FROM uoms WHERE UPPER(code) = CASE UPPER(p_uom_code)
      WHEN 'CARTON' THEN 'BOX'
      WHEN 'BOX' THEN 'SHEET'
      WHEN 'SHEET' THEN 'PCS'
      ELSE 'PCS'
    END;
  ELSIF v_category_name IS NOT NULL AND (LOWER(v_category_name) LIKE '%hair%' OR LOWER(v_category_name) LIKE '%dye%') THEN
    -- Hair Dye hierarchy
    SELECT id INTO v_to_uom_id FROM uoms WHERE UPPER(code) = CASE UPPER(p_uom_code)
      WHEN 'CARTON' THEN 'BOX'
      WHEN 'BOX' THEN 'PCS'
      ELSE 'PCS'
    END;
  ELSIF v_category_name IS NOT NULL AND (LOWER(v_category_name) LIKE '%toothbrush%' OR LOWER(v_category_name) LIKE '%banat%' OR LOWER(v_category_name) LIKE '%oral%') THEN
    -- Toothbrush hierarchy
    SELECT id INTO v_to_uom_id FROM uoms WHERE UPPER(code) = CASE UPPER(p_uom_code)
      WHEN 'CARTON' THEN 'BOX'
      WHEN 'BOX' THEN 'PCS'
      ELSE 'PCS'
    END;
  ELSE
    -- Confectionery (default) hierarchy
    SELECT id INTO v_to_uom_id FROM uoms WHERE UPPER(code) = CASE UPPER(p_uom_code)
      WHEN 'CARTON' THEN 'JAR'
      WHEN 'JAR' THEN 'PCS'
      ELSE 'PCS'
    END;
  END IF;
  
  IF v_to_uom_id IS NULL THEN
    RETURN 12; -- Default fallback
  END IF;
  
  -- Try to get conversion factor from product_uom_conversions
  SELECT conversion_factor INTO v_conversion_factor
  FROM product_uom_conversions
  WHERE product_id = p_product_id
    AND from_uom_id = v_from_uom_id
    AND to_uom_id = v_to_uom_id;
  
  -- If not found, try reverse
  IF v_conversion_factor IS NULL THEN
    SELECT 1.0 / NULLIF(conversion_factor, 0) INTO v_conversion_factor
    FROM product_uom_conversions
    WHERE product_id = p_product_id
      AND from_uom_id = v_to_uom_id
      AND to_uom_id = v_from_uom_id;
  END IF;
  
  -- If still null, return default based on category
  IF v_conversion_factor IS NULL OR v_conversion_factor <= 0 THEN
    -- Use sensible defaults based on category
    IF v_category_name IS NOT NULL AND LOWER(v_category_name) LIKE '%batter%' THEN
      RETURN 10; -- Default for batteries
    ELSIF v_category_name IS NOT NULL AND (LOWER(v_category_name) LIKE '%hair%' OR LOWER(v_category_name) LIKE '%dye%') THEN
      IF UPPER(p_uom_code) = 'CARTON' THEN
        RETURN 40; -- 40 boxes per carton
      ELSE
        RETURN 12; -- 12 pcs per box
      END IF;
    ELSE
      RETURN 12; -- Default for confectionery
    END IF;
  END IF;
  
  RETURN ROUND(v_conversion_factor)::INTEGER;
END;
$$;

-- Grant execute
GRANT EXECUTE ON FUNCTION get_pack_size_for_uom(UUID, TEXT) TO authenticated;

-- Recreate the main invoice generation function with pack size lookup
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
  v_pack_size INTEGER;
  v_product_id UUID;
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

    -- 5. Create the invoice record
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
        p.id AS product_id,
        COALESCE(oi.quantity, 1) AS item_qty,
        COALESCE(oi.unit_price, 0) AS item_unit_price,
        COALESCE(oi.total_price, 0) AS item_total_price,
        COALESCE(oi.jar_per_carton_snapshot, 12) AS jar_per_carton_from_order,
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
      -- Get the correct pack size from product_uom_conversions
      v_product_id := v_item.product_id;
      
      IF v_product_id IS NOT NULL THEN
        v_pack_size := get_pack_size_for_uom(v_product_id, COALESCE(v_item.uom_code, 'CARTON'));
      ELSE
        v_pack_size := COALESCE(v_item.jar_per_carton_from_order, 12);
      END IF;
      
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
          '',  -- hsn_sac (fetched separately in frontend)
          0,   -- mrp (fetched separately in frontend)
          v_item.item_qty,
          v_pack_size,  -- Use the correctly fetched pack size
          1,
          v_item.item_qty * v_pack_size,
          COALESCE(v_item.item_unit_price / NULLIF(v_pack_size, 0), 0),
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

    -- 7. Update invoice totals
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

-- =============================================================================
-- IMPORTANT: Ensure product_uom_conversions table has the correct data!
-- =============================================================================
-- 
-- For Batteries (e.g., Magic Cell AA Battery):
-- You need to add these conversions to product_uom_conversions:
--
-- INSERT INTO product_uom_conversions (product_id, from_uom_id, to_uom_id, conversion_factor)
-- SELECT 
--   p.id,
--   (SELECT id FROM uoms WHERE code = 'CARTON'),
--   (SELECT id FROM uoms WHERE code = 'BOX'),
--   10  -- 10 BOX per CARTON
-- FROM products p WHERE p.product_name LIKE '%Magic Cell%';
--
-- INSERT INTO product_uom_conversions (product_id, from_uom_id, to_uom_id, conversion_factor)
-- SELECT 
--   p.id,
--   (SELECT id FROM uoms WHERE code = 'BOX'),
--   (SELECT id FROM uoms WHERE code = 'SHEET'),
--   10  -- 10 SHEET per BOX
-- FROM products p WHERE p.product_name LIKE '%Magic Cell%';
--
-- INSERT INTO product_uom_conversions (product_id, from_uom_id, to_uom_id, conversion_factor)
-- SELECT 
--   p.id,
--   (SELECT id FROM uoms WHERE code = 'SHEET'),
--   (SELECT id FROM uoms WHERE code = 'PCS'),
--   10  -- 10 PCS per SHEET
-- FROM products p WHERE p.product_name LIKE '%Magic Cell%';
--
-- =============================================================================

COMMENT ON FUNCTION get_pack_size_for_uom IS 
  'Gets the correct pack size (conversion factor) for a product based on its UOM and category hierarchy';

COMMENT ON FUNCTION generate_invoices_by_category IS 
  'Generates separate invoices per product category with correct pack sizes. 18% GST for batteries/hair dye, 5% for others.';
