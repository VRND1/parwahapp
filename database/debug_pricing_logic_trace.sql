-- =============================================================================
-- DEBUG PRICING LOGIC TRACE (Use this version)
-- =============================================================================
-- 1. Get Latest Order & Customer Level
DO $$
DECLARE
    v_order_id UUID;
    v_customer_level TEXT;
    v_price_list_id UUID;
    v_order_uom_code TEXT := 'CARTON';
    v_product_sku TEXT := 'VINSA_105'; 
    
    v_product_id UUID;
    v_uom_id UUID;
    v_base_uom_id UUID;
    v_pli_id UUID;
    v_price_uom_id UUID;
    v_unit_price NUMERIC;
    v_pack_size INTEGER;
    v_pl_name TEXT;
    v_item_base_price NUMERIC;
BEGIN
    RAISE NOTICE '--- START DEBUG TRACE ---';
    
    -- 1. Get Latest Order (Fixed Join)
    SELECT o.id, c.customer_level, o.price_list_id 
    INTO v_order_id, v_customer_level, v_price_list_id
    FROM orders o
    LEFT JOIN customers c ON o.customer_id = c.id
    ORDER BY o.created_at DESC LIMIT 1;

    RAISE NOTICE 'Order: %, Level: %, Price List ID: %', 
        v_order_id, v_customer_level, v_price_list_id;

    -- 2. Validate Product
    SELECT id INTO v_product_id FROM products WHERE sku = v_product_sku;
    IF v_product_id IS NULL THEN
        SELECT id INTO v_product_id FROM products WHERE product_name LIKE '%VINSA 105%' LIMIT 1;
    END IF;
    RAISE NOTICE 'Product ID: %', v_product_id;

    -- 3. Get UOMs
    SELECT id INTO v_uom_id FROM uoms WHERE UPPER(code) = UPPER(v_order_uom_code);
    SELECT id INTO v_base_uom_id FROM uoms WHERE UPPER(code) = 'PCS';
    RAISE NOTICE 'Order UOM: %, Base UOM: %', v_uom_id, v_base_uom_id;

    -- 4. Check Conversion
    SELECT COALESCE(conversion_factor, multiplier, 1)::INTEGER INTO v_pack_size
    FROM product_uom_conversions 
    WHERE product_id = v_product_id AND from_uom_id = v_uom_id AND to_uom_id = v_base_uom_id;
    RAISE NOTICE 'Pack Size (Carton->Pcs): %', v_pack_size;

    -- 5. Determine Price List
    IF v_price_list_id IS NULL THEN
       SELECT id INTO v_price_list_id FROM price_lists WHERE name LIKE '%8%' LIMIT 1;
       RAISE NOTICE 'Fallback Price List ID: %', v_price_list_id;
    END IF;
    
    SELECT name INTO v_pl_name FROM price_lists WHERE id = v_price_list_id;
    RAISE NOTICE 'Price List Name: %', v_pl_name;

    -- 6. Find Price List Item
    -- A. Try Order UOM (Carton)
    SELECT id, base_price, price_uom_id INTO v_pli_id, v_item_base_price, v_price_uom_id 
    FROM price_list_items 
    WHERE price_list_id = v_price_list_id AND product_id = v_product_id AND price_uom_id = v_uom_id;
    
    IF v_pli_id IS NOT NULL THEN
        RAISE NOTICE 'Found Price Item for CARTON! ID: %, Base: %', v_pli_id, v_item_base_price;
    ELSE
        RAISE NOTICE 'No Price Item for CARTON.';
        
        -- B. Try Base UOM (PCS)
        SELECT id, base_price, price_uom_id INTO v_pli_id, v_item_base_price, v_price_uom_id 
        FROM price_list_items 
        WHERE price_list_id = v_price_list_id AND product_id = v_product_id AND price_uom_id = v_base_uom_id;
        
        IF v_pli_id IS NOT NULL THEN
            RAISE NOTICE 'Found Price Item for PCS! ID: %, Base: %', v_pli_id, v_item_base_price;
        ELSE
            RAISE NOTICE 'No Price Item for PCS either! Checking broadly...';
             -- Check ANY
            SELECT id, base_price, price_uom_id INTO v_pli_id, v_item_base_price, v_price_uom_id
            FROM price_list_items WHERE price_list_id = v_price_list_id AND product_id = v_product_id LIMIT 1;
            RAISE NOTICE 'Found Broad Match: %', v_pli_id;
        END IF;
    END IF;

    -- 7. Get Customer Level Price
    IF v_pli_id IS NOT NULL AND v_customer_level IS NOT NULL THEN
        SELECT landed_price INTO v_unit_price 
        FROM price_list_item_levels 
        WHERE price_list_item_id = v_pli_id AND LOWER(customer_level) = LOWER(v_customer_level);
        
        RAISE NOTICE 'Found Level Price (%): %', v_customer_level, v_unit_price;
    END IF;

    IF v_unit_price IS NULL THEN v_unit_price := v_item_base_price; END IF;
    
    RAISE NOTICE 'Final Unit Price (before scaling logic): %', v_unit_price;
    RAISE NOTICE 'Calculated Total (Price * 288): %', (COALESCE(v_unit_price,0) * 288);

END $$;
