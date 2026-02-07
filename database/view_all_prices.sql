-- =============================================================================
-- QUERY 1: MASTER PRICING SHEET (Pivoted by Customer Level)
-- See all products with their prices for CF, SS, DBR, and Retailer
-- =============================================================================

SELECT 
    pc.name AS "Category",
    p.product_name AS "Product Name",
    u.code AS "Pricing UOM",
    
    -- Level Prices (using MAX case to pivot rows to columns)
    MAX(CASE WHEN lower(plil.customer_level) = 'cf' THEN plil.landed_price END) AS "Price (CF)",
    MAX(CASE WHEN lower(plil.customer_level) = 'ss' THEN plil.landed_price END) AS "Price (SS)",
    MAX(CASE WHEN lower(plil.customer_level) = 'dbr' THEN plil.landed_price END) AS "Price (DBR)",
    MAX(CASE WHEN lower(plil.customer_level) = 'retailer' THEN plil.landed_price END) AS "Price (Retailer)",
    
    -- Fallback/Base Price
    pli.base_price AS "Base Price (Fallback)"

FROM products p
LEFT JOIN product_categories pc ON p.category_id = pc.id
LEFT JOIN price_list_items pli ON pli.product_id = p.id
LEFT JOIN price_list_item_levels plil ON plil.price_list_item_id = pli.id
LEFT JOIN uoms u ON pli.price_uom_id = u.id

-- Use this WHERE clause if you want to filter by a specific Price List (e.g. 8%)
-- WHERE pli.price_list_id = (SELECT id FROM price_lists WHERE name LIKE '%8%' LIMIT 1)

GROUP BY pc.name, p.product_name, u.code, pli.base_price
ORDER BY pc.name, p.product_name;


-- =============================================================================
-- QUERY 2: PRICING WITH UOM DETAILS
-- See how packs are defined (Carton size) vs Price
-- =============================================================================

SELECT 
    pc.name AS "Category",
    p.product_name AS "Product Name",
    u_price.code AS "Priced Per",
    
    -- Show the CF Price as a reference
    (SELECT landed_price FROM price_list_item_levels levels 
     WHERE levels.price_list_item_id = pli.id AND lower(levels.customer_level) = 'cf' LIMIT 1) AS "Price (CF)",

    -- UOM Conversion Info (Pack Size)
    COALESCE(puc.conversion_factor, puc.multiplier) AS "Items per Carton",
    u_to.code AS "Item Unit"

FROM products p
LEFT JOIN product_categories pc ON p.category_id = pc.id
JOIN price_list_items pli ON pli.product_id = p.id
LEFT JOIN uoms u_price ON pli.price_uom_id = u_price.id
-- Join Conversions to see what '1 Carton' actually contains
LEFT JOIN product_uom_conversions puc ON puc.product_id = p.id 
LEFT JOIN uoms u_to ON puc.to_uom_id = u_to.id
ORDER BY pc.name, p.product_name;
