CREATE TABLE IF NOT EXISTS product_subcategories (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    category_id UUID REFERENCES product_categories(id) ON DELETE CASCADE,
    name TEXT NOT NULL,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    UNIQUE(category_id, name)
);

ALTER TABLE product_subcategories ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Enable read access for all users" ON product_subcategories FOR SELECT USING (true);
CREATE POLICY "Enable write access for authenticated users" ON product_subcategories FOR ALL USING (auth.role() = 'authenticated' OR auth.role() = 'service_role');

-- Add subcategory_id to products so that products can belong to a subcategory
ALTER TABLE products ADD COLUMN IF NOT EXISTS subcategory_id UUID REFERENCES product_subcategories(id) ON DELETE SET NULL;
