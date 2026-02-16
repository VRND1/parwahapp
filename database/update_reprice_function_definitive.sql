-- =============================================================================
-- UPDATE REPRICE FUNCTION (DEFINITIVE - NO MRP)
-- =============================================================================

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
  RAISE NOTICE '--- REPRICE FUNCTION V3 (NO MRP) START ---';
  
  SELECT * INTO v_order_item FROM order_items WHERE id = p_order_item_id;
  IF v_order_item.id IS NULL THEN RAISE EXCEPTION 'Order item % not found', p_order_item_id; END IF;
  v_order_id := v_order_item.order_id;
  
  SELECT sku INTO v_product_sku FROM inventory_items WHERE id = v_order_item.inventory_item_id;
  SELECT o.*, c.customer_level INTO v_order FROM orders o LEFT JOIN customers c ON o.customer_id = c.id WHERE o.id = v_order_id;
  SELECT * INTO v_product FROM products WHERE sku = v_product_sku;
  
  -- UOM
  SELECT id INTO v_uom_id FROM uoms WHERE UPPER(code) = UPPER(p_new_uom_code);
  IF v_uom_id IS NULL THEN SELECT id INTO v_uom_id FROM uoms WHERE UPPER(code) = 'CARTON' LIMIT 1; END IF;
  SELECT id INTO v_base_uom_id FROM uoms WHERE UPPER(code) = 'PCS' LIMIT 1;

  -- Conversion
  SELECT COALESCE(conversion_factor, multiplier, 1)::INTEGER INTO v_pack_size FROM product_uom_conversions 
  WHERE product_id = v_product.id AND from_uom_id = v_uom_id AND to_uom_id = v_base_uom_id LIMIT 1;
  IF v_pack_size IS NULL THEN v_pack_size := 1; END IF;

  RAISE NOTICE 'Product: % | Qty: % | Pack Size: %', v_product.product_name, p_new_qty, v_pack_size;

  -- Price List
  v_price_list_id := v_order.price_list_id;
  IF v_price_list_id IS NULL THEN SELECT id INTO v_price_list_id FROM price_lists WHERE name LIKE '%8%' LIMIT 1; END IF;
  RAISE NOTICE 'Price List ID: % | Customer Level: %', v_price_list_id, v_order.customer_level;

  -- 1. Look in Price List
  SELECT id, price_uom_id INTO v_pli_id, v_price_source_uom_id
  FROM price_list_items WHERE price_list_id = v_price_list_id AND product_id = v_product.id AND price_uom_id = v_uom_id LIMIT 1;

  IF v_pli_id IS NULL THEN
     SELECT id, price_uom_id INTO v_pli_id, v_price_source_uom_id
     FROM price_list_items pli JOIN uoms u ON pli.price_uom_id = u.id
     WHERE pli.price_list_id = v_price_list_id AND pli.product_id = v_product.id AND UPPER(u.code) IN ('PCS', 'SET', 'UNIT') LIMIT 1;
  END IF;

  -- Fetch Price Value
  IF v_pli_id IS NOT NULL THEN
      IF v_order.customer_level IS NOT NULL THEN
          SELECT landed_price INTO v_unit_price FROM price_list_item_levels 
          WHERE price_list_item_id = v_pli_id AND LOWER(customer_level) = LOWER(v_order.customer_level) LIMIT 1;
          RAISE NOTICE 'Found Level Price: %', v_unit_price;
      END IF;
      
      IF v_unit_price IS NULL OR v_unit_price = 0 THEN
          SELECT base_price INTO v_unit_price FROM price_list_items WHERE id = v_pli_id;
           RAISE NOTICE 'Found Base Price: %', v_unit_price;
      END IF;
  END IF;

  -- 2. Global Fallback (Check Other Lists)
  IF v_unit_price IS NULL OR v_unit_price = 0 THEN
       RAISE NOTICE 'GLOBAL FALLBACK TRIGGERED';
       SELECT plil.landed_price, pli.price_uom_id INTO v_unit_price, v_price_source_uom_id
       FROM price_list_items pli
       JOIN price_list_item_levels plil ON pli.id = plil.price_list_item_id
       WHERE pli.product_id = v_product.id
         AND LOWER(plil.customer_level) = LOWER(v_order.customer_level)
       ORDER BY pli.created_at DESC LIMIT 1;
       RAISE NOTICE 'Global Price Found: %', v_unit_price;
  END IF;

  -- NO MRP FALLBACK
  -- (Code removed)

  -- Calculate Ratio
  IF v_price_source_uom_id IS NULL THEN v_price_source_uom_id := v_base_uom_id; END IF;
  
  IF v_price_source_uom_id = v_uom_id THEN
      v_price_source_pack_size := v_pack_size;
  ELSE
       SELECT COALESCE(conversion_factor, multiplier, 1)::INTEGER INTO v_price_source_pack_size
       FROM product_uom_conversions WHERE product_id = v_product.id AND from_uom_id = v_price_source_uom_id AND to_uom_id = v_base_uom_id LIMIT 1;
       IF v_price_source_pack_size IS NULL THEN v_price_source_pack_size := 1; END IF;
  END IF;
  
  v_package_ratio := v_pack_size::NUMERIC / v_price_source_pack_size::NUMERIC;
  IF v_unit_price IS NOT NULL AND v_unit_price > 0 THEN
      v_unit_price := v_unit_price * v_package_ratio;
  ELSE
      v_unit_price := 0;
  END IF;
  
  RAISE NOTICE 'Final Unit Price: % (Ratio: %)', v_unit_price, v_package_ratio;

  -- Update
  UPDATE order_items 
  SET quantity = p_new_qty, unit_price = v_unit_price, order_uom_id = v_uom_id, jar_per_carton_snapshot = v_pack_size, updated_at = NOW()
  WHERE id = p_order_item_id;
  
  UPDATE orders SET total_amount = (SELECT COALESCE(SUM(unit_price * quantity), 0) FROM order_items WHERE order_id = v_order_id), updated_at = NOW() WHERE id = v_order_id;
  
  RETURN json_build_object('success', true, 'unit_price', v_unit_price);
END;
$$;
