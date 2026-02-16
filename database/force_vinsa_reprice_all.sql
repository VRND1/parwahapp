-- =============================================================================
-- FORCE RE-CALCULATION OF ALL VINSA ITEMS (CORRECT MRP MISTAKES)
-- =============================================================================
-- This script will find ALL VINSA items in the latest order (or all orders)
-- and force them to re-evaluate their price using the Price List.
-- This fixes items that previously fell back to MRP.
-- =============================================================================

DO $$
DECLARE
    v_item RECORD;
BEGIN
    RAISE NOTICE 'Starting Price Recalculation for ALL VINSA items...';

    FOR v_item IN 
        SELECT oi.id, oi.quantity, u.code as uom_code, p.product_name, oi.unit_price
        FROM order_items oi
        JOIN inventory_items ii ON oi.inventory_item_id = ii.id
        JOIN products p ON ii.sku = p.sku 
        JOIN uoms u ON oi.order_uom_id = u.id
        WHERE (p.product_name LIKE '%VINSA%' OR p.sku LIKE '%VINSA%')
        -- Removed the "AND unit_price = 0" check so we fix MRP cases too
    LOOP
        RAISE NOTICE 'Repricing Item: % (Current: %, Qty: % %)', v_item.product_name, v_item.unit_price, v_item.quantity, v_item.uom_code;
        
        -- Call the reprice function
        PERFORM reprice_order_item_v1(v_item.id, v_item.uom_code, v_item.quantity);
        
    END LOOP;
    
    RAISE NOTICE 'Recalculation Complete.';
END $$;
