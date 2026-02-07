-- =============================================================================
-- STEP 2: ADD MISSING PRODUCTS TO PRICE LIST
-- =============================================================================

-- Insert missing products with correct prices from invoices
INSERT INTO price_list_items (id, price_list_id, product_id, price_uom_id, base_price, created_at)
SELECT 
  gen_random_uuid(),
  (SELECT id FROM price_lists WHERE name LIKE '%8%' LIMIT 1),
  p.id,
  (SELECT id FROM uoms WHERE UPPER(code) = 'CARTON' LIMIT 1),
  ii.carton_price,
  NOW()
FROM (
  SELECT DISTINCT ON (sku) sku, carton_price
  FROM invoice_items
  WHERE carton_price IS NOT NULL AND carton_price > 0
  ORDER BY sku, created_at DESC
) ii
JOIN products p ON p.sku = ii.sku
WHERE NOT EXISTS (
  SELECT 1 FROM price_list_items pli 
  WHERE pli.product_id = p.id 
    AND pli.price_list_id = (SELECT id FROM price_lists WHERE name LIKE '%8%' LIMIT 1)
);

-- Verify ALL prices now
SELECT 
  p.sku,
  p.product_name,
  pli.base_price as price
FROM price_list_items pli
JOIN products p ON pli.product_id = p.id
JOIN price_lists pl ON pli.price_list_id = pl.id
WHERE pl.name LIKE '%8%'
  AND pli.base_price IS NOT NULL AND pli.base_price > 0
ORDER BY p.product_name;
