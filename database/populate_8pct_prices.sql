-- =============================================================================
-- Populate 8% Price List with calculated prices (MRP - 8%)
-- =============================================================================
-- 
-- Formula: base_price = MRP * (1 - 0.08) = MRP * 0.92
--
-- RUN THIS IN SUPABASE SQL EDITOR
-- =============================================================================

-- Step 1: Get the 8% price list ID
DO $$
DECLARE
  v_price_list_id UUID;
  v_product RECORD;
  v_calculated_price NUMERIC(12,2);
BEGIN
  -- Get the 8% price list
  SELECT id INTO v_price_list_id 
  FROM price_lists 
  WHERE name LIKE '%8%' 
  LIMIT 1;

  IF v_price_list_id IS NULL THEN
    RAISE EXCEPTION '8%% price list not found!';
  END IF;

  RAISE NOTICE 'Using price list: %', v_price_list_id;

  -- Update all products with calculated price (MRP - 8%)
  FOR v_product IN 
    SELECT p.id, p.product_name, p.mrp 
    FROM products p 
    WHERE p.mrp IS NOT NULL AND p.mrp > 0
  LOOP
    -- Calculate price: MRP * 0.92 (8% discount from MRP)
    v_calculated_price := ROUND(v_product.mrp * 0.92, 2);
    
    -- Check if entry exists in price_list_items
    IF EXISTS (
      SELECT 1 FROM price_list_items 
      WHERE price_list_id = v_price_list_id AND product_id = v_product.id
    ) THEN
      -- Update existing entry
      UPDATE price_list_items 
      SET base_price = v_calculated_price
      WHERE price_list_id = v_price_list_id AND product_id = v_product.id;
    ELSE
      -- Insert new entry
      INSERT INTO price_list_items (id, price_list_id, product_id, base_price, created_at)
      VALUES (gen_random_uuid(), v_price_list_id, v_product.id, v_calculated_price, NOW());
    END IF;
    
    RAISE NOTICE 'Product: %, MRP: %, Price (8%%): %', v_product.product_name, v_product.mrp, v_calculated_price;
  END LOOP;
END $$;

-- Step 2: Verify the prices were set
SELECT 
  p.product_name,
  p.mrp as product_mrp,
  pli.base_price as calculated_price_8pct,
  pl.name as price_list_name
FROM price_list_items pli
JOIN products p ON pli.product_id = p.id
JOIN price_lists pl ON pli.price_list_id = pl.id
WHERE pl.name LIKE '%8%'
  AND pli.base_price IS NOT NULL
ORDER BY p.product_name
LIMIT 30;
