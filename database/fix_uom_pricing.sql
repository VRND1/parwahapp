-- =============================================================================
-- FIX UOM PRICING LOGIC (UPDATED)
-- =============================================================================
-- Problem: 
-- 1. Banat products show "per piece" price even when ordering a Box or Carton.
-- 2. Carton conversion (6 Box/Carton) isn't being applied because there might 
--    be no direct "Carton -> Pcs" conversion in the database, only "Carton -> Box".
--
-- Solution: 
-- 1. Update functions to look for the specific UOM price first.
-- 2. If using Base Price (PCS), calculate "Pack Size" robustly:
--    a. Check direct conversion (e.g. Box -> Pcs)
--    b. Check 2-step conversion (e.g. Carton -> Box -> Pcs)
-- 3. Multiply Base Price * Pack Size to get the correct Order UOM Price.
-- =============================================================================

-- 1. Update add_order_item_priced_v2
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
  v_order_item_id UUID;
  v_price_list_id UUID;
  v_pli_id UUID; -- Price List Item ID
  v_price_source_uom_id UUID; -- The UOM of the price we found
  v_intermediate_factor INTEGER;
BEGIN
  -- 1. Get Order and Customer Info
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

  -- 4. Get Target UOM (The UOM the user selected)
  SELECT id INTO v_uom_id FROM uoms WHERE UPPER(code) = UPPER(p_order_uom_code);
  IF v_uom_id IS NULL THEN
    SELECT id INTO v_uom_id FROM uoms WHERE UPPER(code) = 'CARTON';
  END IF;
  
  IF v_uom_id IS NULL THEN
     RAISE EXCEPTION 'UOM % not found', p_order_uom_code;
  END IF;
  
  -- Get Base UOM (usually PCS) for fallback
  SELECT id INTO v_base_uom_id FROM uoms WHERE UPPER(code) = 'PCS';

  -- 5. Calculate Pack Size (Conversion from Order UOM to Base UOM)
  -- This determines how many "PCS" are in the "Order UOM" (e.g. 72 Pcs in 1 Carton)
  
  -- A. Try Direct Conversion (Order UOM -> PCS)
  --    e.g. Box -> PCS (12)
  SELECT COALESCE(conversion_factor, multiplier, 1)::INTEGER INTO v_pack_size
  FROM product_uom_conversions
  WHERE product_id = v_product.id 
    AND from_uom_id = v_uom_id 
    AND to_uom_id = v_base_uom_id
  LIMIT 1;

  -- B. If not found, Try 2-Step Conversion (Order UOM -> Intermediate -> PCS)
  --    e.g. Carton -> Box -> PCS (6 * 12 = 72)
  IF v_pack_size IS NULL THEN
      SELECT (c1.conversion_factor * c2.conversion_factor)::INTEGER INTO v_pack_size
      FROM product_uom_conversions c1
      JOIN product_uom_conversions c2 ON c1.to_uom_id = c2.from_uom_id
      WHERE c1.product_id = v_product.id
        AND c1.from_uom_id = v_uom_id
        AND c2.to_uom_id = v_base_uom_id
      LIMIT 1;
  END IF;
  
  -- C. Fallback: If UOM matches Base, pack size is 1
  IF (v_pack_size IS NULL OR v_pack_size = 0) AND v_uom_id = v_base_uom_id THEN
      v_pack_size := 1;
  END IF;

  -- D. Safety Default
  IF v_pack_size IS NULL OR v_pack_size = 0 THEN 
     v_pack_size := 1; 
  END IF;


  -- =========================================================================
  -- PRICING LOGIC
  -- =========================================================================
  
  -- A. Determine Price List
  v_price_list_id := v_order.price_list_id;
  IF v_price_list_id IS NULL THEN
     SELECT id INTO v_price_list_id FROM price_lists WHERE name LIKE '%8%' LIMIT 1;
  END IF;

  -- B. Find Price List Item MATCHING THE TARGET UOM first (Order UOM)
  SELECT id, price_uom_id INTO v_pli_id, v_price_source_uom_id
  FROM price_list_items 
  WHERE price_list_id = v_price_list_id 
    AND product_id = v_product.id
    AND price_uom_id = v_uom_id -- Exact match!
  LIMIT 1;

  -- C. If not found, Fallback to BASE UOM (PCS)
  IF v_pli_id IS NULL THEN
    SELECT id, price_uom_id INTO v_pli_id, v_price_source_uom_id
    FROM price_list_items 
    WHERE price_list_id = v_price_list_id 
      AND product_id = v_product.id
      AND price_uom_id = v_base_uom_id -- Fallback to PCS
    LIMIT 1;
  END IF;
  
  -- D. If still not found, try ANY UOM (Last resort)
  IF v_pli_id IS NULL THEN
    SELECT id, price_uom_id INTO v_pli_id, v_price_source_uom_id
    FROM price_list_items 
    WHERE price_list_id = v_price_list_id 
      AND product_id = v_product.id
    LIMIT 1;
  END IF;

  -- E. Fetch the Price (Landed or Base)
  IF v_pli_id IS NOT NULL THEN
    -- Try Level Price
    IF v_order.customer_level IS NOT NULL THEN
        SELECT landed_price INTO v_unit_price
        FROM price_list_item_levels
        WHERE price_list_item_id = v_pli_id
          AND LOWER(customer_level) = LOWER(v_order.customer_level)
        LIMIT 1;
    END IF;
    
    -- Fallback to Item Base Price
    IF v_unit_price IS NULL OR v_unit_price = 0 THEN
        SELECT base_price INTO v_unit_price 
        FROM price_list_items 
        WHERE id = v_pli_id;
    END IF;
  END IF;

  -- F. Calculate Price from MRP if missing
  IF v_unit_price IS NULL OR v_unit_price = 0 THEN
      IF v_product.mrp IS NOT NULL THEN
          v_unit_price := ROUND(v_product.mrp * 0.92, 2); -- 8% discount on MRP
          -- Assume MRP is for BASE UNIT (PCS)
          v_price_source_uom_id := v_base_uom_id; 
      END IF;
  END IF;
  
  -- Final default
  IF v_unit_price IS NULL THEN v_unit_price := 0; END IF;

  -- =========================================================================
  -- PRICE CONVERSION LOGIC
  -- =========================================================================
  -- If the price we found is for UOM A (e.g. PCS), but we are selling UOM B (e.g. CARTON)
  
  -- 1. If Price Source is BASE (PCS) and Order is NOT BASE (e.g. Box/Carton)
  --    Multiply by Pack Size (e.g. Price 10 * 72 = 720)
  IF (v_price_source_uom_id IS NULL OR v_price_source_uom_id = v_base_uom_id) 
     AND v_uom_id <> v_base_uom_id
  THEN
      v_unit_price := v_unit_price * v_pack_size;
     
  -- 2. If Price Source is Order UOM (Exact Match)
  --    Do nothing directly. 
  ELSIF v_price_source_uom_id = v_uom_id THEN
      -- Already correct
      NULL;

  -- 3. Complex mismatch (e.g. Price is Box, Order is Carton)
  --    (Logic omitted for simplicity, assumes largely PCS pricing or Exact Match)
  END IF;

  -- =========================================================================

  -- 6. Insert Order Item
  v_order_item_id := gen_random_uuid();
  
  INSERT INTO order_items (
    id, order_id, inventory_item_id, quantity, unit_price,
    order_uom_id, jar_per_carton_snapshot, created_at
  ) VALUES (
    v_order_item_id, p_order_id, v_inventory_item_id, 
    p_order_qty::INTEGER, v_unit_price, v_uom_id, v_pack_size, NOW()
  );

  -- 7. Update Order Total
  -- Recalculate total sum of all items to be safe
  UPDATE orders
  SET total_amount = (SELECT COALESCE(SUM(unit_price * quantity), 0) FROM order_items WHERE order_id = p_order_id),
      updated_at = NOW()
  WHERE id = p_order_id;
  
  RETURN json_build_object(
    'success', true,
    'order_item_id', v_order_item_id,
    'product_name', v_product.product_name,
    'unit_price', v_unit_price,
    'message', 'Price calculated with multi-step UOM conversion',
    'debug_pack_size', v_pack_size
  );
END;
$$;

GRANT EXECUTE ON FUNCTION add_order_item_priced_v2(UUID, TEXT, TEXT, NUMERIC) TO authenticated;


-- 2. Update reprice_order_item_v1 (The function called when editing a line)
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
  v_result JSON;
  v_updated_price NUMERIC(12,2);
  v_order RECORD;
  v_product RECORD;
  v_uom_id UUID;
  v_base_uom_id UUID;
  v_unit_price NUMERIC(12,2) := 0;
  v_pack_size INTEGER := 1;
  v_price_list_id UUID;
  v_pli_id UUID;
  v_price_source_uom_id UUID;
BEGIN
  -- Get Order Item details
  SELECT * INTO v_order_item FROM order_items WHERE id = p_order_item_id;
  IF v_order_item.id IS NULL THEN
    RAISE EXCEPTION 'Order item % not found', p_order_item_id;
  END IF;
  
  v_order_id := v_order_item.order_id;
  
  -- Get Product SKU via Inventory Item
  SELECT sku INTO v_product_sku 
  FROM inventory_items 
  WHERE id = v_order_item.inventory_item_id;

  -- Load context
  SELECT o.*, c.customer_level INTO v_order
  FROM orders o LEFT JOIN customers c ON o.customer_id = c.id
  WHERE o.id = v_order_id;
  
  SELECT * INTO v_product FROM products WHERE sku = v_product_sku;
  
  -- Resolve UOM
  SELECT id INTO v_uom_id FROM uoms WHERE UPPER(code) = UPPER(p_new_uom_code);
  IF v_uom_id IS NULL THEN SELECT id INTO v_uom_id FROM uoms WHERE UPPER(code) = 'CARTON'; END IF;
  
  SELECT id INTO v_base_uom_id FROM uoms WHERE UPPER(code) = 'PCS';

  -- Calculate Pack Size (with 2-step lookups)
  SELECT COALESCE(conversion_factor, multiplier, 1)::INTEGER INTO v_pack_size
  FROM product_uom_conversions
  WHERE product_id = v_product.id 
    AND from_uom_id = v_uom_id 
    AND to_uom_id = v_base_uom_id
  LIMIT 1;

  IF v_pack_size IS NULL THEN
      SELECT (c1.conversion_factor * c2.conversion_factor)::INTEGER INTO v_pack_size
      FROM product_uom_conversions c1
      JOIN product_uom_conversions c2 ON c1.to_uom_id = c2.from_uom_id
      WHERE c1.product_id = v_product.id
        AND c1.from_uom_id = v_uom_id
        AND c2.to_uom_id = v_base_uom_id
      LIMIT 1;
  END IF;

  IF v_pack_size IS NULL OR v_pack_size = 0 THEN v_pack_size := 1; END IF;

  -- Determine Price
  v_price_list_id := v_order.price_list_id;
  IF v_price_list_id IS NULL THEN
     SELECT id INTO v_price_list_id FROM price_lists WHERE name LIKE '%8%' LIMIT 1;
  END IF;

  -- Look for UOM-specific price match
  SELECT id, price_uom_id INTO v_pli_id, v_price_source_uom_id
  FROM price_list_items 
  WHERE price_list_id = v_price_list_id AND product_id = v_product.id AND price_uom_id = v_uom_id
  LIMIT 1;

  -- Fallback to Base UOM price
  IF v_pli_id IS NULL THEN
    SELECT id, price_uom_id INTO v_pli_id, v_price_source_uom_id
    FROM price_list_items 
    WHERE price_list_id = v_price_list_id AND product_id = v_product.id AND price_uom_id = v_base_uom_id
    LIMIT 1;
  END IF;
  
  -- Generic Fallback
  IF v_pli_id IS NULL THEN
    SELECT id, price_uom_id INTO v_pli_id, v_price_source_uom_id
    FROM price_list_items 
    WHERE price_list_id = v_price_list_id AND product_id = v_product.id
    LIMIT 1;
  END IF;

  -- Get Value
  IF v_pli_id IS NOT NULL THEN
    IF v_order.customer_level IS NOT NULL THEN
        SELECT landed_price INTO v_unit_price
        FROM price_list_item_levels
        WHERE price_list_item_id = v_pli_id AND LOWER(customer_level) = LOWER(v_order.customer_level)
        LIMIT 1;
    END IF;
    IF v_unit_price IS NULL OR v_unit_price = 0 THEN
        SELECT base_price INTO v_unit_price FROM price_list_items WHERE id = v_pli_id;
    END IF;
  END IF;

  -- MRP Fallback
  IF v_unit_price IS NULL OR v_unit_price = 0 THEN
      IF v_product.mrp IS NOT NULL THEN
          v_unit_price := ROUND(v_product.mrp * 0.92, 2);
          v_price_source_uom_id := v_base_uom_id;
      END IF;
  END IF;
  IF v_unit_price IS NULL THEN v_unit_price := 0; END IF;

  -- Apply Conversion
  IF (v_price_source_uom_id IS NULL OR v_price_source_uom_id = v_base_uom_id) 
     AND v_uom_id <> v_base_uom_id THEN
      v_unit_price := v_unit_price * v_pack_size;
  END IF;
  
  v_updated_price := v_unit_price;
  
  -- Update the Order Item
  UPDATE order_items
  SET quantity = p_new_qty,
      unit_price = v_updated_price,
      order_uom_id = v_uom_id,
      jar_per_carton_snapshot = v_pack_size
  WHERE id = p_order_item_id;
  
  -- Update Order Total
  UPDATE orders
  SET total_amount = (SELECT COALESCE(SUM(unit_price * quantity), 0) FROM order_items WHERE order_id = v_order_id),
      updated_at = NOW()
  WHERE id = v_order_id;
  
  RETURN json_build_object(
    'success', true,
    'unit_price', v_updated_price,
    'message', 'Order item repriced successfully'
  );
END;
$$;

GRANT EXECUTE ON FUNCTION reprice_order_item_v1(UUID, TEXT, NUMERIC) TO authenticated;
