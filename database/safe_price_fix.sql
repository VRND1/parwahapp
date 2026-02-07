-- =============================================================================
-- SAFE FIX: Pricing Unit Multiplication Logic
-- =============================================================================
-- 
-- Fixes the issue where "Per Piece" or "Per Jar" price is applied to a "Carton".
-- Logic:
-- 1. Identify Price UOM (e.g., Jar) and Order UOM (e.g., Carton).
-- 2. If they are different, look for a conversion factor (e.g., 16).
-- 3. Final Price = Unit Price * Conversion Factor.
--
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
  v_uom_id UUID; -- Order UOM ID (Carton)
  
  v_price_list_id UUID;
  v_pli_id UUID; -- Price List Item ID
  v_price_uom_id UUID; -- UOM the price is based on (Jar/Pcs)
  
  v_unit_price NUMERIC(12,2) := 0;
  v_base_price NUMERIC(12,2) := 0;
  
  v_pack_size INTEGER := 1;
  v_conversion_factor NUMERIC := 1;
  
  v_order_item_id UUID;
BEGIN
  -- 1. Get Order and Customer Level
  SELECT o.*, c.customer_level 
  INTO v_order
  FROM orders o
  LEFT JOIN customers c ON o.customer_id = c.id
  WHERE o.id = p_order_id;

  IF v_order.id IS NULL THEN RAISE EXCEPTION 'Order % not found', p_order_id; END IF;

  -- 2. Get Product
  SELECT * INTO v_product FROM products WHERE sku = p_product_sku;
  IF v_product.id IS NULL THEN RAISE EXCEPTION 'Product SKU % not found', p_product_sku; END IF;

  -- 3. Get/Create Inventory Item
  SELECT id INTO v_inventory_item_id FROM inventory_items WHERE sku = p_product_sku;
  IF v_inventory_item_id IS NULL THEN
    INSERT INTO inventory_items (id, sku, product_name, current_stock, unit)
    VALUES (gen_random_uuid(), p_product_sku, v_product.product_name, 0, 'PCS')
    RETURNING id INTO v_inventory_item_id;
  END IF;

  -- 4. Determine Order UOM (Default to CARTON)
  SELECT id INTO v_uom_id FROM uoms WHERE UPPER(code) = UPPER(p_order_uom_code);
  IF v_uom_id IS NULL THEN
    SELECT id INTO v_uom_id FROM uoms WHERE UPPER(code) = 'CARTON';
  END IF;

  -- =========================================================================
  -- PRICING LOGIC
  -- =========================================================================
  
  -- A. Get Active Price List
  v_price_list_id := v_order.price_list_id;
  IF v_price_list_id IS NULL THEN
     SELECT id INTO v_price_list_id FROM price_lists WHERE name LIKE '%8%' LIMIT 1;
  END IF;

  -- B. Find Price List Item & its UOM (This is the specific pricing unit)
  SELECT id, price_uom_id, base_price 
  INTO v_pli_id, v_price_uom_id, v_base_price
  FROM price_list_items 
  WHERE price_list_id = v_price_list_id 
    AND product_id = v_product.id
  LIMIT 1;

  -- C. Fetch Price (Level Specific OR Base)
  IF v_pli_id IS NOT NULL THEN
    -- Try Level Price
    IF v_order.customer_level IS NOT NULL THEN
      SELECT landed_price INTO v_unit_price
      FROM price_list_item_levels
      WHERE price_list_item_id = v_pli_id
        AND LOWER(customer_level) = LOWER(v_order.customer_level)
      LIMIT 1;
    END IF;
    
    -- Fallback to Base Price if Level Price missing
    IF v_unit_price IS NULL OR v_unit_price = 0 THEN
      v_unit_price := v_base_price;
    END IF;
  END IF;

  -- D. Fallback: Calculate from MRP (if no price list entry found)
  IF (v_unit_price IS NULL OR v_unit_price = 0) AND v_product.mrp IS NOT NULL THEN
     v_unit_price := ROUND(v_product.mrp * 0.92, 2);
     -- Assume MRP is for Base UOM, we wrap this later if valid
  END IF;
  
  IF v_unit_price IS NULL THEN v_unit_price := 0; END IF;

  -- =========================================================================
  -- UOM CONVERSION LOGIC (The Fix)
  -- =========================================================================
  
  -- If we ordered a CARTON but Price is for JAR/PCS, we must Multiply!
  IF v_uom_id IS NOT NULL AND v_price_uom_id IS NOT NULL AND v_uom_id <> v_price_uom_id THEN
    
    -- Find conversion: Order UOM (Carton) -> Price UOM (Jar)
    SELECT COALESCE(conversion_factor, multiplier) INTO v_conversion_factor
    FROM product_uom_conversions
    WHERE product_id = v_product.id
      AND from_uom_id = v_uom_id       -- Order UOM (Carton)
      AND to_uom_id = v_price_uom_id   -- Price UOM (Jar/Pcs)
    LIMIT 1;
    
    -- Apply Multiplier (e.g. Price 110 * 16 Jars = 1760)
    IF v_conversion_factor IS NOT NULL AND v_conversion_factor > 1 THEN
       v_unit_price := v_unit_price * v_conversion_factor;
    END IF;
    
  END IF;

  -- =========================================================================

  -- E. Determine Snapshot Pack Size (Items per Carton) for Invoice Display
  -- This is usually Carton -> Base Unit (e.g. 1 Carton = 220 Pcs or 16 Jars)
  SELECT COALESCE(conversion_factor, multiplier, 1)::INTEGER INTO v_pack_size
  FROM product_uom_conversions
  WHERE product_id = v_product.id 
  AND from_uom_id = v_uom_id
  -- Prefer conversion to the Price UOM if possible, else any child
  ORDER BY (to_uom_id = v_price_uom_id) DESC
  LIMIT 1;

  IF v_pack_size IS NULL OR v_pack_size = 0 THEN v_pack_size := 1; END IF;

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
  UPDATE orders
  SET total_amount = COALESCE(total_amount, 0) + (v_unit_price * p_order_qty),
      updated_at = NOW()
  WHERE id = p_order_id;

  RETURN json_build_object(
    'success', true,
    'order_item_id', v_order_item_id,
    'product_name', v_product.product_name,
    'unit_price', v_unit_price,
    'pack_size', v_pack_size,
    'message', 'Price adjusted for UOM conversion'
  );
END;
$$;

GRANT EXECUTE ON FUNCTION add_order_item_priced_v2(UUID, TEXT, TEXT, NUMERIC) TO authenticated;
