-- =============================================================================
-- FIX VINSA SPECIFIC PRICING (VINSA 808 & VINSA 105)
-- =============================================================================
-- Problem: System was calculating wrong Carton price for VINSA 808 and 105.
-- Requirement: Carton Price = Base Price (per Set) * 288.
-- Method:
-- 1. Ensure 1 Carton = 288 PCS conversion exists for these products.
-- 2. Remove any pre-defined "Carton" prices from the price list to force
--    the system to use the Base Price * Conversion logic.
-- =============================================================================

DO $$
DECLARE
    v_product_id UUID;
    v_carton_uom_id UUID;
    v_box_uom_id UUID;
    v_pcs_uom_id UUID;
BEGIN
    -- 1. Get UOM IDs
    SELECT id INTO v_carton_uom_id FROM uoms WHERE UPPER(code) = 'CARTON' LIMIT 1;
    SELECT id INTO v_box_uom_id FROM uoms WHERE UPPER(code) = 'BOX' LIMIT 1;
    -- Assuming 'PCS' or 'SET' is the base. Usually 'PCS' in this DB.
    SELECT id INTO v_pcs_uom_id FROM uoms WHERE UPPER(code) = 'PCS' LIMIT 1; 

    -- 2. Loop through the specific VINSA products
    FOR v_product_id IN 
        SELECT id FROM products 
        WHERE SKU LIKE '%VINSA%808%' OR SKU LIKE '%VINSA%105%'
           OR product_name LIKE '%VINSA 808%' OR product_name LIKE '%VINSA 105%'
    LOOP
        RAISE NOTICE 'Fixing pricing for Product ID: %', v_product_id;

        -- A. Remove explicit Carton Price (so it falls back to Base Price)
        DELETE FROM price_list_items 
        WHERE product_id = v_product_id 
          AND price_uom_id = v_carton_uom_id;

        -- B. Correct UOM Conversions
        -- Clear existing to avoid duplicates/conflicts
        DELETE FROM product_uom_conversions WHERE product_id = v_product_id;

        -- Insert Carton -> PCS (288 Sets)
        -- This ensures: Order 1 Carton => 288 PCS. Price = Base * 288.
        INSERT INTO product_uom_conversions (id, product_id, from_uom_id, to_uom_id, multiplier, conversion_factor)
        VALUES (gen_random_uuid(), v_product_id, v_carton_uom_id, v_pcs_uom_id, 288, 288);

        -- Insert Carton -> Box (24 Boxes) - Optional but good for completeness
        INSERT INTO product_uom_conversions (id, product_id, from_uom_id, to_uom_id, multiplier, conversion_factor)
        VALUES (gen_random_uuid(), v_product_id, v_carton_uom_id, v_box_uom_id, 24, 24);

        -- Insert Box -> PCS (12 Sets)
        INSERT INTO product_uom_conversions (id, product_id, from_uom_id, to_uom_id, multiplier, conversion_factor)
        VALUES (gen_random_uuid(), v_product_id, v_box_uom_id, v_pcs_uom_id, 12, 12);

    END LOOP;
END $$;
