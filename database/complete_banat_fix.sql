-- =============================================================================
-- COMPLETE BANAT FIX: DATA + PRICING LOGIC
-- =============================================================================
-- This script fixes BOTH the missing UOM conversions (Data) AND the pricing calculation (Logic).
-- It ensures Banat products have:
-- 1. Correct UOM Conversions (1 Carton = 6 Box, 1 Box = 12 Pcs)
-- 2. Correct MRPs (updated prices)
-- 3. Correct Pricing Logic (Multiplying Unit Price by Pack Size)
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
  v_count INTEGER := 0;
BEGIN
  -- Get UOM IDs (Case insensitive)
  SELECT id INTO v_carton_uom_id FROM uoms WHERE UPPER(code) = 'CARTON' LIMIT 1;
  SELECT id INTO v_box_uom_id FROM uoms WHERE UPPER(code) = 'BOX' LIMIT 1;
  SELECT id INTO v_pcs_uom_id FROM uoms WHERE UPPER(code) = 'PCS' LIMIT 1;

  -- Verify UOMs exist
  IF v_carton_uom_id IS NULL OR v_box_uom_id IS NULL OR v_pcs_uom_id IS NULL THEN
     RAISE EXCEPTION 'Missing required UOMs (CARTON, BOX, PCS). Please check uoms table.';
  END IF;
  
  -- Loop through all Banat/Toothbrush products
  -- Matches by Name OR SKU
  FOR v_product_id IN 
    SELECT p.id FROM products p
    LEFT JOIN product_categories pc ON p.category_id = pc.id
    WHERE LOWER(pc.name) LIKE '%banat%' 
       OR LOWER(pc.name) LIKE '%toothbrush%'
       OR LOWER(p.product_name) LIKE '%banat%'
       OR LOWER(p.sku) LIKE 'banat_%'
  LOOP
    -- 1. Cleanslate: Delete existing conversions for this product
    DELETE FROM product_uom_conversions WHERE product_id = v_product_id;
    
    -- 2. Insert CARTON -> BOX (6 Boxes per Carton)
    INSERT INTO product_uom_conversions (id, product_id, from_uom_id, to_uom_id, multiplier, conversion_factor)
    VALUES (gen_random_uuid(), v_product_id, v_carton_uom_id, v_box_uom_id, 6, 6);
    
    -- 3. Insert BOX -> PCS (12 Pcs per Box)
    INSERT INTO product_uom_conversions (id, product_id, from_uom_id, to_uom_id, multiplier, conversion_factor)
    VALUES (gen_random_uuid(), v_product_id, v_box_uom_id, v_pcs_uom_id, 12, 12);
    
    v_count := v_count + 1;
  END LOOP;
  
  RAISE NOTICE 'Fixed UOM conversions for % Banat products.', v_count;
END $$;


-- =============================================================================
-- SECTION 2: UPDATE MRPs (DATA)
-- =============================================================================

-- Ensure Banat products have the correct MRPs so 8% calc is correct
UPDATE products SET mrp = 150 WHERE LOWER(product_name) LIKE '%banat%' AND (LOWER(product_name) LIKE '%dino%' OR LOWER(sku) LIKE '%511117%');
UPDATE products SET mrp = 160 WHERE LOWER(product_name) LIKE '%banat%' AND (LOWER(product_name) LIKE '%toobright%' OR LOWER(sku) LIKE '%511185%');
UPDATE products SET mrp = 160 WHERE LOWER(product_name) LIKE '%banat%' AND (LOWER(product_name) LIKE '%toofresh%' OR LOWER(sku) LIKE '%511412%');
UPDATE products SET mrp = 120 WHERE LOWER(product_name) LIKE '%banat%' AND (LOWER(product_name) LIKE '%sweepy%' OR LOWER(sku) LIKE '%515986%');
UPDATE products SET mrp = 150 WHERE LOWER(product_name) LIKE '%banat%' AND (LOWER(product_name) LIKE '%relaxion%' OR LOWER(sku) LIKE '%512152%');
UPDATE products SET mrp = 200 WHERE LOWER(product_name) LIKE '%banat%' AND (LOWER(product_name) LIKE '%hour glass%' OR LOWER(sku) LIKE '%525689%');


-- =============================================================================
-- SECTION 3: FIX PRICING FUNCTIONS (LOGIC)
-- =============================================================================

-- Updated function to calculate price with robust UOM conversion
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
  v_pli_id UUID; 
  v_price_source_uom_id UUID;
BEGIN
  -- 1. Get Order and Customer Info
  SELECT o.*, c.customer_level 
  INTO v_order
  FROM orders o
  LEFT JOIN customers c ON o.customer_id = c.id
  WHERE o.id = p_order_id;

  IF v_order.id IS NULL THEN RAISE EXCEPTION 'Order % not found', p_order_id; END IF;

  -- 2. Validate Product
  SELECT * INTO v_product FROM products WHERE sku = p_product_sku;
  IF v_product.id IS NULL THEN RAISE EXCEPTION 'Product with SKU % not found', p_product_sku; END IF;

  -- 3. Get/Create Inventory Item
  SELECT id INTO v_inventory_item_id FROM inventory_items WHERE sku = p_product_sku;
  IF v_inventory_item_id IS NULL THEN
    INSERT INTO inventory_items (id, sku, product_name, current_stock, unit)
    VALUES (gen_random_uuid(), p_product_sku, v_product.product_name, 0, 'PCS')
    RETURNING id INTO v_inventory_item_id;
  END IF;

  -- 4. UOM Handling
  SELECT id INTO v_uom_id FROM uoms WHERE UPPER(code) = UPPER(p_order_uom_code);
  IF v_uom_id IS NULL THEN SELECT id INTO v_uom_id FROM uoms WHERE UPPER(code) = 'CARTON' LIMIT 1; END IF;
  SELECT id INTO v_base_uom_id FROM uoms WHERE UPPER(code) = 'PCS' LIMIT 1;

  -- 5. Calculate Pack Size (Order UOM -> PCS)
  -- Try Direct (e.g. Box -> Pcs)
  SELECT COALESCE(conversion_factor, multiplier, 1)::INTEGER INTO v_pack_size
  FROM product_uom_conversions
  WHERE product_id = v_product.id AND from_uom_id = v_uom_id AND to_uom_id = v_base_uom_id
  LIMIT 1;

  -- Try 2-Step (e.g. Carton -> Box -> Pcs)
  IF v_pack_size IS NULL THEN
      SELECT (c1.conversion_factor * c2.conversion_factor)::INTEGER INTO v_pack_size
      FROM product_uom_conversions c1
      JOIN product_uom_conversions c2 ON c1.to_uom_id = c2.from_uom_id
      WHERE c1.product_id = v_product.id AND c1.from_uom_id = v_uom_id AND c2.to_uom_id = v_base_uom_id
      LIMIT 1;
  END IF;
  
  -- Fallback logic
  IF v_pack_size IS NULL OR v_pack_size = 0 THEN v_pack_size := 1; END IF;
  
  -- 6. Pricing Logic
  v_price_list_id := v_order.price_list_id;
  IF v_price_list_id IS NULL THEN
     SELECT id INTO v_price_list_id FROM price_lists WHERE name LIKE '%8%' LIMIT 1;
  END IF;

  -- Find Price
  SELECT id, price_uom_id INTO v_pli_id, v_price_source_uom_id
  FROM price_list_items 
  WHERE price_list_id = v_price_list_id AND product_id = v_product.id AND price_uom_id = v_uom_id LIMIT 1;

  IF v_pli_id IS NULL THEN
    SELECT id, price_uom_id INTO v_pli_id, v_price_source_uom_id
    FROM price_list_items 
    WHERE price_list_id = v_price_list_id AND product_id = v_product.id AND price_uom_id = v_base_uom_id LIMIT 1;
  END IF;
  
  IF v_pli_id IS NULL THEN -- ANY
    SELECT id, price_uom_id INTO v_pli_id, v_price_source_uom_id
    FROM price_list_items 
    WHERE price_list_id = v_price_list_id AND product_id = v_product.id LIMIT 1;
  END IF;

  -- Get Price Value
  IF v_pli_id IS NOT NULL THEN
    IF v_order.customer_level IS NOT NULL THEN
        SELECT landed_price INTO v_unit_price FROM price_list_item_levels
        WHERE price_list_item_id = v_pli_id AND LOWER(customer_level) = LOWER(v_order.customer_level) LIMIT 1;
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

  -- Apply Conversion: If Price is per PCS but Order is per BOX/CARTON
  IF (v_price_source_uom_id IS NULL OR v_price_source_uom_id = v_base_uom_id) 
     AND v_uom_id <> v_base_uom_id THEN
      v_unit_price := v_unit_price * v_pack_size;
  END IF;

  -- 7. Insert Item
  v_order_item_id := gen_random_uuid();
  INSERT INTO order_items (id, order_id, inventory_item_id, quantity, unit_price, order_uom_id, jar_per_carton_snapshot, created_at) 
  VALUES (v_order_item_id, p_order_id, v_inventory_item_id, p_order_qty::INTEGER, v_unit_price, v_uom_id, v_pack_size, NOW());

  UPDATE orders SET total_amount = (SELECT COALESCE(SUM(unit_price * quantity), 0) FROM order_items WHERE order_id = p_order_id), updated_at = NOW() WHERE id = p_order_id;

  RETURN json_build_object('success', true, 'order_item_id', v_order_item_id, 'unit_price', v_unit_price, 'pack_size', v_pack_size);
END;
$$;
GRANT EXECUTE ON FUNCTION add_order_item_priced_v2(UUID, TEXT, TEXT, NUMERIC) TO authenticated;

-- Update REPRICE function (exact same logic logic)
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
  v_price_list_id UUID;
  v_pli_id UUID;
  v_price_source_uom_id UUID;
  v_updated_price NUMERIC(12,2);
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
  FROM product_uom_conversions
  WHERE product_id = v_product.id AND from_uom_id = v_uom_id AND to_uom_id = v_base_uom_id LIMIT 1;

  IF v_pack_size IS NULL THEN
      SELECT (c1.conversion_factor * c2.conversion_factor)::INTEGER INTO v_pack_size
      FROM product_uom_conversions c1
      JOIN product_uom_conversions c2 ON c1.to_uom_id = c2.from_uom_id
      WHERE c1.product_id = v_product.id AND c1.from_uom_id = v_uom_id AND c2.to_uom_id = v_base_uom_id LIMIT 1;
  END IF;
  IF v_pack_size IS NULL OR v_pack_size = 0 THEN v_pack_size := 1; END IF;

  -- Pricing
  v_price_list_id := v_order.price_list_id;
  IF v_price_list_id IS NULL THEN SELECT id INTO v_price_list_id FROM price_lists WHERE name LIKE '%8%' LIMIT 1; END IF;

  SELECT id, price_uom_id INTO v_pli_id, v_price_source_uom_id FROM price_list_items 
  WHERE price_list_id = v_price_list_id AND product_id = v_product.id AND price_uom_id = v_uom_id LIMIT 1;

  IF v_pli_id IS NULL THEN
    SELECT id, price_uom_id INTO v_pli_id, v_price_source_uom_id FROM price_list_items 
    WHERE price_list_id = v_price_list_id AND product_id = v_product.id AND price_uom_id = v_base_uom_id LIMIT 1;
  END IF;
  IF v_pli_id IS NULL THEN
    SELECT id, price_uom_id INTO v_pli_id, v_price_source_uom_id FROM price_list_items 
    WHERE price_list_id = v_price_list_id AND product_id = v_product.id LIMIT 1;
  END IF;

  IF v_pli_id IS NOT NULL THEN
    IF v_order.customer_level IS NOT NULL THEN
        SELECT landed_price INTO v_unit_price FROM price_list_item_levels WHERE price_list_item_id = v_pli_id AND LOWER(customer_level) = LOWER(v_order.customer_level) LIMIT 1;
    END IF;
    IF v_unit_price IS NULL OR v_unit_price = 0 THEN SELECT base_price INTO v_unit_price FROM price_list_items WHERE id = v_pli_id; END IF;
  END IF;

  IF v_unit_price IS NULL OR v_unit_price = 0 THEN
      IF v_product.mrp IS NOT NULL THEN
          v_unit_price := ROUND(v_product.mrp * 0.92, 2);
          v_price_source_uom_id := v_base_uom_id;
      END IF;
  END IF;
  IF v_unit_price IS NULL THEN v_unit_price := 0; END IF;

  IF (v_price_source_uom_id IS NULL OR v_price_source_uom_id = v_base_uom_id) AND v_uom_id <> v_base_uom_id THEN
      v_unit_price := v_unit_price * v_pack_size;
  END IF;
  
  UPDATE order_items SET quantity = p_new_qty, unit_price = v_unit_price, order_uom_id = v_uom_id, jar_per_carton_snapshot = v_pack_size WHERE id = p_order_item_id;
  UPDATE orders SET total_amount = (SELECT COALESCE(SUM(unit_price * quantity), 0) FROM order_items WHERE order_id = v_order_id), updated_at = NOW() WHERE id = v_order_id;
  
  RETURN json_build_object('success', true, 'unit_price', v_unit_price);
END;
$$;
GRANT EXECUTE ON FUNCTION reprice_order_item_v1(UUID, TEXT, NUMERIC) TO authenticated;

COMMIT;
