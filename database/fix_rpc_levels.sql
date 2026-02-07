-- =============================================================================
-- FINAL CORRECT FIX: Use Price Levels (Customer Level Pricing)
-- =============================================================================
-- 
-- Logic:
-- 1. Get Order -> Customer -> Customer Level (e.g., 'retailer', 'cf', 'dbr')
-- 2. Find Price List Item for the product
-- 3. Get 'landed_price' from price_list_item_levels matching the customer level
--
-- RUN THIS IN SUPABASE SQL EDITOR
-- =============================================================================

DROP FUNCTION IF EXISTS add_order_item_priced_v2(UUID, TEXT, TEXT, NUMERIC);
DROP FUNCTION IF EXISTS add_order_item_priced_v2(UUID, TEXT, TEXT, INTEGER);

CREATE OR REPLACE FUNCTION add_order_item_priced_v2(
  p_order_id UUID,
  p_product_sku TEXT,
  p_order_uom_code TEXT,
  p_order_qty NUMERIC
)
RETURNS JSON
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  v_order RECORD;
  v_customer RECORD;
  v_product RECORD;
  v_inventory_item_id UUID;
  v_uom_id UUID;
  v_unit_price NUMERIC(12,2) := 0;
  v_pack_size INTEGER := 12;
  v_order_item_id UUID;
  v_price_list_id UUID;
  v_pli_id UUID; -- Price List Item ID
BEGIN
  -- 1. Get Order and Customer Info (Need Customer Level)
  SELECT o.*, c.customer_level 
  INTO v_order
  FROM orders o
  LEFT JOIN customers c ON o.customer_id = c.id
  WHERE o.id = p_order_id;

  IF v_order.id IS NULL THEN
    RAISE EXCEPTION 'Order % not found', p_order_id;
  END IF;

  -- 2. Validate Product
  SELECT * INTO v_product FROM products WHERE sku = p_product_sku;
  IF v_product.id IS NULL THEN
    RAISE EXCEPTION 'Product with SKU % not found', p_product_sku;
  END IF;

  -- 3. Get/Create Inventory Item
  SELECT id INTO v_inventory_item_id FROM inventory_items WHERE sku = p_product_sku;
  IF v_inventory_item_id IS NULL THEN
    INSERT INTO inventory_items (id, sku, product_name, current_stock, unit)
    VALUES (gen_random_uuid(), p_product_sku, v_product.product_name, 0, 'PCS')
    RETURNING id INTO v_inventory_item_id;
  END IF;

  -- 4. Get UOM
  SELECT id INTO v_uom_id FROM uoms WHERE UPPER(code) = UPPER(p_order_uom_code);
  IF v_uom_id IS NULL THEN
    SELECT id INTO v_uom_id FROM uoms WHERE UPPER(code) = 'CARTON';
  END IF;

  -- =========================================================================
  -- PRICING LOGIC: Price Lists -> Items -> Levels
  -- =========================================================================
  
  -- A. Determine Price List (Use Order's list, or fallback to 8%)
  v_price_list_id := v_order.price_list_id;
  
  IF v_price_list_id IS NULL THEN
     SELECT id INTO v_price_list_id FROM price_lists WHERE name LIKE '%8%' LIMIT 1;
  END IF;

  -- B. Find the Price List Item entry
  SELECT id INTO v_pli_id 
  FROM price_list_items 
  WHERE price_list_id = v_price_list_id 
    AND product_id = v_product.id
  LIMIT 1;

  -- C. Get Price from LEVELS (using customer_level)
  IF v_pli_id IS NOT NULL AND v_order.customer_level IS NOT NULL THEN
    SELECT landed_price INTO v_unit_price
    FROM price_list_item_levels
    WHERE price_list_item_id = v_pli_id
      AND LOWER(customer_level) = LOWER(v_order.customer_level)
    LIMIT 1;
  END IF;

  -- Fallbacks if level price not found
  IF v_unit_price IS NULL OR v_unit_price = 0 THEN
    -- Try base_price from item itself
    SELECT base_price INTO v_unit_price 
    FROM price_list_items 
    WHERE id = v_pli_id;
  END IF;

  -- If still zero, try calculating from MRP (Safety Net)
  IF (v_unit_price IS NULL OR v_unit_price = 0) AND v_product.mrp IS NOT NULL THEN
    v_unit_price := ROUND(v_product.mrp * 0.92, 2); -- Assumes 8% fallback
  END IF;
  
  -- Final default
  IF v_unit_price IS NULL THEN v_unit_price := 0; END IF;

  -- =========================================================================

  -- 5. Get Pack Size
  SELECT COALESCE(conversion_factor, multiplier, 12)::INTEGER INTO v_pack_size
  FROM product_uom_conversions
  WHERE product_id = v_product.id AND from_uom_id = v_uom_id
  LIMIT 1;
  IF v_pack_size IS NULL OR v_pack_size = 0 THEN v_pack_size := 12; END IF;

  -- 6. Insert Order Item (Using only valid columns)
  v_order_item_id := gen_random_uuid();
  
  INSERT INTO order_items (
    id, order_id, inventory_item_id, quantity, unit_price,
    order_uom_id, jar_per_carton_snapshot, created_at
  ) VALUES (
    v_order_item_id, p_order_id, v_inventory_item_id, 
    p_order_qty::INTEGER, v_unit_price, v_uom_id, v_pack_size, NOW()
  );

  -- 7. Update Order Total
  UPDATE orders
  SET total_amount = COALESCE(total_amount, 0) + (v_unit_price * p_order_qty),
      updated_at = NOW()
  WHERE id = p_order_id;

  RETURN json_build_object(
    'success', true,
    'order_item_id', v_order_item_id,
    'product_name', v_product.product_name,
    'unit_price', v_unit_price,
    'message', 'Price fetched from Levels'
  );
END;
$$;

GRANT EXECUTE ON FUNCTION add_order_item_priced_v2(UUID, TEXT, TEXT, NUMERIC) TO authenticated;

-- Update the legacy function to use the same logic if needed, or leave as simple fallback.
-- For safety, let's keep the legacy one strictly simple or matching.
