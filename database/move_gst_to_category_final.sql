
BEGIN;

-- 1. Add GST column to product_categories
ALTER TABLE product_categories 
ADD COLUMN IF NOT EXISTS gst_percent NUMERIC(5,2) DEFAULT 18.00;

-- 2. Update default category value to clear any existing nulls
UPDATE product_categories SET gst_percent = 18.00 WHERE gst_percent IS NULL;

-- 3. Update the Function to use Category GST
-- This function is used by invoice generation logic
CREATE OR REPLACE FUNCTION get_gst_rate_for_category(p_category_name TEXT) 
RETURNS NUMERIC AS $$
DECLARE
    v_rate NUMERIC;
BEGIN
    SELECT gst_percent INTO v_rate 
    FROM product_categories 
    WHERE name = p_category_name 
    LIMIT 1;
    
    RETURN COALESCE(v_rate, 18.00); 
END;
$$ LANGUAGE plpgsql;

-- 4. Grant access if needed
GRANT EXECUTE ON FUNCTION get_gst_rate_for_category(TEXT) TO authenticated;
GRANT EXECUTE ON FUNCTION get_gst_rate_for_category(TEXT) TO service_role;

COMMIT;
