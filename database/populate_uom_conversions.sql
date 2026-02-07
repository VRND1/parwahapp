-- =============================================================================
-- Product UOM Conversions - Pack Size Data (FIXED VERSION)
-- =============================================================================
-- 
-- Table structure confirmed:
-- - id (uuid)
-- - product_id (uuid)
-- - from_uom_id (uuid)
-- - to_uom_id (uuid)
-- - multiplier (numeric)
-- - conversion_factor (numeric)
-- - created_at (timestamp)
--
-- RUN THIS IN SUPABASE SQL EDITOR
-- =============================================================================

-- First, ensure the UOMs exist
INSERT INTO uoms (id, code, name) VALUES 
  (gen_random_uuid(), 'CARTON', 'Carton'),
  (gen_random_uuid(), 'BOX', 'Box'),
  (gen_random_uuid(), 'JAR', 'Jar'),
  (gen_random_uuid(), 'SHEET', 'Sheet'),
  (gen_random_uuid(), 'PCS', 'Pieces')
ON CONFLICT (code) DO NOTHING;

-- =============================================================================
-- BATTERIES - Magic Cell AA Battery
-- Hierarchy: CARTON (10 BOX) -> BOX (10 SHEET) -> SHEET (10 PCS)
-- =============================================================================
DO $$
DECLARE
  v_product_id UUID;
  v_carton_uom_id UUID;
  v_box_uom_id UUID;
  v_sheet_uom_id UUID;
  v_pcs_uom_id UUID;
BEGIN
  -- Get UOM IDs
  SELECT id INTO v_carton_uom_id FROM uoms WHERE UPPER(code) = 'CARTON';
  SELECT id INTO v_box_uom_id FROM uoms WHERE UPPER(code) = 'BOX';
  SELECT id INTO v_sheet_uom_id FROM uoms WHERE UPPER(code) = 'SHEET';
  SELECT id INTO v_pcs_uom_id FROM uoms WHERE UPPER(code) = 'PCS';
  
  -- Loop through all battery products
  FOR v_product_id IN 
    SELECT p.id FROM products p
    LEFT JOIN product_categories pc ON p.category_id = pc.id
    WHERE LOWER(pc.name) LIKE '%batter%'
  LOOP
    -- Delete existing conversions for this product first
    DELETE FROM product_uom_conversions WHERE product_id = v_product_id;
    
    -- CARTON -> BOX: 10 boxes per carton
    INSERT INTO product_uom_conversions (id, product_id, from_uom_id, to_uom_id, multiplier, conversion_factor)
    VALUES (gen_random_uuid(), v_product_id, v_carton_uom_id, v_box_uom_id, 10, 10);
    
    -- BOX -> SHEET: 10 sheets per box
    INSERT INTO product_uom_conversions (id, product_id, from_uom_id, to_uom_id, multiplier, conversion_factor)
    VALUES (gen_random_uuid(), v_product_id, v_box_uom_id, v_sheet_uom_id, 10, 10);
    
    -- SHEET -> PCS: 10 pcs per sheet
    INSERT INTO product_uom_conversions (id, product_id, from_uom_id, to_uom_id, multiplier, conversion_factor)
    VALUES (gen_random_uuid(), v_product_id, v_sheet_uom_id, v_pcs_uom_id, 10, 10);
  END LOOP;
  
  RAISE NOTICE 'Updated battery product conversions';
END $$;

-- =============================================================================
-- HAIR DYE - Hair Dye (25ml)
-- Hierarchy: CARTON (40 BOX) -> BOX (12 PCS)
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
  
  -- Loop through all hair dye products
  FOR v_product_id IN 
    SELECT p.id FROM products p
    LEFT JOIN product_categories pc ON p.category_id = pc.id
    WHERE LOWER(pc.name) LIKE '%hair%' OR LOWER(pc.name) LIKE '%dye%'
  LOOP
    -- Delete existing conversions for this product first
    DELETE FROM product_uom_conversions WHERE product_id = v_product_id;
    
    -- CARTON -> BOX: 40 boxes per carton
    INSERT INTO product_uom_conversions (id, product_id, from_uom_id, to_uom_id, multiplier, conversion_factor)
    VALUES (gen_random_uuid(), v_product_id, v_carton_uom_id, v_box_uom_id, 40, 40);
    
    -- BOX -> PCS: 12 pcs per box
    INSERT INTO product_uom_conversions (id, product_id, from_uom_id, to_uom_id, multiplier, conversion_factor)
    VALUES (gen_random_uuid(), v_product_id, v_box_uom_id, v_pcs_uom_id, 12, 12);
  END LOOP;
  
  RAISE NOTICE 'Updated hair dye product conversions';
END $$;

-- =============================================================================
-- CONFECTIONERY - Default JAR/CARTON conversions (16 JAR per CARTON)
-- =============================================================================
DO $$
DECLARE
  v_product_id UUID;
  v_carton_uom_id UUID;
  v_jar_uom_id UUID;
  v_pcs_uom_id UUID;
BEGIN
  -- Get UOM IDs
  SELECT id INTO v_carton_uom_id FROM uoms WHERE UPPER(code) = 'CARTON';
  SELECT id INTO v_jar_uom_id FROM uoms WHERE UPPER(code) = 'JAR';
  SELECT id INTO v_pcs_uom_id FROM uoms WHERE UPPER(code) = 'PCS';
  
  -- Loop through all confectionery products (excluding batteries and hair dye)
  FOR v_product_id IN 
    SELECT p.id FROM products p
    LEFT JOIN product_categories pc ON p.category_id = pc.id
    WHERE LOWER(pc.name) LIKE '%confection%' 
       OR LOWER(pc.name) LIKE '%vinsa%'
       OR LOWER(pc.name) LIKE '%candy%'
  LOOP
    -- Delete existing conversions for this product first
    DELETE FROM product_uom_conversions WHERE product_id = v_product_id;
    
    -- CARTON -> JAR: 16 jars per carton (default)
    INSERT INTO product_uom_conversions (id, product_id, from_uom_id, to_uom_id, multiplier, conversion_factor)
    VALUES (gen_random_uuid(), v_product_id, v_carton_uom_id, v_jar_uom_id, 16, 16);
    
    -- JAR -> PCS: 220 pcs per jar (default for most candies)
    INSERT INTO product_uom_conversions (id, product_id, from_uom_id, to_uom_id, multiplier, conversion_factor)
    VALUES (gen_random_uuid(), v_product_id, v_jar_uom_id, v_pcs_uom_id, 220, 220);
  END LOOP;
  
  RAISE NOTICE 'Updated confectionery product conversions';
END $$;

-- =============================================================================
-- Verify the data was inserted
-- =============================================================================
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
ORDER BY pc.name, p.product_name, fu.code
LIMIT 50;
