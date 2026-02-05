-- Update HSN/SAC codes for all products based on Indian GST classification
-- Reference: Indian GST HSN (Harmonized System of Nomenclature) Codes
-- Date: 2026-02-03

-- HSN Code Reference:
-- 96032100 - Toothbrushes, incl. dental-plate brushes (18% GST)
-- 17049010 - Jelly confectionery (18% GST)
-- 17049020 - Boiled sweets, whether or not filled (18% GST) 
-- 17049030 - Toffees, caramels and similar sweets (18% GST)
-- 17049090 - Other sugar confectionery (lollipops, etc.) (18% GST)
-- 18069020 - Sugar confectionery containing cocoa (eclairs, chocolate) (5% GST as of 2025)


-- ============================================
-- 1. ORAL CARE PRODUCTS (BANAT, TRIACTION, TOOBRIGHT - Toothbrushes)
-- HSN: 96032100
-- ============================================
UPDATE products 
SET hsn_sac = '96032100'
WHERE (
    LOWER(product_name) LIKE '%banat%' 
    OR LOWER(product_name) LIKE '%triaction%' 
    OR LOWER(product_name) LIKE '%toobright%'
    OR LOWER(product_name) LIKE '%toothbrush%'
    OR LOWER(product_name) LIKE '%brush%'
    OR LOWER(sku) LIKE '%banat%'
    OR LOWER(sku) LIKE '%oral%'
)
AND hsn_sac IS NULL;


-- ============================================
-- 2. JELLY CONFECTIONERY
-- HSN: 17049010
-- ============================================
UPDATE products 
SET hsn_sac = '17049010'
WHERE (
    LOWER(product_name) LIKE '%jelly%'
    OR LOWER(sku) LIKE '%jelly%'
)
AND LOWER(product_name) NOT LIKE '%lollipop%'  -- Exclude jelly lollipops
AND hsn_sac IS NULL;


-- ============================================
-- 3. CHOCOLATE/COCOA CONFECTIONERY (ECLAIRS, CHOCO products)
-- HSN: 18069020 (Sugar confectionery containing cocoa)
-- ============================================
UPDATE products 
SET hsn_sac = '18069020'
WHERE (
    LOWER(product_name) LIKE '%eclair%'
    OR LOWER(product_name) LIKE '%choco%'
    OR LOWER(product_name) LIKE '%chocolate%'
    OR LOWER(product_name) LIKE '%coco bite%'
    OR LOWER(sku) LIKE '%eclair%'
    OR LOWER(sku) LIKE '%choco%'
)
AND hsn_sac IS NULL;


-- ============================================
-- 4. LOLLIPOPS
-- HSN: 17049090 (Other sugar confectionery)
-- ============================================
UPDATE products 
SET hsn_sac = '17049090'
WHERE (
    LOWER(product_name) LIKE '%lollipop%'
    OR LOWER(product_name) LIKE '%lolli%'
    OR LOWER(sku) LIKE '%lollipop%'
    OR LOWER(sku) LIKE '%lolli%'
)
AND hsn_sac IS NULL;


-- ============================================
-- 5. TOFFEES, CARAMELS & SIMILAR SWEETS
-- HSN: 17049030
-- ============================================
UPDATE products 
SET hsn_sac = '17049030'
WHERE (
    LOWER(product_name) LIKE '%toffee%'
    OR LOWER(product_name) LIKE '%caramel%'
    OR LOWER(product_name) LIKE '%coffee time%'
    OR LOWER(product_name) LIKE '%mint ball%'
    OR LOWER(product_name) LIKE '%fruit ball%'
    OR LOWER(product_name) LIKE '%milk%'
    OR LOWER(sku) LIKE '%toffee%'
)
AND LOWER(product_name) NOT LIKE '%eclair%'  -- Exclude milk eclairs
AND hsn_sac IS NULL;


-- ============================================
-- 6. CANDIES & BOILED SWEETS (Imli, Hearties, Juicy, Enrich, etc.)
-- HSN: 17049020 (Boiled sweets, whether or not filled)
-- ============================================
UPDATE products 
SET hsn_sac = '17049020'
WHERE (
    LOWER(product_name) LIKE '%candy%'
    OR LOWER(product_name) LIKE '%candies%'
    OR LOWER(product_name) LIKE '%imli%'
    OR LOWER(product_name) LIKE '%hearties%'
    OR LOWER(product_name) LIKE '%juicy%'
    OR LOWER(product_name) LIKE '%strawberry%'
    OR LOWER(product_name) LIKE '%orange%'
    OR LOWER(product_name) LIKE '%mango%'
    OR LOWER(product_name) LIKE '%sweet%'
    OR LOWER(product_name) LIKE '%enrich%'
    OR LOWER(sku) LIKE '%candy%'
    OR LOWER(sku) LIKE '%conf-%'
)
AND hsn_sac IS NULL;


-- ============================================
-- 7. REMAINING CONFECTIONERY PRODUCTS (Catch-all for VINSA/Confectionery)
-- HSN: 17049090 (Other sugar confectionery)
-- ============================================

-- First, update products in Confectionery category that don't have HSN yet
UPDATE products p
SET hsn_sac = '17049090'
FROM product_categories pc
WHERE p.category_id = pc.id
  AND LOWER(pc.name) LIKE '%confection%'
  AND p.hsn_sac IS NULL;

-- VINSA products (if not already categorized)
UPDATE products 
SET hsn_sac = '17049090'
WHERE (
    LOWER(product_name) LIKE '%vinsa%'
    OR LOWER(sku) LIKE '%vinsa%'
)
AND hsn_sac IS NULL;


-- ============================================
-- VERIFICATION: Show products with updated HSN codes
-- ============================================
-- Uncomment to run as verification:
-- SELECT sku, product_name, hsn_sac FROM products WHERE hsn_sac IS NOT NULL ORDER BY hsn_sac, product_name;

-- Show products still without HSN codes (for manual review):
-- SELECT sku, product_name, hsn_sac FROM products WHERE hsn_sac IS NULL ORDER BY product_name;
