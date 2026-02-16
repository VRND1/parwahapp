-- =============================================================================
-- CHECK PRICES FOR VINSA PRODUCTS (ALL LEVELS)
-- =============================================================================

SELECT 
    p.product_name,
    p.sku,
    pl.name as price_list,
    u.code as uom,
    pli.base_price as base_price_per_uom,
    lvl.customer_level,
    lvl.landed_price as price_for_level
FROM products p
JOIN price_list_items pli ON p.id = pli.product_id
JOIN price_lists pl ON pli.price_list_id = pl.id
JOIN uoms u ON pli.price_uom_id = u.id
LEFT JOIN price_list_item_levels lvl ON pli.id = lvl.price_list_item_id
WHERE 
    (p.product_name LIKE '%VINSA 808%' OR p.product_name LIKE '%VINSA 105%' 
     OR p.sku LIKE '%VINSA%808%' OR p.sku LIKE '%VINSA%105%')
ORDER BY p.product_name, u.code, lvl.customer_level;
