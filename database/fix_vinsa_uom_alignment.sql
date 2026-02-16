-- =============================================================================
-- FIX UOM ID MISMATCH FOR VINSA PRICING
-- =============================================================================
-- The pricing is attached to a specific "PCS" UOM ID.
-- We must ensure the "Carton -> PCS" conversion uses THAT SAME "PCS" UOM ID.
-- Otherwise, the system won't know how to convert Carton -> Link Price UOM.
-- =============================================================================

DO $$
DECLARE
    v_product_id UUID;
    v_price_uom_id UUID;
    v_carton_uom_id UUID;
    v_pricing_rec RECORD;
BEGIN
    SELECT id INTO v_carton_uom_id FROM uoms WHERE UPPER(code) = 'CARTON' LIMIT 1;

    -- Loop through VINSA products that have prices
    FOR v_pricing_rec IN 
        SELECT DISTINCT p.id as product_id, pli.price_uom_id, p.product_name
        FROM price_list_items pli
        JOIN products p ON pli.product_id = p.id
        JOIN uoms u ON pli.price_uom_id = u.id
        WHERE (p.product_name LIKE '%VINSA 808%' OR p.product_name LIKE '%VINSA 105%')
          AND UPPER(u.code) IN ('PCS', 'SET', 'UNIT')
    LOOP
        RAISE NOTICE 'Fixing conversions for % (Price UOM ID: %)', v_pricing_rec.product_name, v_pricing_rec.price_uom_id;
        
        -- 1. Delete existing Carton -> PCS/SET conversions to avoid conflicts
        DELETE FROM product_uom_conversions 
        WHERE product_id = v_pricing_rec.product_id 
          AND from_uom_id = v_carton_uom_id
          AND to_uom_id = v_pricing_rec.price_uom_id;

        -- 2. Insert Correct Conversion: Carton -> [The UOM of the Price] = 288
        INSERT INTO product_uom_conversions (id, product_id, from_uom_id, to_uom_id, multiplier, conversion_factor)
        VALUES (gen_random_uuid(), v_pricing_rec.product_id, v_carton_uom_id, v_pricing_rec.price_uom_id, 288, 288);
        
        -- Optional: Ensure Box -> [Price UOM] = 12
        -- Find Box ID
        -- Assume v_box_uom_id ... skipping for brevity, Carton->Price UOM is critical one.
        
    END LOOP;
END $$;
