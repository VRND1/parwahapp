-- =============================================================================
-- DEBUG VINSA PRICING
-- =============================================================================

DO $$
DECLARE
    v_product_rec RECORD;
    v_uom_rec RECORD;
    v_price_rec RECORD;
    v_conversion_rec RECORD;
    v_product_ids UUID[];
    v_pid UUID;
    v_pcs_uom_id UUID;
    v_carton_uom_id UUID;
BEGIN
    RAISE NOTICE '--- DEBUG START ---';

    -- Get UOM IDs
    SELECT id INTO v_pcs_uom_id FROM uoms WHERE UPPER(code) = 'PCS';
    SELECT id INTO v_carton_uom_id FROM uoms WHERE UPPER(code) = 'CARTON';
    
    RAISE NOTICE 'PCS UOM ID: %, CARTON UOM ID: %', v_pcs_uom_id, v_carton_uom_id;

    -- Find Products
    FOR v_product_rec IN 
        SELECT * FROM products 
        WHERE SKU LIKE '%VINSA%808%' OR SKU LIKE '%VINSA%105%'
    LOOP
        RAISE NOTICE '---------------------------------------------------';
        RAISE NOTICE 'Product: % (ID: %, SKU: %)', v_product_rec.product_name, v_product_rec.id, v_product_rec.sku;
        
        -- Check Conversions
        FOR v_conversion_rec IN 
            SELECT c.*, u1.code as from_code, u2.code as to_code 
            FROM product_uom_conversions c
            JOIN uoms u1 ON c.from_uom_id = u1.id
            JOIN uoms u2 ON c.to_uom_id = u2.id
            WHERE c.product_id = v_product_rec.id
        LOOP
            RAISE NOTICE '  Conversion: % -> % = % (Multiplier: %)', 
                v_conversion_rec.from_code, v_conversion_rec.to_code, v_conversion_rec.conversion_factor, v_conversion_rec.multiplier;
        END LOOP;

        -- Check Prices
        FOR v_price_rec IN 
            SELECT pli.*, u.code as uom_code, pl.name as pl_name
            FROM price_list_items pli
            JOIN uoms u ON pli.price_uom_id = u.id
            JOIN price_lists pl ON pli.price_list_id = pl.id
            WHERE pli.product_id = v_product_rec.id
        LOOP
            RAISE NOTICE '  Price: % ID: %, List: %, UOM: %, Base: %, Landed: %', 
                v_price_rec.id, v_price_rec.pl_name, v_price_rec.uom_code, v_price_rec.base_price, v_price_rec.landed_price;
        END LOOP;

    END LOOP;
    
    RAISE NOTICE '--- DEBUG END ---';
END $$;
