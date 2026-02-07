-- =============================================================================
-- STEP 1: RESTORE PRICES - Simple and accurate
-- =============================================================================
-- Copy this entire script and run in Supabase SQL Editor

-- First, just UPDATE existing entries (no INSERT to avoid null constraint)
UPDATE price_list_items pli
SET base_price = ii.carton_price
FROM (
  SELECT DISTINCT ON (sku) sku, carton_price
  FROM invoice_items
  WHERE carton_price IS NOT NULL AND carton_price > 0
  ORDER BY sku, created_at DESC
) ii
JOIN products p ON p.sku = ii.sku
WHERE pli.product_id = p.id
  AND pli.price_list_id = (SELECT id FROM price_lists WHERE name LIKE '%8%' LIMIT 1);

-- Check what was updated
SELECT 
  p.sku,
  p.product_name,
  pli.base_price as restored_price
FROM price_list_items pli
JOIN products p ON pli.product_id = p.id
JOIN price_lists pl ON pli.price_list_id = pl.id
WHERE pl.name LIKE '%8%'
  AND pli.base_price IS NOT NULL
ORDER BY p.product_name;
