-- =============================================================================
-- CHECK THE ACTUAL PRICING TABLES
-- =============================================================================

-- 1. Check price_list_item_levels structure
SELECT column_name, data_type 
FROM information_schema.columns 
WHERE table_name = 'price_list_item_levels'
ORDER BY ordinal_position;

-- 2. Sample data from price_list_item_levels
SELECT 
  pli.id as price_list_item_id,
  p.product_name,
  pl.name as price_list,
  plil.customer_level,
  plil.landed_price
FROM price_list_item_levels plil
JOIN price_list_items pli ON plil.price_list_item_id = pli.id
JOIN products p ON pli.product_id = p.id
JOIN price_lists pl ON pli.price_list_id = pl.id
WHERE plil.landed_price IS NOT NULL
ORDER BY p.product_name
LIMIT 20;
