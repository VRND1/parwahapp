-- =============================================================================
-- DEFINITIVE COPY: VINSA PRICES -> UNIVERSAL PRICE LIST
-- =============================================================================
-- 1. Identifies the Source List (VINSA) and Target List (Universal).
-- 2. Copies all VINSA product prices (PCS UOM preferred) to Target.
-- 3. Ensures all Customer Level prices (C&F, Retailer, etc.) are copied.
-- =============================================================================

DO $$
DECLARE
    v_source_pl_id UUID;
    v_target_pl_id UUID;
    v_source_item RECORD;
    v_new_pli_id UUID;
    v_level RECORD;
    v_updated_count INTEGER := 0;
BEGIN
    -- 1. Identify Price Lists
    -- Source: The one with "VINSA" and "8%" in the name
    SELECT id INTO v_source_pl_id FROM price_lists WHERE name LIKE '%VINSA%8%' LIMIT 1;
    
    -- Target: The one with "Universal" and "8%"
    SELECT id INTO v_target_pl_id FROM price_lists WHERE name LIKE '%Universal%8%' LIMIT 1;

    IF v_source_pl_id IS NULL THEN RAISE EXCEPTION 'Source Price List (VINSA) not found'; END IF;
    IF v_target_pl_id IS NULL THEN RAISE EXCEPTION 'Target Price List (Universal) not found'; END IF;

    RAISE NOTICE 'Copying Prices from [%] to [%]...', v_source_pl_id, v_target_pl_id;

    -- 2. Loop through Source Items (VINSA products only, prioritize PCS)
    FOR v_source_item IN 
        SELECT DISTINCT ON (pli.product_id) 
            pli.* 
        FROM price_list_items pli
        JOIN products p ON pli.product_id = p.id
        JOIN uoms u ON pli.price_uom_id = u.id
        WHERE pli.price_list_id = v_source_pl_id
          AND (p.product_name LIKE '%VINSA%' OR p.sku LIKE '%VINSA%')
        ORDER BY pli.product_id, (CASE WHEN u.code = 'PCS' THEN 1 ELSE 2 END) -- Prefer PCS
    LOOP
        -- Check if Item Exists in Target
        SELECT id INTO v_new_pli_id FROM price_list_items
        WHERE price_list_id = v_target_pl_id 
          AND product_id = v_source_item.product_id;

        IF v_new_pli_id IS NULL THEN
            -- Insert new item
            v_new_pli_id := gen_random_uuid();
            INSERT INTO price_list_items (id, price_list_id, product_id, price_uom_id, base_price, created_at)
            VALUES (v_new_pli_id, v_target_pl_id, v_source_item.product_id, v_source_item.price_uom_id, COALESCE(v_source_item.base_price, 0), NOW());
        ELSE
            -- Update existing item to match source (Source of Truth)
            UPDATE price_list_items 
            SET price_uom_id = v_source_item.price_uom_id,
                base_price = COALESCE(v_source_item.base_price, 0)
            WHERE id = v_new_pli_id;
        END IF;

        -- 3. Copy Levels (Delete old, Insert new from source)
        DELETE FROM price_list_item_levels WHERE price_list_item_id = v_new_pli_id;
        
        FOR v_level IN 
            SELECT * FROM price_list_item_levels WHERE price_list_item_id = v_source_item.id
        LOOP
            INSERT INTO price_list_item_levels (id, price_list_item_id, customer_level, landed_price, created_at)
            VALUES (gen_random_uuid(), v_new_pli_id, v_level.customer_level, v_level.landed_price, NOW());
        END LOOP;
        
        v_updated_count := v_updated_count + 1;
    END LOOP;
    
    RAISE NOTICE 'Successfully copied prices for % VINSA products.', v_updated_count;

END $$;
