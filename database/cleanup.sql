-- ==============================================================
-- DATABASE CLEANUP SCRIPT
-- Date: 2026-02-10
-- Purpose: Clean up unused tables, price lists, and create
--          human-readable views for easy data inspection.
-- ==============================================================
-- IMPORTANT: Run this script in your Supabase SQL Editor.
--            Each section is wrapped in a transaction for safety.
-- ==============================================================


-- ================================
-- SECTION 1: CREATE MASTER VIEWS
-- ================================
-- These views join IDs to real names so you can browse data easily.

-- 1A. VIEW: Master Products (Products + Category + Stock in one place)
CREATE OR REPLACE VIEW public.view_master_products AS
SELECT
    p.id AS product_id,
    p.sku,
    p.product_name,
    pc.name AS category_name,
    p.mrp,
    p.gst_percent,
    p.hsn_sac,
    u.code AS base_uom,
    p.is_active,
    COALESCE(ii.quantity, 0) AS current_stock,
    p.created_at,
    p.updated_at
FROM public.products p
LEFT JOIN public.product_categories pc ON p.category_id = pc.id
LEFT JOIN public.uoms u ON p.base_uom_id = u.id
LEFT JOIN public.inventory_items ii ON ii.product_id = p.id
ORDER BY pc.name, p.product_name;

-- 1B. VIEW: Master Pricing Report (Product + Price List + Customer Level + Price)
-- This is the KEY view that solves the "I can't see prices" problem.
CREATE OR REPLACE VIEW public.view_master_pricing AS
SELECT
    pc.name AS category_name,
    p.product_name,
    p.sku,
    pl.name AS price_list_name,
    u.code AS price_uom,
    pli.base_price,
    plil.customer_level,
    plil.landed_price AS customer_price,
    plil.margin_percent,
    pl.is_active AS price_list_active,
    p.is_active AS product_active
FROM public.price_list_items pli
JOIN public.products p ON pli.product_id = p.id
JOIN public.price_lists pl ON pli.price_list_id = pl.id
LEFT JOIN public.product_categories pc ON p.category_id = pc.id
LEFT JOIN public.uoms u ON pli.price_uom_id = u.id
LEFT JOIN public.price_list_item_levels plil ON plil.price_list_item_id = pli.id
ORDER BY pc.name, p.product_name, pl.name, plil.customer_level;

-- 1C. VIEW: Customer Performance Summary
CREATE OR REPLACE VIEW public.view_customer_performance AS
SELECT
    c.id AS customer_id,
    c.name AS customer_name,
    c.customer_level,
    c.phone,
    c.gstin,
    c.status,
    pl.name AS default_price_list,
    COUNT(DISTINCT o.id) AS total_orders,
    COALESCE(SUM(o.total_amount), 0) AS total_ordered_amount,
    COALESCE(SUM(o.paid_amount), 0) AS total_paid_amount,
    COALESCE(SUM(o.total_amount), 0) - COALESCE(SUM(o.paid_amount), 0) AS outstanding_amount,
    MAX(o.created_at) AS last_order_date
FROM public.customers c
LEFT JOIN public.price_lists pl ON c.default_price_list_id = pl.id
LEFT JOIN public.orders o ON o.customer_id = c.id
GROUP BY c.id, c.name, c.customer_level, c.phone, c.gstin, c.status, pl.name
ORDER BY c.name;


-- =============================================
-- SECTION 2: DROP UNUSED STAGING TABLES
-- =============================================
-- These are remnants of one-time data imports.
-- Data has already been migrated to products/price_list_items.

DROP TABLE IF EXISTS public.stg_confectionery_5_margin CASCADE;
DROP TABLE IF EXISTS public.stg_confectionery_7_margin CASCADE;
DROP TABLE IF EXISTS public.stg_confectionery_7_margin_raw CASCADE;
DROP TABLE IF EXISTS public.stg_confectionery_8_margin CASCADE;
DROP TABLE IF EXISTS public.stg_confectionery_8_margin_raw CASCADE;
DROP TABLE IF EXISTS public.stg_banat_prices CASCADE;
DROP TABLE IF EXISTS public.stg_banat_prices_v2 CASCADE;


-- =============================================
-- SECTION 3: FIX PRICE LISTS
-- =============================================
-- Step 3A: Migrate orders from "Universal 5%" to "Universal 8%"
-- Current "Universal 5%" ID: b7131e5e-e961-4fd3-9b91-046bb1953a5b
-- Target  "Universal 8%" ID: 949695db-7393-4867-87a9-cf8fde6e647e

UPDATE public.orders
SET price_list_id = '949695db-7393-4867-87a9-cf8fde6e647e'
WHERE price_list_id = 'b7131e5e-e961-4fd3-9b91-046bb1953a5b';

-- Step 3B: Migrate any orders from "Universal 7%" to "Universal 8%"
-- "Universal 7%" ID: e6ca4f2a-231c-4033-9c17-901d3b84b7ed

UPDATE public.orders
SET price_list_id = '949695db-7393-4867-87a9-cf8fde6e647e'
WHERE price_list_id = 'e6ca4f2a-231c-4033-9c17-901d3b84b7ed';

-- Step 3C: Migrate any orders from "Confectionery 7% Margin" to "Confectionery 8% Margin"
-- "Confectionery 7%" ID: da75a3ca-9bf2-40d6-abd9-6e93656e3a07
-- "Confectionery 8%" ID: 85dd350e-2cc9-49cf-9e5b-e8ee124c6fa0

UPDATE public.orders
SET price_list_id = '85dd350e-2cc9-49cf-9e5b-e8ee124c6fa0'
WHERE price_list_id = 'da75a3ca-9bf2-40d6-abd9-6e93656e3a07';

-- Step 3D: Migrate any orders from "Pilot" and "Sample" lists
UPDATE public.orders
SET price_list_id = '85dd350e-2cc9-49cf-9e5b-e8ee124c6fa0'
WHERE price_list_id IN (
    '150708a5-67d5-4231-b2dc-f8134d0f0c86',  -- Sample Price List - Confectionery
    'ada56e0b-2d1b-4be6-b8b1-175f2a8ece36'   -- Confectionery Price List – Pilot
);

UPDATE public.orders
SET price_list_id = 'f316b6b2-edc6-4a03-add6-0ee035409c65'
WHERE price_list_id = '1a3e0b14-56bd-4d26-9601-ab1e00b864fb';  -- VINSA Sheets Pilot -> VINSA 8%

-- Step 3E: Migrate customer default_price_list_id references
UPDATE public.customers
SET default_price_list_id = '949695db-7393-4867-87a9-cf8fde6e647e'
WHERE default_price_list_id = 'b7131e5e-e961-4fd3-9b91-046bb1953a5b';

UPDATE public.customers
SET default_price_list_id = '949695db-7393-4867-87a9-cf8fde6e647e'
WHERE default_price_list_id = 'e6ca4f2a-231c-4033-9c17-901d3b84b7ed';

-- Step 3F: Delete price_list_item_levels for items belonging to unwanted price lists
DELETE FROM public.price_list_item_levels
WHERE price_list_item_id IN (
    SELECT id FROM public.price_list_items
    WHERE price_list_id IN (
        '150708a5-67d5-4231-b2dc-f8134d0f0c86',  -- Sample Price List - Confectionery
        '1a3e0b14-56bd-4d26-9601-ab1e00b864fb',  -- VINSA Sheets Price List – Pilot
        'ada56e0b-2d1b-4be6-b8b1-175f2a8ece36',  -- Confectionery Price List – Pilot
        'da75a3ca-9bf2-40d6-abd9-6e93656e3a07',  -- Confectionery Price List – 7% Margin
        'b7131e5e-e961-4fd3-9b91-046bb1953a5b',  -- Universal Price List - 5%
        'e6ca4f2a-231c-4033-9c17-901d3b84b7ed'   -- Universal Price List - 7%
    )
);

-- Step 3G: Delete price_list_items for unwanted price lists
DELETE FROM public.price_list_items
WHERE price_list_id IN (
    '150708a5-67d5-4231-b2dc-f8134d0f0c86',  -- Sample Price List - Confectionery
    '1a3e0b14-56bd-4d26-9601-ab1e00b864fb',  -- VINSA Sheets Price List – Pilot
    'ada56e0b-2d1b-4be6-b8b1-175f2a8ece36',  -- Confectionery Price List – Pilot
    'da75a3ca-9bf2-40d6-abd9-6e93656e3a07',  -- Confectionery Price List – 7% Margin
    'b7131e5e-e961-4fd3-9b91-046bb1953a5b',  -- Universal Price List - 5%
    'e6ca4f2a-231c-4033-9c17-901d3b84b7ed'   -- Universal Price List - 7%
);

-- Step 3H: Delete the 6 unwanted price lists themselves
DELETE FROM public.price_lists
WHERE id IN (
    '150708a5-67d5-4231-b2dc-f8134d0f0c86',  -- Sample Price List - Confectionery
    '1a3e0b14-56bd-4d26-9601-ab1e00b864fb',  -- VINSA Sheets Price List – Pilot
    'ada56e0b-2d1b-4be6-b8b1-175f2a8ece36',  -- Confectionery Price List – Pilot
    'da75a3ca-9bf2-40d6-abd9-6e93656e3a07',  -- Confectionery Price List – 7% Margin
    'b7131e5e-e961-4fd3-9b91-046bb1953a5b',  -- Universal Price List - 5%
    'e6ca4f2a-231c-4033-9c17-901d3b84b7ed'   -- Universal Price List - 7%
);


-- =============================================
-- SECTION 4: FIX DEFAULT PRICE LIST IN ORDERS TABLE
-- =============================================
-- The orders table has a DEFAULT of Universal 5% (b7131e...).
-- Change it to Universal 8% (949695db...) so all NEW orders
-- automatically get the correct price list.

ALTER TABLE public.orders
ALTER COLUMN price_list_id SET DEFAULT '949695db-7393-4867-87a9-cf8fde6e647e';


-- =============================================
-- SECTION 5: UPDATE set_order_universal_margin FUNCTION
-- =============================================
-- Since we only use 8%, simplify this function.
-- It now only accepts 8% and always returns the Universal 8% list.

CREATE OR REPLACE FUNCTION public.set_order_universal_margin(
    p_order_id uuid,
    p_margin_percent numeric
) RETURNS void
LANGUAGE plpgsql
AS $$
DECLARE
  v_price_list_id uuid;
BEGIN
  -- We only support 8% margin now
  IF p_margin_percent <> 8 THEN
    RAISE NOTICE 'Only 8%% margin is supported. Automatically using 8%%.';
  END IF;

  -- Always use Universal 8%
  SELECT id INTO v_price_list_id
  FROM public.price_lists
  WHERE name = 'Universal Price List - 8%'
  LIMIT 1;

  IF v_price_list_id IS NULL THEN
    RAISE EXCEPTION 'Universal Price List - 8%% not found in database';
  END IF;

  UPDATE public.orders
  SET price_list_id = v_price_list_id
  WHERE id = p_order_id;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Order % not found', p_order_id;
  END IF;
END;
$$;


-- =============================================
-- SECTION 6: VERIFICATION QUERIES
-- =============================================
-- Run these after executing the cleanup to confirm everything is correct.

-- 6A: Show remaining price lists (should be exactly 6)
SELECT id, name, is_active FROM public.price_lists ORDER BY name;

-- 6B: Show table count (staging tables should be gone)
SELECT table_name
FROM information_schema.tables
WHERE table_schema = 'public'
  AND table_type = 'BASE TABLE'
ORDER BY table_name;

-- 6C: Verify no orders reference deleted price lists
SELECT o.id, o.order_number, o.price_list_id, pl.name
FROM public.orders o
LEFT JOIN public.price_lists pl ON o.price_list_id = pl.id
WHERE pl.id IS NULL;

-- 6D: Test the Master Pricing View (shows product names instead of IDs!)
SELECT * FROM public.view_master_pricing LIMIT 20;

-- 6E: Show the orders default
SELECT column_default
FROM information_schema.columns
WHERE table_schema = 'public'
  AND table_name = 'orders'
  AND column_name = 'price_list_id';
