-- =============================================================================
-- STEP 1: First, check the actual table structure
-- Run this SELECT query first to see the column names
-- =============================================================================
SELECT column_name, data_type 
FROM information_schema.columns 
WHERE table_name = 'product_uom_conversions'
ORDER BY ordinal_position;

-- =============================================================================
-- STEP 2: If the table doesn't exist or has wrong structure, create/alter it
-- Run this to ensure the table exists with correct columns
-- =============================================================================
CREATE TABLE IF NOT EXISTS product_uom_conversions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  product_id UUID NOT NULL REFERENCES products(id) ON DELETE CASCADE,
  from_uom_id UUID NOT NULL REFERENCES uoms(id),
  to_uom_id UUID NOT NULL REFERENCES uoms(id),
  conversion_factor NUMERIC(12,4) NOT NULL DEFAULT 1,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(product_id, from_uom_id, to_uom_id)
);

-- Add conversion_factor column if it doesn't exist
DO $$ 
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_name = 'product_uom_conversions' AND column_name = 'conversion_factor'
  ) THEN
    ALTER TABLE product_uom_conversions ADD COLUMN conversion_factor NUMERIC(12,4) NOT NULL DEFAULT 1;
  END IF;
END $$;

-- Grant access
GRANT ALL ON product_uom_conversions TO authenticated;

-- =============================================================================
-- STEP 3: Now check the columns again to confirm
-- =============================================================================
SELECT column_name, data_type 
FROM information_schema.columns 
WHERE table_name = 'product_uom_conversions'
ORDER BY ordinal_position;
