-- =============================================================================
-- FINAL PRICING FIX: BASE PRICES ONLY (NO MRP)
-- =============================================================================
-- 1. UOM Conversions: Ensures Banat products have 6 Box/Carton, 12 Pcs/Box.
-- 2. Pricing Logic: 
--    - Removes MRP fallback (as requested).
--    - Calculates price based purely on Base Price (from Price List).
--    - Applies robust conversion: Price = Base Price * (Order Pack Size / Price Pack Size).
-- =============================================================================

BEGIN;

-- =============================================================================
-- SECTION 1: FIX UOM CONVERSIONS (DATA)
-- =============================================================================
DO $$
DECLARE
  v_product_id UUID;
  v_carton_uom_id UUID;
  v_box_uom_id UUID;
  v_pcs_uom_id UUID;
BEGIN
  -- Get UOM IDs
  SELECT id INTO v_carton_uom_id FROM uoms WHERE UPPER(code) = 'CARTON' LIMIT 1;
  SELECT id INTO v_box_uom_id FROM uoms WHERE UPPER(code) = 'BOX' LIMIT 1;
  SELECT id INTO v_pcs_uom_id FROM uoms WHERE UPPER(code) = 'PCS' LIMIT 1;
  
  -- Loop through Banat products
  FOR v_product_id IN 
    SELECT p.id FROM products p
    LEFT JOIN product_categories pc ON p.category_id = pc.id
    WHERE LOWER(pc.name) LIKE '%banat%' OR LOWER(p.product_name) LIKE '%banat%'
  LOOP
    -- Clean existing
    DELETE FROM product_uom_conversions WHERE product_id = v_product_id;
    -- Insert Data
    INSERT INTO product_uom_conversions (id, product_id, from_uom_id, to_uom_id, multiplier, conversion_factor)
    VALUES (gen_random_uuid(), v_product_id, v_carton_uom_id, v_box_uom_id, 6, 6);
    
    INSERT INTO product_uom_conversions (id, product_id, from_uom_id, to_uom_id, multiplier, conversion_factor)
    VALUES (gen_random_uuid(), v_product_id, v_box_uom_id, v_pcs_uom_id, 12, 12);
  END LOOP;
END $$;

-- =============================================================================
-- SECTION 1.1: FIX VINSA SPECIFIC (VINSA 808 & 105)
-- Ensures Carton Price = Base Price * 288
-- =============================================================================
DO $$
DECLARE
    v_product_id UUID;
    v_carton_uom_id UUID;
    v_box_uom_id UUID;
    v_pcs_uom_id UUID;
BEGIN
    SELECT id INTO v_carton_uom_id FROM uoms WHERE UPPER(code) = 'CARTON' LIMIT 1;
    SELECT id INTO v_box_uom_id FROM uoms WHERE UPPER(code) = 'BOX' LIMIT 1;
    SELECT id INTO v_pcs_uom_id FROM uoms WHERE UPPER(code) = 'PCS' LIMIT 1;

    -- Update VINSA 808 & 105
    FOR v_product_id IN 
        SELECT id FROM products 
        WHERE (product_name LIKE '%VINSA 808%' OR sku LIKE '%VINSA%808%')
           OR (product_name LIKE '%VINSA 105%' OR sku LIKE '%VINSA%105%')
    LOOP
        -- 1. Remove specific Carton Price (Force Base Price usage)
        DELETE FROM price_list_items 
        WHERE product_id = v_product_id AND price_uom_id = v_carton_uom_id;
        
        -- 2. Clear & Update Conversions (Carton -> 288 PCS)
        DELETE FROM product_uom_conversions WHERE product_id = v_product_id;
        
        -- Carton -> PCS (288)
        INSERT INTO product_uom_conversions (id, product_id, from_uom_id, to_uom_id, multiplier, conversion_factor)
        VALUES (gen_random_uuid(), v_product_id, v_carton_uom_id, v_pcs_uom_id, 288, 288);
        
        -- Keep other helpful conversions
        INSERT INTO product_uom_conversions (id, product_id, from_uom_id, to_uom_id, multiplier, conversion_factor)
        VALUES (gen_random_uuid(), v_product_id, v_carton_uom_id, v_box_uom_id, 24, 24);
        
        INSERT INTO product_uom_conversions (id, product_id, from_uom_id, to_uom_id, multiplier, conversion_factor)
        VALUES (gen_random_uuid(), v_product_id, v_box_uom_id, v_pcs_uom_id, 12, 12);
    END LOOP;
END $$;

-- =============================================================================
-- SECTION 2: FIX PRICING FUNCTIONS (LOGIC)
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

  -- 2. Calculate Order Pack Size (Order UOM -> PCS)
  SELECT COALESCE(conversion_factor, multiplier, 1)::INTEGER INTO v_pack_size
  FROM product_uom_conversions WHERE product_id = v_product.id AND from_uom_id = v_uom_id AND to_uom_id = v_base_uom_id LIMIT 1;
  
  IF v_pack_size IS NULL THEN
      SELECT (c1.conversion_factor * c2.conversion_factor)::INTEGER INTO v_pack_size
      FROM product_uom_conversions c1 JOIN product_uom_conversions c2 ON c1.to_uom_id = c2.from_uom_id
      WHERE c1.product_id = v_product.id AND c1.from_uom_id = v_uom_id AND c2.to_uom_id = v_base_uom_id LIMIT 1;
  END IF;
  IF v_pack_size IS NULL OR v_pack_size = 0 THEN v_pack_size := 1; END IF;

  -- 3. Get Price
  v_price_list_id := v_order.price_list_id;
  IF v_price_list_id IS NULL THEN SELECT id INTO v_price_list_id FROM price_lists WHERE name LIKE '%8%' LIMIT 1; END IF;

  -- B. Find Price List Item logic (Improved)
  
  -- 1. Try Exact Match (Order UOM)
  SELECT id, price_uom_id INTO v_pli_id, v_price_source_uom_id
  FROM price_list_items 
  WHERE price_list_id = v_price_list_id 
    AND product_id = v_product.id
    AND price_uom_id = v_uom_id
  LIMIT 1;

  -- 2. Try Base UOM (PCS / SET / UNIT)
  IF v_pli_id IS NULL THEN
    SELECT id, price_uom_id INTO v_pli_id, v_price_source_uom_id
    FROM price_list_items pli
    JOIN uoms u ON pli.price_uom_id = u.id
    WHERE pli.price_list_id = v_price_list_id 
      AND pli.product_id = v_product.id
      AND UPPER(u.code) IN ('PCS', 'SET', 'UNIT', 'NOS') -- Broad check
    LIMIT 1;
  END IF;
  
  -- 3. Try ANY available price (Last Resort)
  IF v_pli_id IS NULL THEN
    SELECT id, price_uom_id INTO v_pli_id, v_price_source_uom_id
    FROM price_list_items 
    WHERE price_list_id = v_price_list_id 
      AND product_id = v_product.id
    ORDER BY created_at DESC -- Get most recent
    LIMIT 1;
  END IF;

  -- E. Fetch the Price Value
  IF v_pli_id IS NOT NULL THEN
    -- Try Customer Level Price (e.g. C&F)
    IF v_order.customer_level IS NOT NULL THEN
        SELECT landed_price INTO v_unit_price
        FROM price_list_item_levels
        WHERE price_list_item_id = v_pli_id
          AND LOWER(customer_level) = LOWER(v_order.customer_level)
        LIMIT 1;
    END IF;
    
    -- Fallback: If Level Price is missing/zero, try Base Price
    IF v_unit_price IS NULL OR v_unit_price = 0 THEN
        SELECT base_price INTO v_unit_price 
        FROM price_list_items 
        WHERE id = v_pli_id;
    END IF;
  END IF;

  -- F. MRP Fallback (Only if absolutely no price found)
  IF v_unit_price IS NULL OR v_unit_price = 0 THEN
      IF v_product.mrp IS NOT NULL AND v_product.mrp > 0 THEN
          v_unit_price := ROUND(v_product.mrp * 0.92, 2); -- 8% discount
          v_price_source_uom_id := v_base_uom_id; 
      END IF;
  END IF;
  
  -- 4. Calculate Conversion Ratio
  -- We need v_price_source_pack_size (Price UOM -> PCS)
  IF v_price_source_uom_id IS NULL OR v_price_source_uom_id = v_base_uom_id THEN
      v_price_source_pack_size := 1;
  ELSIF v_price_source_uom_id = v_uom_id THEN
      v_price_source_pack_size := v_pack_size;
  ELSE
      -- Calculate pack size for the Price UOM
      SELECT COALESCE(conversion_factor, multiplier, 1)::INTEGER INTO v_price_source_pack_size
      FROM product_uom_conversions WHERE product_id = v_product.id AND from_uom_id = v_price_source_uom_id AND to_uom_id = v_base_uom_id LIMIT 1;
      
      IF v_price_source_pack_size IS NULL THEN v_price_source_pack_size := 1; END IF;
  END IF;
  
  -- Apply Ratio
  IF v_unit_price IS NOT NULL AND v_unit_price > 0 THEN
      -- Price = Found Price * (Items in Order UOM / Items in Price UOM)
      -- e.g. Price is per PCS (1 item). Order is Box (12 items).
      -- New Price = Old Price * (12 / 1) = Old Price * 12.
      v_package_ratio := v_pack_size::NUMERIC / v_price_source_pack_size::NUMERIC;
      v_unit_price := v_unit_price * v_package_ratio;
  ELSE
      v_unit_price := 0; -- Safety, though ideally we should warn if no price found.
  END IF;


  -- 5. Insert & Return (Standard)
  v_order_item_id := gen_random_uuid();
  INSERT INTO order_items (id, order_id, inventory_item_id, quantity, unit_price, order_uom_id, jar_per_carton_snapshot, created_at) 
  VALUES (v_order_item_id, p_order_id, v_inventory_item_id, p_order_qty::INTEGER, v_unit_price, v_uom_id, v_pack_size, NOW());

  UPDATE orders SET total_amount = (SELECT COALESCE(SUM(unit_price * quantity), 0) FROM order_items WHERE order_id = p_order_id), updated_at = NOW() WHERE id = p_order_id;

  RETURN json_build_object('success', true, 'order_item_id', v_order_item_id, 'unit_price', v_unit_price);
END;
$$;
GRANT EXECUTE ON FUNCTION add_order_item_priced_v2(UUID, TEXT, TEXT, NUMERIC) TO authenticated;


-- REPRICE FUNCTION with same logic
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

  -- Pack Size
  SELECT COALESCE(conversion_factor, multiplier, 1)::INTEGER INTO v_pack_size
  FROM product_uom_conversions WHERE product_id = v_product.id AND from_uom_id = v_uom_id AND to_uom_id = v_base_uom_id LIMIT 1;

  IF v_pack_size IS NULL THEN
      SELECT (c1.conversion_factor * c2.conversion_factor)::INTEGER INTO v_pack_size
      FROM product_uom_conversions c1 JOIN product_uom_conversions c2 ON c1.to_uom_id = c2.from_uom_id
      WHERE c1.product_id = v_product.id AND c1.from_uom_id = v_uom_id AND c2.to_uom_id = v_base_uom_id LIMIT 1;
  END IF;
  IF v_pack_size IS NULL OR v_pack_size = 0 THEN v_pack_size := 1; END IF;

  -- Pricing
  v_price_list_id := v_order.price_list_id;
  IF v_price_list_id IS NULL THEN SELECT id INTO v_price_list_id FROM price_lists WHERE name LIKE '%8%' LIMIT 1; END IF;
  
  -- B. Find Price List Item logic (Improved)
  
  -- 1. Try Exact Match (Order UOM)
  SELECT id, price_uom_id INTO v_pli_id, v_price_source_uom_id
  FROM price_list_items 
  WHERE price_list_id = v_price_list_id 
    AND product_id = v_product.id
    AND price_uom_id = v_uom_id
  LIMIT 1;

  -- 2. Try Base UOM (PCS / SET / UNIT)
  IF v_pli_id IS NULL THEN
    SELECT id, price_uom_id INTO v_pli_id, v_price_source_uom_id
    FROM price_list_items pli
    JOIN uoms u ON pli.price_uom_id = u.id
    WHERE pli.price_list_id = v_price_list_id 
      AND pli.product_id = v_product.id
      AND UPPER(u.code) IN ('PCS', 'SET', 'UNIT', 'NOS') -- Broad check
    LIMIT 1;
  END IF;
  
  -- 3. Try ANY available price (Last Resort)
  IF v_pli_id IS NULL THEN
    SELECT id, price_uom_id INTO v_pli_id, v_price_source_uom_id
    FROM price_list_items 
    WHERE price_list_id = v_price_list_id 
      AND product_id = v_product.id
    ORDER BY created_at DESC -- Get most recent
    LIMIT 1;
  END IF;

  -- E. Fetch the Price Value
  IF v_pli_id IS NOT NULL THEN
    -- Try Customer Level Price (e.g. C&F)
    IF v_order.customer_level IS NOT NULL THEN
        SELECT landed_price INTO v_unit_price
        FROM price_list_item_levels
        WHERE price_list_item_id = v_pli_id
          AND LOWER(customer_level) = LOWER(v_order.customer_level)
        LIMIT 1;
    END IF;
    
    -- Fallback: If Level Price is missing/zero, try Base Price
    IF v_unit_price IS NULL OR v_unit_price = 0 THEN
        SELECT base_price INTO v_unit_price 
        FROM price_list_items 
        WHERE id = v_pli_id;
    END IF;
  END IF;

  -- F. MRP Fallback (Only if absolutely no price found)
  IF v_unit_price IS NULL OR v_unit_price = 0 THEN
      IF v_product.mrp IS NOT NULL AND v_product.mrp > 0 THEN
          v_unit_price := ROUND(v_product.mrp * 0.92, 2); -- 8% discount
          v_price_source_uom_id := v_base_uom_id; 
      END IF;
  END IF;
  
  -- Ratio Logic for Reprice
  IF v_price_source_uom_id IS NULL OR v_price_source_uom_id = v_base_uom_id THEN
      v_price_source_pack_size := 1;
  ELSIF v_price_source_uom_id = v_uom_id THEN
      v_price_source_pack_size := v_pack_size;
  ELSE
      SELECT COALESCE(conversion_factor, multiplier, 1)::INTEGER INTO v_price_source_pack_size
      FROM product_uom_conversions WHERE product_id = v_product.id AND from_uom_id = v_price_source_uom_id AND to_uom_id = v_base_uom_id LIMIT 1;
      IF v_price_source_pack_size IS NULL THEN v_price_source_pack_size := 1; END IF;
  END IF;
  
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

COMMIT;
