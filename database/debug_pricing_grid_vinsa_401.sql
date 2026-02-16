-- =============================================================================
-- TRACE VINSA 401 PRICING (GRID)
-- =============================================================================

WITH LatestOrder AS (
    SELECT o.id, o.customer_id, o.price_list_id, c.customer_level
    FROM orders o
    LEFT JOIN customers c ON o.customer_id = c.id
    ORDER BY o.created_at DESC LIMIT 1
),
ProductInfo AS (
    SELECT id, product_name, sku, mrp FROM products 
    WHERE sku LIKE '%VINSA_401%' OR product_name LIKE '%VINSA 401%' LIMIT 1
),
UomInfo AS (
    SELECT 
        (SELECT id FROM uoms WHERE UPPER(code) = 'CARTON') as carton_id,
        (SELECT id FROM uoms WHERE UPPER(code) = 'PCS') as pcs_id
),
PriceListInfo AS (
    SELECT pl.id, pl.name 
    FROM price_lists pl
    JOIN LatestOrder lo ON pl.id = COALESCE(lo.price_list_id, (SELECT id FROM price_lists WHERE name LIKE '%Universal%8%' LIMIT 1))
    LIMIT 1
),
PriceItemSearch AS (
    SELECT pli.id, pli.base_price, pli.price_uom_id
    FROM price_list_items pli
    JOIN ProductInfo p ON pli.product_id = p.id
    JOIN PriceListInfo pl ON pli.price_list_id = pl.id
    WHERE pli.price_uom_id IN ((SELECT carton_id FROM UomInfo), (SELECT pcs_id FROM UomInfo))
    ORDER BY (CASE 
        WHEN pli.price_uom_id = (SELECT carton_id FROM UomInfo) THEN 1 
        WHEN pli.price_uom_id = (SELECT pcs_id FROM UomInfo) THEN 2 
        ELSE 3 
    END)
    LIMIT 1
),
LevelPriceSearch AS (
    SELECT lvl.landed_price 
    FROM price_list_item_levels lvl
    JOIN PriceItemSearch pli ON lvl.price_list_item_id = pli.id
    JOIN LatestOrder lo ON 1=1
    WHERE LOWER(lvl.customer_level) = LOWER(lo.customer_level)
    LIMIT 1
)
SELECT 
    lo.id as order_id,
    lo.customer_level as customer_lvl,
    pl.name as price_list_name,
    p.product_name as product,
    p.mrp,
    pli.id as found_pli_id,
    pli.base_price as pli_base_price,
    lvl.landed_price as found_level_price,
    -- Calculation simulation
    (COALESCE(lvl.landed_price, pli.base_price, 0) * 576) as calculated_total,
    -- Check if MRP fallback would happen (if logic was bad)
    (CASE WHEN p.mrp IS NOT NULL THEN p.mrp * 0.92 ELSE 0 END) as fallback_price
FROM LatestOrder lo
CROSS JOIN ProductInfo p
LEFT JOIN PriceListInfo pl ON 1=1
LEFT JOIN PriceItemSearch pli ON 1=1
LEFT JOIN LevelPriceSearch lvl ON 1=1;
