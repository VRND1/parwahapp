-- =============================================================================
-- DIAGNOSTIC QUERIES FOR VINSA PRICING (CORRECTED)
-- =============================================================================

-- 1. Check Product Details and any existing UOM conversions
SELECT 
    p.product_name, 
    p.sku, 
    u1.code as from_uom, 
    u2.code as to_uom, 
    c.conversion_factor,
    c.multiplier
FROM products p
LEFT JOIN product_uom_conversions c ON p.id = c.product_id
LEFT JOIN uoms u1 ON c.from_uom_id = u1.id
LEFT JOIN uoms u2 ON c.to_uom_id = u2.id
WHERE p.product_name LIKE '%VINSA 808%' OR p.product_name LIKE '%VINSA 105%' 
   OR p.sku LIKE '%VINSA%808%' OR p.sku LIKE '%VINSA%105%';

-- 2. Check Price List Items (Base Prices)
SELECT 
    pl.name as price_list,
    p.product_name,
    u.code as uom_code,
    pli.base_price,
    pli.id as price_item_id
FROM price_list_items pli
JOIN products p ON pli.product_id = p.id
JOIN price_lists pl ON pli.price_list_id = pl.id
JOIN uoms u ON pli.price_uom_id = u.id
WHERE p.product_name LIKE '%VINSA 808%' OR p.product_name LIKE '%VINSA 105%' 
   OR p.sku LIKE '%VINSA%808%' OR p.sku LIKE '%VINSA%105%';

-- 3. Check Customer Level Prices (e.g. C&F Price)
SELECT 
    p.product_name,
    u.code as uom_code,
    lvl.customer_level,
    lvl.landed_price
FROM price_list_item_levels lvl
JOIN price_list_items pli ON lvl.price_list_item_id = pli.id
JOIN products p ON pli.product_id = p.id
JOIN uoms u ON pli.price_uom_id = u.id
WHERE p.product_name LIKE '%VINSA 808%' OR p.product_name LIKE '%VINSA 105%' 
   OR p.sku LIKE '%VINSA%808%' OR p.sku LIKE '%VINSA%105%'
ORDER BY p.product_name, lvl.customer_level;

-- 4. Check Customer Level from recent Order (Fixed Join)
SELECT o.id, c.customer_level, o.total_amount, o.updated_at 
FROM orders o
JOIN customers c ON o.customer_id = c.id
ORDER BY o.updated_at DESC LIMIT 1;
