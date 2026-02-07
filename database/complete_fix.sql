-- =============================================================================
-- COMPLETE RESTORE: Restore prices from invoices and fix functions
-- =============================================================================
-- 
-- This script:
-- 1. Restores prices from existing invoices to price_list_items
-- 2. Fixes the order item RPC functions
--
-- RUN THIS IN SUPABASE SQL EDITOR
-- =============================================================================

-- =============================================================================
-- STEP 1: Restore prices to 8% price list from invoice_items
-- =============================================================================

DO $$
DECLARE
  v_8pct_price_list_id UUID;
  v_invoice_price RECORD;
  v_product_id UUID;
BEGIN
  -- Get 8% price list
  SELECT id INTO v_8pct_price_list_id FROM price_lists WHERE name LIKE '%8%' LIMIT 1;
  
  IF v_8pct_price_list_id IS NULL THEN
    RAISE EXCEPTION '8%% price list not found!';
  END IF;

  -- Loop through distinct prices from invoice_items
  FOR v_invoice_price IN 
    SELECT DISTINCT ON (ii.sku)
      ii.sku,
      ii.product_name,
      ii.carton_price
    FROM invoice_items ii
    WHERE ii.carton_price IS NOT NULL AND ii.carton_price > 0
    ORDER BY ii.sku, ii.created_at DESC
  LOOP
    -- Find the product
    SELECT id INTO v_product_id FROM products WHERE sku = v_invoice_price.sku;
    
    IF v_product_id IS NOT NULL THEN
      -- Update or insert price into price_list_items
      IF EXISTS (
        SELECT 1 FROM price_list_items 
        WHERE price_list_id = v_8pct_price_list_id AND product_id = v_product_id
      ) THEN
        UPDATE price_list_items 
        SET base_price = v_invoice_price.carton_price
        WHERE price_list_id = v_8pct_price_list_id AND product_id = v_product_id;
        RAISE NOTICE 'Updated price for %: %', v_invoice_price.sku, v_invoice_price.carton_price;
      ELSE
        INSERT INTO price_list_items (id, price_list_id, product_id, base_price, created_at)
        VALUES (gen_random_uuid(), v_8pct_price_list_id, v_product_id, v_invoice_price.carton_price, NOW());
        RAISE NOTICE 'Inserted price for %: %', v_invoice_price.sku, v_invoice_price.carton_price;
      END IF;
    ELSE
      RAISE NOTICE 'Product not found for SKU: %', v_invoice_price.sku;
    END IF;
  END LOOP;
  
  RAISE NOTICE 'Price restoration complete!';
END $$;

-- =============================================================================
-- STEP 2: Verify restored prices
-- =============================================================================

SELECT 
  p.sku,
  p.product_name,
  pli.base_price as restored_price
FROM price_list_items pli
JOIN products p ON pli.product_id = p.id
JOIN price_lists pl ON pli.price_list_id = pl.id
WHERE pl.name LIKE '%8%'
  AND pli.base_price IS NOT NULL AND pli.base_price > 0
ORDER BY p.product_name;

-- =============================================================================
-- STEP 3: Fix the RPC functions to use restored prices
-- =============================================================================

DROP FUNCTION IF EXISTS add_order_item_priced_v2(UUID, TEXT, TEXT, NUMERIC);
DROP FUNCTION IF EXISTS add_order_item_priced_v2(UUID, TEXT, TEXT, INTEGER);

CREATE OR REPLACE FUNCTION add_order_item_priced_v2(
  p_order_id UUID,
  p_product_sku TEXT,
  p_order_uom_code TEXT,
  p_order_qty NUMERIC
)
RETURNS JSON
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  v_order RECORD;
  v_product RECORD;
  v_inventory_item_id UUID;
  v_uom_id UUID;
  v_unit_price NUMERIC(12,2) := 0;
  v_pack_size INTEGER := 12;
  v_order_item_id UUID;
  v_8pct_price_list_id UUID;
BEGIN
  -- Get order
  SELECT * INTO v_order FROM orders WHERE id = p_order_id;
  IF v_order.id IS NULL THEN
    RAISE EXCEPTION 'Order % not found', p_order_id;
  END IF;

  -- Get product
  SELECT * INTO v_product FROM products WHERE sku = p_product_sku;
  IF v_product.id IS NULL THEN
    RAISE EXCEPTION 'Product with SKU % not found', p_product_sku;
  END IF;

  -- Get or create inventory item
  SELECT id INTO v_inventory_item_id FROM inventory_items WHERE sku = p_product_sku;
  IF v_inventory_item_id IS NULL THEN
    INSERT INTO inventory_items (id, sku, product_name, current_stock, unit)
    VALUES (gen_random_uuid(), p_product_sku, v_product.product_name, 0, 'PCS')
    RETURNING id INTO v_inventory_item_id;
  END IF;

  -- Get UOM ID
  SELECT id INTO v_uom_id FROM uoms WHERE UPPER(code) = UPPER(p_order_uom_code);
  IF v_uom_id IS NULL THEN
    SELECT id INTO v_uom_id FROM uoms WHERE UPPER(code) = 'CARTON';
  END IF;

  -- Get price from 8% price list (the restored prices)
  SELECT id INTO v_8pct_price_list_id FROM price_lists WHERE name LIKE '%8%' LIMIT 1;
  
  IF v_8pct_price_list_id IS NOT NULL THEN
    SELECT base_price INTO v_unit_price
    FROM price_list_items
    WHERE price_list_id = v_8pct_price_list_id 
      AND product_id = v_product.id
      AND base_price IS NOT NULL AND base_price > 0;
  END IF;

  -- If still no price, set to 0 (will need manual entry)
  IF v_unit_price IS NULL THEN
    v_unit_price := 0;
  END IF;

  -- Get pack size
  SELECT COALESCE(conversion_factor, multiplier, 12)::INTEGER INTO v_pack_size
  FROM product_uom_conversions
  WHERE product_id = v_product.id AND from_uom_id = v_uom_id
  LIMIT 1;

  IF v_pack_size IS NULL OR v_pack_size = 0 THEN
    v_pack_size := 12;
  END IF;

  -- Insert order item
  v_order_item_id := gen_random_uuid();
  
  INSERT INTO order_items (
    id, order_id, inventory_item_id, quantity, unit_price,
    order_uom_id, jar_per_carton_snapshot, created_at
  ) VALUES (
    v_order_item_id, p_order_id, v_inventory_item_id, 
    p_order_qty::INTEGER, v_unit_price, v_uom_id, v_pack_size, NOW()
  );

  -- Update order total
  UPDATE orders
  SET total_amount = COALESCE(total_amount, 0) + (v_unit_price * p_order_qty),
      updated_at = NOW()
  WHERE id = p_order_id;

  RETURN json_build_object(
    'success', true,
    'order_item_id', v_order_item_id,
    'product_name', v_product.product_name,
    'quantity', p_order_qty,
    'unit_price', v_unit_price,
    'pack_size', v_pack_size
  );
END;
$$;

GRANT EXECUTE ON FUNCTION add_order_item_priced_v2(UUID, TEXT, TEXT, NUMERIC) TO authenticated;

-- Legacy function
DROP FUNCTION IF EXISTS add_order_item_priced(UUID, UUID, INTEGER);
DROP FUNCTION IF EXISTS add_order_item_priced(UUID, UUID, NUMERIC);

CREATE OR REPLACE FUNCTION add_order_item_priced(
  p_order_id UUID,
  p_inventory_item_id UUID,
  p_quantity INTEGER
)
RETURNS JSON
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  v_order RECORD;
  v_inventory RECORD;
  v_product RECORD;
  v_unit_price NUMERIC(12,2) := 0;
  v_order_item_id UUID;
  v_8pct_price_list_id UUID;
BEGIN
  SELECT * INTO v_order FROM orders WHERE id = p_order_id;
  IF v_order.id IS NULL THEN
    RAISE EXCEPTION 'Order % not found', p_order_id;
  END IF;

  SELECT * INTO v_inventory FROM inventory_items WHERE id = p_inventory_item_id;
  IF v_inventory.id IS NULL THEN
    RAISE EXCEPTION 'Inventory item % not found', p_inventory_item_id;
  END IF;

  SELECT * INTO v_product FROM products WHERE sku = v_inventory.sku;

  SELECT id INTO v_8pct_price_list_id FROM price_lists WHERE name LIKE '%8%' LIMIT 1;
  
  IF v_product.id IS NOT NULL AND v_8pct_price_list_id IS NOT NULL THEN
    SELECT base_price INTO v_unit_price
    FROM price_list_items
    WHERE price_list_id = v_8pct_price_list_id AND product_id = v_product.id
      AND base_price IS NOT NULL AND base_price > 0;
  END IF;

  IF v_unit_price IS NULL THEN
    v_unit_price := 0;
  END IF;

  v_order_item_id := gen_random_uuid();
  
  INSERT INTO order_items (
    id, order_id, inventory_item_id, quantity, unit_price, created_at
  ) VALUES (
    v_order_item_id, p_order_id, p_inventory_item_id, p_quantity, v_unit_price, NOW()
  );

  UPDATE orders
  SET total_amount = COALESCE(total_amount, 0) + (v_unit_price * p_quantity),
      updated_at = NOW()
  WHERE id = p_order_id;

  RETURN json_build_object(
    'success', true,
    'order_item_id', v_order_item_id,
    'unit_price', v_unit_price
  );
END;
$$;

GRANT EXECUTE ON FUNCTION add_order_item_priced(UUID, UUID, INTEGER) TO authenticated;

SELECT 'COMPLETE RESTORE DONE!' as result;
