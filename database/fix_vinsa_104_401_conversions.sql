-- =============================================================================
-- FIX UOM CONVERSIONS: VINSA 104 & 401
-- =============================================================================
-- Problem: Database has wrong conversions (e.g. 3520 PCS/Carton) instead of 576.
-- Solution: Force 1 Carton = 576 PCS (48x12).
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

    -- Update VINSA 104 & 401
    FOR v_product_id IN 
        SELECT id FROM products 
        WHERE (product_name LIKE '%VINSA 401%' OR sku LIKE '%VINSA%401%')
           OR (product_name LIKE '%VINSA 104%' OR sku LIKE '%VINSA%104%')
    LOOP
        RAISE NOTICE 'Fixing conversions for Product ID: %', v_product_id;

        -- 1. Clear OLD Conversions
        DELETE FROM product_uom_conversions WHERE product_id = v_product_id;
        
        -- 2. Insert NEW Correct Conversions (1 Carton = 576 PCS)
        
        -- Carton -> PCS (576)
        INSERT INTO product_uom_conversions (id, product_id, from_uom_id, to_uom_id, multiplier, conversion_factor)
        VALUES (gen_random_uuid(), v_product_id, v_carton_uom_id, v_pcs_uom_id, 576, 576);
        
        -- Carton -> Box (48) ? Assuming 48 Boxes per Carton based on (48x12)
        INSERT INTO product_uom_conversions (id, product_id, from_uom_id, to_uom_id, multiplier, conversion_factor)
        VALUES (gen_random_uuid(), v_product_id, v_carton_uom_id, v_box_uom_id, 48, 48);
        
        -- Box -> PCS (12)
        INSERT INTO product_uom_conversions (id, product_id, from_uom_id, to_uom_id, multiplier, conversion_factor)
        VALUES (gen_random_uuid(), v_product_id, v_box_uom_id, v_pcs_uom_id, 12, 12);
        
    END LOOP;
    
    RAISE NOTICE 'Done fixing 104/401 conversions.';
END $$;
