
BEGIN;

-- 1. Add GST column to product_categories
ALTER TABLE product_categories 
ADD COLUMN IF NOT EXISTS gst_percent NUMERIC(5,2) DEFAULT 18.00;

-- 2. Populate existing data (optional but helpful)
-- If categories like 'Confectionery' exist, set them to 12% or 18% as a base
UPDATE product_categories SET gst_percent = 18.00 WHERE gst_percent IS NULL;

-- 3. Update the Function to use Category GST
CREATE OR REPLACE FUNCTION get_gst_rate_for_category(p_category_name TEXT) 
RETURNS NUMERIC AS $$
DECLARE
    v_rate NUMERIC;
BEGIN
    SELECT gst_percent INTO v_rate 
    FROM product_categories 
    WHERE name = p_category_name 
    LIMIT 1;
    
    RETURN COALESCE(v_rate, 18.00); -- Default to 18 if not found
END;
$$ LANGUAGE plpgsql;

COMMIT;
