-- =============================================================================
-- FIX: COPY VINSA PRICES TO UNIVERSAL PRICE LIST
-- =============================================================================
-- Problem: Customer is assigned "Universal Price List - 8%", but VINSA prices 
-- are only in "VINSA Price List - 8% Margin".
-- Solution: Copy the VINSA price items and their levels to the Universal list.
-- =============================================================================

DO $$
DECLARE
    v_source_pl_id UUID;
    v_target_pl_id UUID;
    v_source_pli RECORD;
    v_new_pli_id UUID;
    v_level RECORD;
BEGIN
    -- 1. Identify Price Lists
    SELECT id INTO v_source_pl_id FROM price_lists WHERE name LIKE '%VINSA%8%' LIMIT 1;
    SELECT id INTO v_target_pl_id FROM price_lists WHERE name = 'Universal Price List - 8%' LIMIT 1;
    
    IF v_source_pl_id IS NULL THEN RAISE EXCEPTION 'Source Price List (VINSA) not found'; END IF;
    IF v_target_pl_id IS NULL THEN RAISE EXCEPTION 'Target Price List (Universal) not found'; END IF;

    RAISE NOTICE 'Copying from % to %', v_source_pl_id, v_target_pl_id;

    -- 2. Loop through Source Items (VINSA products only)
    FOR v_source_pli IN 
        SELECT pli.* 
        FROM price_list_items pli
        JOIN products p ON pli.product_id = p.id
        WHERE pli.price_list_id = v_source_pl_id
          AND (p.product_name LIKE '%VINSA%' OR p.sku LIKE '%VINSA%')
    LOOP
        -- Check if it already exists in Target
        SELECT id INTO v_new_pli_id FROM price_list_items
        WHERE price_list_id = v_target_pl_id 
          AND product_id = v_source_pli.product_id
          AND price_uom_id = v_source_pli.price_uom_id;
          
        IF v_new_pli_id IS NULL THEN
            -- Create it
            v_new_pli_id := gen_random_uuid();
            INSERT INTO price_list_items (id, price_list_id, product_id, price_uom_id, base_price, created_at)
            VALUES (v_new_pli_id, v_target_pl_id, v_source_pli.product_id, v_source_pli.price_uom_id, v_source_pli.base_price, NOW());
            
            RAISE NOTICE 'Created Item: % (ID: %)', v_source_pli.product_id, v_new_pli_id;
        ELSE
            RAISE NOTICE 'Item Exists: % (ID: %)', v_source_pli.product_id, v_new_pli_id;
            -- Update base price just in case
            UPDATE price_list_items SET base_price = v_source_pli.base_price WHERE id = v_new_pli_id;
        END IF;

        -- 3. Copy Levels (Clear existing for safety, then Insert)
        DELETE FROM price_list_item_levels WHERE price_list_item_id = v_new_pli_id;
        
        FOR v_level IN 
            SELECT * FROM price_list_item_levels WHERE price_list_item_id = v_source_pli.id
        LOOP
            INSERT INTO price_list_item_levels (id, price_list_item_id, customer_level, landed_price, created_at)
            VALUES (gen_random_uuid(), v_new_pli_id, v_level.customer_level, v_level.landed_price, NOW());
        END LOOP;
        
    END LOOP;
    
    RAISE NOTICE 'Prices Copied Successfully.';

END $$;
