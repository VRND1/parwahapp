-- =============================================================================
-- FORCE RE-CALCULATION OF ZERO-PRICED VINSA ITEMS
-- =============================================================================

DO $$
DECLARE
    v_item RECORD;
    v_new_price JSON;
BEGIN
    RAISE NOTICE 'Starting Price Recalculation for VINSA items with 0 price...';

    FOR v_item IN 
        SELECT oi.id, oi.quantity, u.code as uom_code, p.product_name
        FROM order_items oi
        JOIN inventory_items ii ON oi.inventory_item_id = ii.id
        JOIN products p ON ii.sku = p.sku -- or via product_name
        JOIN uoms u ON oi.order_uom_id = u.id
        WHERE (p.product_name LIKE '%VINSA%' OR p.sku LIKE '%VINSA%')
          AND (oi.unit_price IS NULL OR oi.unit_price = 0)
    LOOP
        RAISE NOTICE 'Repricing Item: % (Qty: % %)', v_item.product_name, v_item.quantity, v_item.uom_code;
        
        -- Call the reprice function
        -- This will trigger the logic to find the price and update the table
        PERFORM reprice_order_item_v1(v_item.id, v_item.uom_code, v_item.quantity);
        
    END LOOP;
    
    RAISE NOTICE 'Recalculation Complete.';
END $$;
