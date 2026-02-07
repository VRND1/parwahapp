-- =============================================================================
-- Fix Banat (Toothbrush) UOM Conversions and MRPs
-- =============================================================================
-- 
-- Pack Size: 6 BOX/CARTON, 12 PCS/BOX (72 total Pcs/Carton)
-- 
-- RUN THIS IN SUPABASE SQL EDITOR
-- =============================================================================

-- =============================================================================
-- STEP 1: Update UOM Conversions for Banat/Toothbrush products
-- =============================================================================
DO $$
DECLARE
  v_product_id UUID;
  v_carton_uom_id UUID;
  v_box_uom_id UUID;
  v_pcs_uom_id UUID;
BEGIN
  -- Get UOM IDs
  SELECT id INTO v_carton_uom_id FROM uoms WHERE UPPER(code) = 'CARTON';
  SELECT id INTO v_box_uom_id FROM uoms WHERE UPPER(code) = 'BOX';
  SELECT id INTO v_pcs_uom_id FROM uoms WHERE UPPER(code) = 'PCS';
  
  -- Loop through all Banat/Toothbrush products
  FOR v_product_id IN 
    SELECT p.id FROM products p
    LEFT JOIN product_categories pc ON p.category_id = pc.id
    WHERE LOWER(pc.name) LIKE '%banat%' 
       OR LOWER(pc.name) LIKE '%toothbrush%'
       OR LOWER(pc.name) LIKE '%oral%'
       OR LOWER(p.product_name) LIKE '%banat%'
  LOOP
    -- Delete existing conversions for this product first
    DELETE FROM product_uom_conversions WHERE product_id = v_product_id;
    
    -- CARTON -> BOX: 6 boxes per carton
    INSERT INTO product_uom_conversions (id, product_id, from_uom_id, to_uom_id, multiplier, conversion_factor)
    VALUES (gen_random_uuid(), v_product_id, v_carton_uom_id, v_box_uom_id, 6, 6);
    
    -- BOX -> PCS: 12 pcs per box
    INSERT INTO product_uom_conversions (id, product_id, from_uom_id, to_uom_id, multiplier, conversion_factor)
    VALUES (gen_random_uuid(), v_product_id, v_box_uom_id, v_pcs_uom_id, 12, 12);
  END LOOP;
  
  RAISE NOTICE 'Updated Banat/Toothbrush UOM conversions: 6 BOX/CARTON, 12 PCS/BOX';
END $$;

-- =============================================================================
-- STEP 2: Update MRPs for all Banat products
-- =============================================================================

-- BANAT 515986 (SWEEPY JR) - MRP 120
UPDATE products SET mrp = 120 
WHERE LOWER(product_name) LIKE '%515986%' 
   OR LOWER(product_name) LIKE '%sweepy%';

-- BANAT 512152 (RELAXION) - MRP 150
UPDATE products SET mrp = 150 
WHERE LOWER(product_name) LIKE '%512152%' 
   OR LOWER(product_name) LIKE '%relaxion%';

-- BANAT 516198 (BAMBOO SALT) - MRP 150
UPDATE products SET mrp = 150 
WHERE LOWER(product_name) LIKE '%516198%' 
   OR LOWER(product_name) LIKE '%bamboo salt%';

-- BANAT 514332 (CHARCOAL) - MRP 150
UPDATE products SET mrp = 150 
WHERE LOWER(product_name) LIKE '%514332%' 
   OR LOWER(product_name) LIKE '%charcoal%';

-- BANAT 515696 (MISWAK) - MRP 150
UPDATE products SET mrp = 150 
WHERE LOWER(product_name) LIKE '%515696%' 
   OR LOWER(product_name) LIKE '%miswak%';

-- BANAT 516266 (SENSIPLUS PURE SOFT) - MRP 150
UPDATE products SET mrp = 150 
WHERE LOWER(product_name) LIKE '%516266%' 
   OR LOWER(product_name) LIKE '%sensiplus%'
   OR LOWER(product_name) LIKE '%pure soft%';

-- BANAT 513190 (UFO KIDS) - MRP 150
UPDATE products SET mrp = 150 
WHERE LOWER(product_name) LIKE '%513190%' 
   OR LOWER(product_name) LIKE '%ufo kids%';

-- BANAT 511117 (DINO KIDS) - MRP 150
UPDATE products SET mrp = 150 
WHERE LOWER(product_name) LIKE '%511117%' 
   OR LOWER(product_name) LIKE '%dino kids%';

-- BANAT 511412 (TRIACTION TOOFRESH) - MRP 160
UPDATE products SET mrp = 160 
WHERE LOWER(product_name) LIKE '%511412%' 
   OR LOWER(product_name) LIKE '%toofresh%';

-- BANAT 511185 (TRIACTION TOOBRIGHT) - MRP 160
UPDATE products SET mrp = 160 
WHERE LOWER(product_name) LIKE '%511185%' 
   OR LOWER(product_name) LIKE '%toobright%';

-- BANAT 522343 (TRIACTION WHITENESS) - MRP 180
UPDATE products SET mrp = 180 
WHERE LOWER(product_name) LIKE '%522343%' 
   OR LOWER(product_name) LIKE '%whiteness%';

-- BANAT 525689 (JR. HOUR GLASS) - MRP 200
UPDATE products SET mrp = 200 
WHERE LOWER(product_name) LIKE '%525689%' 
   OR LOWER(product_name) LIKE '%hour glass%';

-- BANAT 516181 (PRO 12540 ULTRASOFT) - MRP 200
UPDATE products SET mrp = 200 
WHERE LOWER(product_name) LIKE '%516181%' 
   OR LOWER(product_name) LIKE '%ultrasoft%'
   OR LOWER(product_name) LIKE '%pro 12540%';

-- BANAT 515825 (ULTRA WHITE BOXED) - MRP 250
UPDATE products SET mrp = 250 
WHERE LOWER(product_name) LIKE '%515825%' 
   OR LOWER(product_name) LIKE '%ultra white%';

-- BANAT 515665 (PRO 6240 2 PACK) - MRP 250
UPDATE products SET mrp = 250 
WHERE LOWER(product_name) LIKE '%515665%' 
   OR LOWER(product_name) LIKE '%pro 6240%';

-- =============================================================================
-- STEP 3: Verify the updates
-- =============================================================================

-- Check UOM conversions for Banat products
SELECT 
  p.product_name,
  pc.name as category,
  fu.code as from_uom,
  tu.code as to_uom,
  puc.conversion_factor
FROM product_uom_conversions puc
JOIN products p ON puc.product_id = p.id
LEFT JOIN product_categories pc ON p.category_id = pc.id
JOIN uoms fu ON puc.from_uom_id = fu.id
JOIN uoms tu ON puc.to_uom_id = tu.id
WHERE LOWER(p.product_name) LIKE '%banat%'
   OR LOWER(pc.name) LIKE '%banat%'
   OR LOWER(pc.name) LIKE '%toothbrush%'
ORDER BY p.product_name, fu.code;

-- Check MRPs for Banat products
SELECT product_name, sku, mrp
FROM products
WHERE LOWER(product_name) LIKE '%banat%'
ORDER BY product_name;
