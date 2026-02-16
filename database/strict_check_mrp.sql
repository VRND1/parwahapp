-- =============================================================================
-- STRICT CHECK MRP & CONVERSIONS
-- =============================================================================
SELECT sku, mrp FROM products WHERE sku = 'VINSA_104';

SELECT * FROM product_uom_conversions 
WHERE product_id = (SELECT id FROM products WHERE sku = 'VINSA_104');
