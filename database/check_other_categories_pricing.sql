-- =============================================================================
-- DIAGNOSE SUCCESSFUL PRICING (CORRECTED)
-- =============================================================================

SELECT 
    oi.id as order_item_id,
    p.product_name,
    p.sku,
    oi.unit_price as calculated_price,
    pl.name as price_list_used,
    c.customer_level,
    CASE WHEN pli.id IS NOT NULL THEN 'YES' ELSE 'NO' END as exists_in_list,
    pli.base_price,
    lvl.landed_price as level_price,
    u.code as price_uom
FROM order_items oi
JOIN orders o ON oi.order_id = o.id
JOIN customers c ON o.customer_id = c.id
JOIN inventory_items ii ON oi.inventory_item_id = ii.id
JOIN products p ON ii.sku = p.sku
LEFT JOIN price_lists pl ON o.price_list_id = pl.id
LEFT JOIN price_list_items pli ON pli.price_list_id = o.price_list_id AND pli.product_id = p.id
LEFT JOIN uoms u ON pli.price_uom_id = u.id
LEFT JOIN price_list_item_levels lvl ON lvl.price_list_item_id = pli.id AND LOWER(lvl.customer_level) = LOWER(c.customer_level)
WHERE p.product_name NOT LIKE '%VINSA%' 
  AND oi.unit_price > 0
ORDER BY oi.created_at DESC
LIMIT 5;
