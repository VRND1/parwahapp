
-- Relax the constraint on products table since GST is now on Category
ALTER TABLE products 
ALTER COLUMN gst_percent DROP NOT NULL;

-- Alternatively, set a default if you prefer keeping it 'valid' but ignored
ALTER TABLE products 
ALTER COLUMN gst_percent SET DEFAULT 0;
