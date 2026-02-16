-- =============================================================================
-- FORCE COPY VINSA PRICES (ALLOW NULL BASE PRICE)
-- =============================================================================

DO $$
DECLARE
    v_order_pl_id UUID;
    v_new_pli_id UUID;
    v_level RECORD;
    v_source_item RECORD;
BEGIN
    -- 1. Get the Price List used by the LATEST order
    SELECT price_list_id INTO v_order_pl_id FROM orders ORDER BY created_at DESC LIMIT 1;
    
    IF v_order_pl_id IS NULL THEN 
        SELECT id INTO v_order_pl_id FROM price_lists WHERE name LIKE '%Universal%8%' LIMIT 1;
    END IF;

    RAISE NOTICE 'Target Price List ID: %', v_order_pl_id;

    -- 2. Find ANY source prices for VINSA products (even if base_price is null)
    -- We filter only by product name match
    FOR v_source_item IN 
        SELECT DISTINCT ON (pli.product_id, pli.price_uom_id) 
            pli.* 
        FROM price_list_items pli
        JOIN products p ON pli.product_id = p.id
        WHERE (p.sku LIKE '%VINSA%' OR p.product_name LIKE '%VINSA%')
    LOOP
        -- Check if this product/uom exists in Target List
        SELECT id INTO v_new_pli_id FROM price_list_items
        WHERE price_list_id = v_order_pl_id 
          AND product_id = v_source_item.product_id 
          AND price_uom_id = v_source_item.price_uom_id;

        IF v_new_pli_id IS NULL THEN
            v_new_pli_id := gen_random_uuid();
            -- Insert even if base_price is null (it's fine)
            INSERT INTO price_list_items (id, price_list_id, product_id, price_uom_id, base_price, created_at)
            VALUES (v_new_pli_id, v_order_pl_id, v_source_item.product_id, v_source_item.price_uom_id, COALESCE(v_source_item.base_price, 0), NOW());
            RAISE NOTICE 'Created Item for Product %', v_source_item.product_id;
        ELSE
             -- update base price if source has one
            IF v_source_item.base_price IS NOT NULL THEN
                UPDATE price_list_items SET base_price = v_source_item.base_price WHERE id = v_new_pli_id;
            END IF;
            RAISE NOTICE 'Item Exists: %', v_new_pli_id;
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
