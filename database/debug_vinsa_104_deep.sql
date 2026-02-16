-- =============================================================================
-- DEEP DIVE: VINSA 104 PRICING SOURCE
-- =============================================================================

SELECT 
    p.product_name,
    p.sku,
    p.mrp,
    pl.name as price_list,
    pli.price_uom_id,
    u.code as uom_code,
    pli.base_price,
    plil.customer_level,
    plil.landed_price
FROM price_list_items pli
JOIN products p ON pli.product_id = p.id
JOIN price_lists pl ON pli.price_list_id = pl.id
JOIN uoms u ON pli.price_uom_id = u.id
LEFT JOIN price_list_item_levels plil ON pli.id = plil.price_list_item_id
WHERE p.sku LIKE '%VINSA_104%'
ORDER BY pl.name, u.code;
