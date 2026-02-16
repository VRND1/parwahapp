-- =============================================================================
-- FINAL PRICING LOGIC: GLOBAL LOOKUP FALLBACK + NO MRP
-- =============================================================================
-- 1. Tries Customer's Assigned Price List.
-- 2. New Fallback: Tries ANY Price List for matching Product + Customer Level.
-- 3. No MRP Fallback.
-- =============================================================================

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
  v_product RECORD;
  v_inventory_item_id UUID;
  v_uom_id UUID;
  v_base_uom_id UUID;
  v_unit_price NUMERIC(12,2) := 0;
  v_pack_size INTEGER := 1;
  v_price_source_pack_size INTEGER := 1;
  v_package_ratio NUMERIC := 1;
  v_order_item_id UUID;
  v_price_list_id UUID;
  v_pli_id UUID; 
  v_price_source_uom_id UUID;
BEGIN
  -- 1. Setup Data
  SELECT o.*, c.customer_level INTO v_order FROM orders o LEFT JOIN customers c ON o.customer_id = c.id WHERE o.id = p_order_id;
  IF v_order.id IS NULL THEN RAISE EXCEPTION 'Order % not found', p_order_id; END IF;

  SELECT * INTO v_product FROM products WHERE sku = p_product_sku;
  IF v_product.id IS NULL THEN RAISE EXCEPTION 'Product with SKU % not found', p_product_sku; END IF;

  SELECT id INTO v_inventory_item_id FROM inventory_items WHERE sku = p_product_sku;
  IF v_inventory_item_id IS NULL THEN
    INSERT INTO inventory_items (id, sku, product_name, current_stock, unit)
    VALUES (gen_random_uuid(), p_product_sku, v_product.product_name, 0, 'PCS')
    RETURNING id INTO v_inventory_item_id;
  END IF;

  SELECT id INTO v_uom_id FROM uoms WHERE UPPER(code) = UPPER(p_order_uom_code);
  IF v_uom_id IS NULL THEN SELECT id INTO v_uom_id FROM uoms WHERE UPPER(code) = 'CARTON' LIMIT 1; END IF;
  SELECT id INTO v_base_uom_id FROM uoms WHERE UPPER(code) = 'PCS' LIMIT 1;

  -- 2. Calculate Order Pack Size
  SELECT COALESCE(conversion_factor, multiplier, 1)::INTEGER INTO v_pack_size
  FROM product_uom_conversions WHERE product_id = v_product.id AND from_uom_id = v_uom_id AND to_uom_id = v_base_uom_id LIMIT 1;
  
  IF v_pack_size IS NULL THEN
      SELECT (c1.conversion_factor * c2.conversion_factor)::INTEGER INTO v_pack_size
      FROM product_uom_conversions c1 JOIN product_uom_conversions c2 ON c1.to_uom_id = c2.from_uom_id
      WHERE c1.product_id = v_product.id AND c1.from_uom_id = v_uom_id AND c2.to_uom_id = v_base_uom_id LIMIT 1;
  END IF;
  IF v_pack_size IS NULL OR v_pack_size = 0 THEN v_pack_size := 1; END IF;

  -- 3. Get Price (Standard Logic)
  v_price_list_id := v_order.price_list_id;
  IF v_price_list_id IS NULL THEN SELECT id INTO v_price_list_id FROM price_lists WHERE name LIKE '%8%' LIMIT 1; END IF;

  -- Standard Lookup (Specific List)
  SELECT id, price_uom_id INTO v_pli_id, v_price_source_uom_id
  FROM price_list_items 
  WHERE price_list_id = v_price_list_id AND product_id = v_product.id AND price_uom_id = v_uom_id LIMIT 1;

  IF v_pli_id IS NULL THEN
    SELECT id, price_uom_id INTO v_pli_id, v_price_source_uom_id
    FROM price_list_items pli JOIN uoms u ON pli.price_uom_id = u.id
    WHERE pli.price_list_id = v_price_list_id AND pli.product_id = v_product.id AND UPPER(u.code) IN ('PCS', 'SET', 'UNIT', 'NOS') LIMIT 1;
  END IF;

  -- Fetch Price Value (Standard)
  IF v_pli_id IS NOT NULL THEN
    IF v_order.customer_level IS NOT NULL THEN
        SELECT landed_price INTO v_unit_price FROM price_list_item_levels WHERE price_list_item_id = v_pli_id AND LOWER(customer_level) = LOWER(v_order.customer_level) LIMIT 1;
    END IF;
    IF v_unit_price IS NULL OR v_unit_price = 0 THEN
        SELECT base_price INTO v_unit_price FROM price_list_items WHERE id = v_pli_id;
    END IF;
  END IF;

  -- ===========================================================================
  -- GLOBAL FALLBACK (New): If No Price Found, Check ANY Price List
  -- ===========================================================================
  IF v_unit_price IS NULL OR v_unit_price = 0 THEN
      RAISE NOTICE 'Standard lookup failed. Trying Global Lookup for % Level %', v_product.product_name, v_order.customer_level;
      
      -- Try to find ANY price item level for this product + customer level (Prioritize PCS/Base UOM)
      SELECT plil.landed_price, pli.price_uom_id INTO v_unit_price, v_price_source_uom_id
      FROM price_list_items pli
      JOIN price_list_item_levels plil ON pli.id = plil.price_list_item_id
      WHERE pli.product_id = v_product.id
        AND LOWER(plil.customer_level) = LOWER(v_order.customer_level)
      ORDER BY pli.created_at DESC
      LIMIT 1;

      IF v_unit_price IS NOT NULL THEN
          RAISE NOTICE 'Found Global Price: % (UOM ID: %)', v_unit_price, v_price_source_uom_id;
      ELSE
          -- Try finding just a base price globally
           SELECT pli.base_price, pli.price_uom_id INTO v_unit_price, v_price_source_uom_id
           FROM price_list_items pli
           WHERE pli.product_id = v_product.id
           ORDER BY pli.created_at DESC LIMIT 1;
      END IF;
  END IF;
  -- ===========================================================================

  -- 4. Calculate Conversion Ratio
  IF v_price_source_uom_id IS NULL THEN v_price_source_uom_id := v_base_uom_id; END IF;

  IF v_price_source_uom_id = v_uom_id THEN
      v_price_source_pack_size := v_pack_size;
  ELSE
      SELECT COALESCE(conversion_factor, multiplier, 1)::INTEGER INTO v_price_source_pack_size
      FROM product_uom_conversions WHERE product_id = v_product.id AND from_uom_id = v_price_source_uom_id AND to_uom_id = v_base_uom_id LIMIT 1;
  END IF;
  IF v_price_source_pack_size IS NULL OR v_price_source_pack_size = 0 THEN v_price_source_pack_size := 1; END IF;
  
  -- Apply Ratio
  IF v_unit_price IS NOT NULL AND v_unit_price > 0 THEN
      v_package_ratio := v_pack_size::NUMERIC / v_price_source_pack_size::NUMERIC;
      v_unit_price := v_unit_price * v_package_ratio;
  ELSE
      v_unit_price := 0;
  END IF;

  v_order_item_id := gen_random_uuid();
  INSERT INTO order_items (id, order_id, inventory_item_id, quantity, unit_price, order_uom_id, jar_per_carton_snapshot, created_at) 
  VALUES (v_order_item_id, p_order_id, v_inventory_item_id, p_order_qty::INTEGER, v_unit_price, v_uom_id, v_pack_size, NOW());

  UPDATE orders SET total_amount = (SELECT COALESCE(SUM(unit_price * quantity), 0) FROM order_items WHERE order_id = p_order_id), updated_at = NOW() WHERE id = p_order_id;

  RETURN json_build_object('success', true, 'order_item_id', v_order_item_id, 'unit_price', v_unit_price);
END;
$$;
GRANT EXECUTE ON FUNCTION add_order_item_priced_v2(UUID, TEXT, TEXT, NUMERIC) TO authenticated;


-- REPRICE FUNCTION (Same Global Logic)
CREATE OR REPLACE FUNCTION reprice_order_item_v1(
  p_order_item_id UUID,
  p_new_uom_code TEXT,
  p_new_qty NUMERIC
)
RETURNS JSON
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  v_order_item RECORD;
  v_order_id UUID;
  v_product_sku TEXT;
  v_order RECORD;
  v_product RECORD;
  v_uom_id UUID;
  v_base_uom_id UUID;
  v_unit_price NUMERIC(12,2) := 0;
  v_pack_size INTEGER := 1;
  v_price_source_pack_size INTEGER := 1;
  v_package_ratio NUMERIC := 1;
  v_price_list_id UUID;
  v_pli_id UUID;
  v_price_source_uom_id UUID;
BEGIN
  SELECT * INTO v_order_item FROM order_items WHERE id = p_order_item_id;
  IF v_order_item.id IS NULL THEN RAISE EXCEPTION 'Order item % not found', p_order_item_id; END IF;
  v_order_id := v_order_item.order_id;
  
  SELECT sku INTO v_product_sku FROM inventory_items WHERE id = v_order_item.inventory_item_id;
  SELECT o.*, c.customer_level INTO v_order FROM orders o LEFT JOIN customers c ON o.customer_id = c.id WHERE o.id = v_order_id;
  SELECT * INTO v_product FROM products WHERE sku = v_product_sku;
  
  SELECT id INTO v_uom_id FROM uoms WHERE UPPER(code) = UPPER(p_new_uom_code);
  IF v_uom_id IS NULL THEN SELECT id INTO v_uom_id FROM uoms WHERE UPPER(code) = 'CARTON' LIMIT 1; END IF;
  SELECT id INTO v_base_uom_id FROM uoms WHERE UPPER(code) = 'PCS' LIMIT 1;

  SELECT COALESCE(conversion_factor, multiplier, 1)::INTEGER INTO v_pack_size
  FROM product_uom_conversions WHERE product_id = v_product.id AND from_uom_id = v_uom_id AND to_uom_id = v_base_uom_id LIMIT 1;
  IF v_pack_size IS NULL THEN
      SELECT (c1.conversion_factor * c2.conversion_factor)::INTEGER INTO v_pack_size
      FROM product_uom_conversions c1 JOIN product_uom_conversions c2 ON c1.to_uom_id = c2.from_uom_id
      WHERE c1.product_id = v_product.id AND c1.from_uom_id = v_uom_id AND c2.to_uom_id = v_base_uom_id LIMIT 1;
  END IF;
  IF v_pack_size IS NULL OR v_pack_size = 0 THEN v_pack_size := 1; END IF;

  v_price_list_id := v_order.price_list_id;
  IF v_price_list_id IS NULL THEN SELECT id INTO v_price_list_id FROM price_lists WHERE name LIKE '%8%' LIMIT 1; END IF;

  -- Standard Lookup
  SELECT id, price_uom_id INTO v_pli_id, v_price_source_uom_id
  FROM price_list_items WHERE price_list_id = v_price_list_id AND product_id = v_product.id AND price_uom_id = v_uom_id LIMIT 1;

  IF v_pli_id IS NULL THEN
    SELECT id, price_uom_id INTO v_pli_id, v_price_source_uom_id
    FROM price_list_items pli JOIN uoms u ON pli.price_uom_id = u.id
    WHERE pli.price_list_id = v_price_list_id AND pli.product_id = v_product.id AND UPPER(u.code) IN ('PCS', 'SET', 'UNIT', 'NOS') LIMIT 1;
  END IF;

  IF v_pli_id IS NULL THEN
    SELECT id, price_uom_id INTO v_pli_id, v_price_source_uom_id
    FROM price_list_items WHERE price_list_id = v_price_list_id AND product_id = v_product.id ORDER BY created_at DESC LIMIT 1;
  END IF;

  IF v_pli_id IS NOT NULL THEN
    IF v_order.customer_level IS NOT NULL THEN
        SELECT landed_price INTO v_unit_price FROM price_list_item_levels WHERE price_list_item_id = v_pli_id AND LOWER(customer_level) = LOWER(v_order.customer_level) LIMIT 1;
    END IF;
    IF v_unit_price IS NULL OR v_unit_price = 0 THEN
        SELECT base_price INTO v_unit_price FROM price_list_items WHERE id = v_pli_id;
    END IF;
  END IF;

  -- ===========================================================================
  -- GLOBAL FALLBACK (New)
  -- ===========================================================================
  IF v_unit_price IS NULL OR v_unit_price = 0 THEN
      -- Try to find ANY price item level for this product + customer level (Prioritize PCS/Base UOM)
      SELECT plil.landed_price, pli.price_uom_id INTO v_unit_price, v_price_source_uom_id
      FROM price_list_items pli
      JOIN price_list_item_levels plil ON pli.id = plil.price_list_item_id
      WHERE pli.product_id = v_product.id
        AND LOWER(plil.customer_level) = LOWER(v_order.customer_level)
      ORDER BY pli.created_at DESC
      LIMIT 1;
      
      IF v_unit_price IS NULL THEN
           SELECT pli.base_price, pli.price_uom_id INTO v_unit_price, v_price_source_uom_id
           FROM price_list_items pli
           WHERE pli.product_id = v_product.id AND pli.base_price > 0
           ORDER BY pli.created_at DESC LIMIT 1;
      END IF;
  END IF;
  -- ===========================================================================

  IF v_price_source_uom_id IS NULL THEN v_price_source_uom_id := v_base_uom_id; END IF;

  IF v_price_source_uom_id = v_uom_id THEN
      v_price_source_pack_size := v_pack_size;
  ELSE
      SELECT COALESCE(conversion_factor, multiplier, 1)::INTEGER INTO v_price_source_pack_size
      FROM product_uom_conversions WHERE product_id = v_product.id AND from_uom_id = v_price_source_uom_id AND to_uom_id = v_base_uom_id LIMIT 1;
  END IF;
  IF v_price_source_pack_size IS NULL OR v_price_source_pack_size = 0 THEN v_price_source_pack_size := 1; END IF;
  
  IF v_unit_price IS NOT NULL AND v_unit_price > 0 THEN
      v_package_ratio := v_pack_size::NUMERIC / v_price_source_pack_size::NUMERIC;
      v_unit_price := v_unit_price * v_package_ratio;
  ELSE
      v_unit_price := 0;
  END IF;
  
  UPDATE order_items SET quantity = p_new_qty, unit_price = v_unit_price, order_uom_id = v_uom_id, jar_per_carton_snapshot = v_pack_size WHERE id = p_order_item_id;
  UPDATE orders SET total_amount = (SELECT COALESCE(SUM(unit_price * quantity), 0) FROM order_items WHERE order_id = v_order_id), updated_at = NOW() WHERE id = v_order_id;
  
  RETURN json_build_object('success', true, 'unit_price', v_unit_price);
END;
$$;
GRANT EXECUTE ON FUNCTION reprice_order_item_v1(UUID, TEXT, NUMERIC) TO authenticated;
