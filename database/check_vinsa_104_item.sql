-- =============================================================================
-- CHECK LATEST VINSA 104 ITEM (CORRECTED)
-- =============================================================================

SELECT 
    oi.id, 
    p.product_name, 
    oi.quantity, 
    u.code as uom, 
    oi.unit_price, 
    oi.created_at
FROM order_items oi
JOIN inventory_items ii ON oi.inventory_item_id = ii.id
JOIN products p ON ii.sku = p.sku
JOIN uoms u ON oi.order_uom_id = u.id
WHERE p.sku LIKE '%VINSA_104%'
ORDER BY oi.created_at DESC
LIMIT 1;
