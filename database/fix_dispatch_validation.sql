-- ============================================================================
-- FIX: Inventory validation and dispatch — use total product stock, not single row
-- ============================================================================
-- Root cause: validate_inventory_before_dispatch checks ONE inventory_items row,
-- but a product can have MULTIPLE rows (different batches/entries).
-- This fix aggregates stock across ALL rows for the same SKU.
-- Also updates the dispatch logic to deduct from rows that actually have stock.
-- ============================================================================

-- ─────────────────────────────────────────────────────────────────────────────
-- 1. FIX validate_inventory_before_dispatch()
-- ─────────────────────────────────────────────────────────────────────────────
-- Now checks TOTAL stock for the product (by SKU) across all inventory_items rows.

CREATE OR REPLACE FUNCTION public.validate_inventory_before_dispatch() RETURNS trigger
LANGUAGE plpgsql
AS $$
DECLARE
  available_stock INTEGER;
  v_sku TEXT;
  v_customer_level TEXT;
  v_parent_id UUID;
  v_customer_id UUID;
  v_product_id UUID;
  parent_stock INTEGER;
BEGIN
  -- Get the SKU and product_id for this inventory item
  SELECT sku, product_id INTO v_sku, v_product_id
  FROM public.inventory_items
  WHERE id = NEW.inventory_item_id;

  IF v_sku IS NULL THEN
    RAISE EXCEPTION 'No inventory item found with id %', NEW.inventory_item_id;
  END IF;

  -- Get customer info from the order to determine source
  SELECT o.customer_id INTO v_customer_id
  FROM public.orders o WHERE o.id = NEW.order_id;

  IF v_customer_id IS NOT NULL THEN
    SELECT c.customer_level, c.parent_id
    INTO v_customer_level, v_parent_id
    FROM public.customers c WHERE c.id = v_customer_id;
  END IF;

  -- Determine which stock to validate against
  IF v_parent_id IS NOT NULL AND v_customer_level IN ('ss', 'dbr') AND v_product_id IS NOT NULL THEN
    -- SS/DBR orders: stock comes from PARENT's customer_inventory
    SELECT COALESCE(ci.quantity, 0) INTO parent_stock
    FROM public.customer_inventory ci
    WHERE ci.customer_id = v_parent_id AND ci.product_id = v_product_id;

    IF parent_stock IS NULL OR NEW.quantity > COALESCE(parent_stock, 0) THEN
      RAISE EXCEPTION
        'Insufficient parent inventory for %. Available: % PCS, Requested: % PCS',
        v_sku, COALESCE(parent_stock, 0), NEW.quantity;
    END IF;
  ELSE
    -- CF orders (or no parent): stock comes from HQ (superadmin) inventory_items
    -- Aggregate across ALL rows with the same SKU
    SELECT COALESCE(SUM(quantity), 0)
    INTO available_stock
    FROM public.inventory_items
    WHERE sku = v_sku;

    IF NEW.quantity > available_stock THEN
      RAISE EXCEPTION
        'Insufficient HQ inventory for %. Available: % PCS, Requested: % PCS',
        v_sku, available_stock, NEW.quantity;
    END IF;
  END IF;

  RETURN NEW;
END;
$$;

ALTER FUNCTION public.validate_inventory_before_dispatch() OWNER TO postgres;


-- ─────────────────────────────────────────────────────────────────────────────
-- 2. FIX handle_inventory_on_dispatch()
-- ─────────────────────────────────────────────────────────────────────────────
-- Changed Step 1 to deduct from the inventory row that actually has stock.
-- If the specific row doesn't have enough, it spreads across rows with same SKU.

CREATE OR REPLACE FUNCTION public.handle_inventory_on_dispatch()
RETURNS trigger
LANGUAGE plpgsql
AS $$
DECLARE
  v_order_total_qty     INTEGER;
  v_new_dispatched_qty  INTEGER;

  -- Customer info
  v_customer_id         UUID;
  v_customer_level      TEXT;
  v_parent_id           UUID;

  -- Product info (from inventory_items)
  v_sku                 TEXT;
  v_product_name        TEXT;
  v_product_id          UUID;

  -- Stock deduction tracking
  v_remaining           INTEGER;
  v_deduct              INTEGER;
  inv_row               RECORD;

  -- Customer inventory upsert result
  v_cust_inv_id         UUID;
BEGIN

  -- ─── Get product info from the dispatched inventory item ───
  SELECT ii.sku, ii.product_name, ii.product_id
  INTO v_sku, v_product_name, v_product_id
  FROM public.inventory_items ii
  WHERE ii.id = NEW.inventory_item_id;

  -- If product_id is not set on inventory_items, look it up from products
  IF v_product_id IS NULL AND v_sku IS NOT NULL THEN
    SELECT p.id INTO v_product_id
    FROM public.products p
    WHERE p.sku = v_sku;
  END IF;

  -- ─── Get customer and level info ───
  SELECT o.customer_id
  INTO v_customer_id
  FROM public.orders o
  WHERE o.id = NEW.order_id;

  IF v_customer_id IS NOT NULL THEN
    SELECT c.customer_level, c.parent_id
    INTO v_customer_level, v_parent_id
    FROM public.customers c
    WHERE c.id = v_customer_id;
  END IF;


  -- ─── Step 1: Handle multi-level stock source ───
  IF v_parent_id IS NOT NULL AND v_product_id IS NOT NULL
     AND v_customer_level IN ('ss', 'dbr') THEN

    -- SS/DBR: subtract from PARENT's customer_inventory (NOT from HQ)
    UPDATE public.customer_inventory
    SET quantity = quantity - NEW.quantity,
        updated_at = now()
    WHERE customer_id = v_parent_id AND product_id = v_product_id;

    -- Log: outward from parent customer_inventory
    INSERT INTO public.inventory_transactions (
      id, item_id, transaction_type, quantity,
      reference_order_id, created_by, created_at
    ) VALUES (
      gen_random_uuid(),
      NEW.inventory_item_id,
      'outward'::public.inventory_transaction_type,
      NEW.quantity,
      NEW.order_id,
      COALESCE(NEW.dispatched_by, '00000000-0000-0000-0000-000000000000'::uuid),
      now()
    );

  ELSE
    -- CF or no parent: subtract from superadmin inventory_items
    -- Deduct across multiple rows with the same SKU if needed
    v_remaining := NEW.quantity;

    FOR inv_row IN
      SELECT id, quantity
      FROM public.inventory_items
      WHERE sku = v_sku AND quantity > 0
      ORDER BY
        CASE WHEN id = NEW.inventory_item_id THEN 0 ELSE 1 END, -- Prefer the dispatched row
        quantity DESC  -- Then largest stock first
    LOOP
      EXIT WHEN v_remaining <= 0;

      v_deduct := LEAST(inv_row.quantity, v_remaining);

      UPDATE public.inventory_items
      SET quantity = quantity - v_deduct,
          updated_at = now()
      WHERE id = inv_row.id;

      v_remaining := v_remaining - v_deduct;
    END LOOP;

    -- Log: outward from superadmin inventory
    INSERT INTO public.inventory_transactions (
      id, item_id, transaction_type, quantity,
      reference_order_id, created_by, created_at
    ) VALUES (
      gen_random_uuid(),
      NEW.inventory_item_id,
      'outward'::public.inventory_transaction_type,
      NEW.quantity,
      NEW.order_id,
      COALESCE(NEW.dispatched_by, '00000000-0000-0000-0000-000000000000'::uuid),
      now()
    );
  END IF;


  -- ─── Step 2: Add to customer's own inventory (UPSERT) ───
  IF v_customer_id IS NOT NULL AND v_product_id IS NOT NULL THEN
    INSERT INTO public.customer_inventory (
      customer_id, product_id, sku, product_name, quantity
    ) VALUES (
      v_customer_id,
      v_product_id,
      COALESCE(v_sku, 'UNKNOWN'),
      COALESCE(v_product_name, 'Unknown Product'),
      NEW.quantity
    )
    ON CONFLICT (customer_id, product_id)
    DO UPDATE SET
      quantity = customer_inventory.quantity + EXCLUDED.quantity,
      updated_at = now()
    RETURNING id INTO v_cust_inv_id;
  END IF;


  -- ─── Step 3: Update order dispatched_quantity and dispatch_status ───
  SELECT COALESCE(SUM(quantity), 0)
  INTO v_order_total_qty
  FROM public.order_items
  WHERE order_id = NEW.order_id;

  UPDATE public.orders
  SET dispatched_quantity = COALESCE(dispatched_quantity, 0) + NEW.quantity,
      updated_at = now()
  WHERE id = NEW.order_id
  RETURNING dispatched_quantity INTO v_new_dispatched_qty;

  UPDATE public.orders
  SET dispatch_status =
        CASE
          WHEN v_order_total_qty > 0 AND v_new_dispatched_qty >= v_order_total_qty
            THEN 'dispatched'
          WHEN v_new_dispatched_qty > 0
            THEN 'partial'
          ELSE
            'not_dispatched'
        END
  WHERE id = NEW.order_id;

  RETURN NEW;
END;
$$;

ALTER FUNCTION public.handle_inventory_on_dispatch() OWNER TO postgres;
