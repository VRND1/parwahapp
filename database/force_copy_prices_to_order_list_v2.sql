-- =============================================================================
-- FORCE COPY VINSA PRICES (HANDLE UNIQUE CONSTRAINT)
-- =============================================================================
-- Since (price_list_id, product_id) is unique, we must UPDATE if exists.
-- We prioritize copying the 'PCS' price item from source.
-- =============================================================================

DO $$
DECLARE
    v_order_pl_id UUID;
    v_new_pli_id UUID;
    v_level RECORD;
    v_source_item RECORD;
BEGIN
    -- 1. Get Target Price List
    SELECT price_list_id INTO v_order_pl_id FROM orders ORDER BY created_at DESC LIMIT 1;
    IF v_order_pl_id IS NULL THEN 
        SELECT id INTO v_order_pl_id FROM price_lists WHERE name LIKE '%Universal%8%' LIMIT 1;
    END IF;

    RAISE NOTICE 'Target Price List ID: %', v_order_pl_id;

    -- 2. Find Source Items (Prioritize PCS UOM if duplicates exist)
    -- We use DISTINCT ON product_id to ensure we only pick ONE source item per product
    FOR v_source_item IN 
        SELECT DISTINCT ON (pli.product_id) 
            pli.* 
        FROM price_list_items pli
        JOIN products p ON pli.product_id = p.id
        JOIN uoms u ON pli.price_uom_id = u.id
        WHERE (p.sku LIKE '%VINSA%' OR p.product_name LIKE '%VINSA%')
        ORDER BY pli.product_id, (CASE WHEN u.code = 'PCS' THEN 1 ELSE 2 END)
    LOOP
        -- Check if Item Exists for this Product in Target List (Ignore UOM)
        SELECT id INTO v_new_pli_id FROM price_list_items
        WHERE price_list_id = v_order_pl_id 
          AND product_id = v_source_item.product_id;

        IF v_new_pli_id IS NULL THEN
            -- Insert
            v_new_pli_id := gen_random_uuid();
            INSERT INTO price_list_items (id, price_list_id, product_id, price_uom_id, base_price, created_at)
            VALUES (v_new_pli_id, v_order_pl_id, v_source_item.product_id, v_source_item.price_uom_id, COALESCE(v_source_item.base_price, 0), NOW());
            RAISE NOTICE 'Created Item for Product %', v_source_item.product_id;
        ELSE
            -- Update existing to match source (Crucial: update UOM too!)
            UPDATE price_list_items 
            SET price_uom_id = v_source_item.price_uom_id,
                base_price = COALESCE(v_source_item.base_price, 0)
            WHERE id = v_new_pli_id;
            RAISE NOTICE 'Updated Item % (to match source UOM/Price)', v_new_pli_id;
        END IF;

        -- Copy Levels
        DELETE FROM price_list_item_levels WHERE price_list_item_id = v_new_pli_id;
        
        FOR v_level IN 
            SELECT * FROM price_list_item_levels WHERE price_list_item_id = v_source_item.id
        LOOP
            INSERT INTO price_list_item_levels (id, price_list_item_id, customer_level, landed_price, created_at)
            VALUES (gen_random_uuid(), v_new_pli_id, v_level.customer_level, v_level.landed_price, NOW());
            RAISE NOTICE '  Copied Level: % Price: %', v_level.customer_level, v_level.landed_price;
        END LOOP;
        
    END LOOP;
    
    RAISE NOTICE 'Done.';
END $$;
