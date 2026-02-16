-- =============================================================================
-- DIAGNOSE VINSA 104/401 PRICING
-- =============================================================================

SELECT 
    p.sku, 
    p.product_name, 
    p.mrp, 
    uc.multiplier, 
    uc.conversion_factor,
    u_from.code as from_uom,
    u_to.code as to_uom
FROM products p
LEFT JOIN product_uom_conversions uc ON p.id = uc.product_id
LEFT JOIN uoms u_from ON uc.from_uom_id = u_from.id
LEFT JOIN uoms u_to ON uc.to_uom_id = u_to.id
WHERE p.sku LIKE '%VINSA_104%' OR p.sku LIKE '%VINSA_401%';

SELECT 
    p.sku,
    pl.name as price_list,
    pli.base_price,
    u.code as price_uom,
    plil.customer_level,
    plil.landed_price
FROM price_list_items pli
JOIN products p ON pli.product_id = p.id
JOIN price_lists pl ON pli.price_list_id = pl.id
JOIN uoms u ON pli.price_uom_id = u.id
LEFT JOIN price_list_item_levels plil ON pli.id = plil.price_list_item_id
WHERE p.sku LIKE '%VINSA_104%' OR p.sku LIKE '%VINSA_401%'
ORDER BY p.sku, pl.name, u.code;
