-- ============================================================================
-- DISPATCH INVENTORY TRANSFER — Multi-Level Supply Chain
-- ============================================================================
-- Run this SQL in Supabase SQL Editor (Dashboard → SQL Editor → New Query)
--
-- Supply chain flow:
--   Superadmin (inventory_items) → C&F (customer_inventory)
--   C&F (customer_inventory)     → SS  (customer_inventory)
--   SS  (customer_inventory)     → DBR (customer_inventory)
--
-- On dispatch:
--   ① Subtract from source (superadmin or parent customer)
--   ② Add to destination (customer)
--   ③ Log to inventory_transactions
--
-- On reverse dispatch:
--   ① Subtract from customer
--   ② Add back to source (superadmin or parent)
--   ③ Log to inventory_transactions
-- ============================================================================

-- ============================================================================
-- 1. ADD parent_id TO customers TABLE
-- ============================================================================
-- This links customers in a hierarchy:
-- C&F → parent = NULL (gets stock from superadmin)
-- SS  → parent = their C&F customer
-- DBR → parent = their SS customer

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_schema = 'public' AND table_name = 'customers' AND column_name = 'parent_id'
  ) THEN
    ALTER TABLE public.customers ADD COLUMN parent_id UUID REFERENCES public.customers(id) ON DELETE SET NULL;
    RAISE NOTICE 'Added parent_id column to customers table';
  ELSE
    RAISE NOTICE 'parent_id column already exists on customers table';
  END IF;
END $$;

-- Index for fast parent lookups
CREATE INDEX IF NOT EXISTS idx_customers_parent_id ON public.customers(parent_id);


-- ============================================================================
-- 2. CREATE customer_inventory TABLE
-- ============================================================================
-- One row per customer per product. Tracks quantity in base units (PCS).

CREATE TABLE IF NOT EXISTS public.customer_inventory (
    id              UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    customer_id     UUID NOT NULL REFERENCES public.customers(id) ON DELETE CASCADE,
    product_id      UUID NOT NULL REFERENCES public.products(id) ON DELETE CASCADE,
    sku             TEXT NOT NULL,
    product_name    TEXT NOT NULL,
    quantity        INTEGER DEFAULT 0 NOT NULL,
    created_at      TIMESTAMPTZ DEFAULT now() NOT NULL,
    updated_at      TIMESTAMPTZ DEFAULT now() NOT NULL,

    -- One row per customer per product (prevents duplicates)
    CONSTRAINT customer_inventory_customer_product_key UNIQUE (customer_id, product_id),
    -- Stock cannot go negative
    CONSTRAINT customer_inventory_quantity_check CHECK (quantity >= 0)
);

ALTER TABLE public.customer_inventory OWNER TO postgres;

-- Performance indexes
CREATE INDEX IF NOT EXISTS idx_customer_inventory_customer_id ON public.customer_inventory(customer_id);
CREATE INDEX IF NOT EXISTS idx_customer_inventory_product_id ON public.customer_inventory(product_id);
CREATE INDEX IF NOT EXISTS idx_customer_inventory_sku ON public.customer_inventory(sku);


-- ============================================================================
-- 3. UPDATED handle_inventory_on_dispatch() TRIGGER FUNCTION
-- ============================================================================
-- Fires AFTER INSERT on order_dispatches.
-- Now handles multi-level stock transfer:
--   - C&F customer → subtract from superadmin inventory_items
--   - SS customer  → subtract from parent C&F's customer_inventory
--   - DBR customer → subtract from parent SS's customer_inventory
--   - Always adds to the customer's own customer_inventory
--   - Logs to inventory_transactions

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
  v_parent_id  UUID;

  -- Product info (from inventory_items)
  v_sku                 TEXT;
  v_product_name        TEXT;
  v_product_id          UUID;

  -- Customer inventory upsert result
  v_cust_inv_id         UUID;
BEGIN

  -- ─── Step 1: Subtract from superadmin inventory (ALWAYS, existing behavior) ───
  UPDATE public.inventory_items
  SET quantity = quantity - NEW.quantity
  WHERE id = NEW.inventory_item_id;


  -- ─── Step 2: Get customer and product info ───
  SELECT o.customer_id
  INTO v_customer_id
  FROM public.orders o
  WHERE o.id = NEW.order_id;

  -- Get product info from the inventory item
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

  -- Get customer level and parent
  IF v_customer_id IS NOT NULL THEN
    SELECT c.customer_level, c.parent_id
    INTO v_customer_level, v_parent_id
    FROM public.customers c
    WHERE c.id = v_customer_id;
  END IF;


  -- ─── Step 3: Handle multi-level stock source ───
  -- For SS/DBR: also subtract from PARENT's customer_inventory
  -- (Superadmin subtraction already happened in Step 1 for all cases)
  -- For SS (parent = C&F) or DBR (parent = SS):
  --   We need to subtract from parent's customer_inventory AND
  --   add back to superadmin inventory (since Step 1 already subtracted from superadmin)

  IF v_parent_id IS NOT NULL AND v_product_id IS NOT NULL
     AND v_customer_level IN ('ss', 'dbr') THEN

    -- Subtract from parent's customer_inventory
    UPDATE public.customer_inventory
    SET quantity = GREATEST(0, quantity - NEW.quantity),
        updated_at = now()
    WHERE customer_id = v_parent_id AND product_id = v_product_id;

    -- Add back to superadmin inventory (undo Step 1 subtraction)
    -- Because for SS/DBR, stock comes from PARENT customer, not superadmin
    UPDATE public.inventory_items
    SET quantity = quantity + NEW.quantity
    WHERE id = NEW.inventory_item_id;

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
    -- C&F or no parent: stock comes from superadmin (Step 1 already did it)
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


  -- ─── Step 4: Add to customer's own inventory (UPSERT) ───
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


  -- ─── Step 5: Update order dispatched_quantity and dispatch_status ───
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

COMMENT ON FUNCTION public.handle_inventory_on_dispatch() IS
'Trigger: On dispatch, transfers stock from source (superadmin or parent customer) to destination customer.
C&F gets stock from superadmin inventory_items.
SS gets stock from parent C&F customer_inventory.
DBR gets stock from parent SS customer_inventory.
Also logs to inventory_transactions.';


-- ============================================================================
-- 4. UPDATED reverse_dispatch() RPC FUNCTION
-- ============================================================================
-- Now also reverses customer_inventory changes:
--   - Subtract from customer's customer_inventory
--   - Add back to source (superadmin or parent customer)

CREATE OR REPLACE FUNCTION public.reverse_dispatch(p_dispatch_id UUID, p_reason TEXT)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
DECLARE
  v_order_id          UUID;
  v_inventory_item_id UUID;
  v_qty               INTEGER;

  v_total_order_qty   INTEGER;
  v_net_dispatched_qty INTEGER;

  v_actor             UUID;

  -- Customer info for inventory reversal
  v_customer_id       UUID;
  v_customer_level    TEXT;
  v_parent_id UUID;
  v_product_id        UUID;
  v_sku               TEXT;
BEGIN
  v_actor := auth.uid();
  IF v_actor IS NULL THEN
    RAISE EXCEPTION 'Not authenticated';
  END IF;

  -- Authorize role (DB-enforced)
  IF NOT EXISTS (
    SELECT 1
    FROM public.profiles p
    WHERE p.id = v_actor
      AND p.role IN ('superadmin', 'operations_admin')
      AND COALESCE(p.status, 'active') = 'active'
  ) THEN
    RAISE EXCEPTION 'Not authorized to reverse dispatch';
  END IF;

  -- Lock and fetch dispatch row
  SELECT od.order_id, od.inventory_item_id, od.quantity
  INTO v_order_id, v_inventory_item_id, v_qty
  FROM public.order_dispatches od
  WHERE od.id = p_dispatch_id
  FOR UPDATE;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Dispatch not found: %', p_dispatch_id;
  END IF;

  -- Prevent double reversal
  IF EXISTS (
    SELECT 1
    FROM public.order_dispatches
    WHERE id = p_dispatch_id AND is_reversed = true
  ) THEN
    RAISE EXCEPTION 'Dispatch already reversed: %', p_dispatch_id;
  END IF;

  IF v_inventory_item_id IS NULL THEN
    RAISE EXCEPTION 'Dispatch % has no inventory_item_id. Cannot reverse safely.', p_dispatch_id;
  END IF;

  IF v_qty IS NULL OR v_qty <= 0 THEN
    RAISE EXCEPTION 'Invalid dispatch quantity for %', p_dispatch_id;
  END IF;


  -- ─── Get customer and product info ───
  SELECT o.customer_id INTO v_customer_id
  FROM public.orders o WHERE o.id = v_order_id;

  SELECT ii.sku, ii.product_id INTO v_sku, v_product_id
  FROM public.inventory_items ii WHERE ii.id = v_inventory_item_id;

  IF v_product_id IS NULL AND v_sku IS NOT NULL THEN
    SELECT p.id INTO v_product_id FROM public.products p WHERE p.sku = v_sku;
  END IF;

  IF v_customer_id IS NOT NULL THEN
    SELECT c.customer_level, c.parent_id
    INTO v_customer_level, v_parent_id
    FROM public.customers c WHERE c.id = v_customer_id;
  END IF;


  -- ─── Restore stock to the correct SOURCE ───
  IF v_parent_id IS NOT NULL AND v_product_id IS NOT NULL
     AND v_customer_level IN ('ss', 'dbr') THEN

    -- SS/DBR: Add back to PARENT's customer_inventory
    UPDATE public.customer_inventory
    SET quantity = quantity + v_qty,
        updated_at = now()
    WHERE customer_id = v_parent_id AND product_id = v_product_id;

    -- Do NOT restore to superadmin inventory (stock came from parent, not superadmin)

  ELSE
    -- C&F or no parent: Add back to superadmin inventory_items
    UPDATE public.inventory_items
    SET quantity = quantity + v_qty,
        updated_at = now()
    WHERE id = v_inventory_item_id;

    IF NOT FOUND THEN
      RAISE EXCEPTION 'Inventory item not found: %', v_inventory_item_id;
    END IF;
  END IF;


  -- ─── Subtract from customer's own inventory ───
  IF v_customer_id IS NOT NULL AND v_product_id IS NOT NULL THEN
    UPDATE public.customer_inventory
    SET quantity = GREATEST(0, quantity - v_qty),
        updated_at = now()
    WHERE customer_id = v_customer_id AND product_id = v_product_id;
  END IF;


  -- ─── Log reversal to inventory_transactions ───
  INSERT INTO public.inventory_transactions (
    id, item_id, transaction_type, quantity,
    reference_order_id, created_by, created_at
  ) VALUES (
    gen_random_uuid(),
    v_inventory_item_id,
    'inward'::public.inventory_transaction_type,
    v_qty,
    v_order_id,
    v_actor,
    now()
  );


  -- ─── Mark dispatch reversed (audit) ───
  UPDATE public.order_dispatches
  SET is_reversed = true,
      reversed_at = now(),
      reversed_reason = NULLIF(trim(p_reason), ''),
      reversed_by = v_actor
  WHERE id = p_dispatch_id;


  -- ─── Recompute order dispatch status ───
  SELECT COALESCE(SUM(oi.quantity), 0)
  INTO v_total_order_qty
  FROM public.order_items oi
  WHERE oi.order_id = v_order_id;

  SELECT COALESCE(SUM(od.quantity), 0)
  INTO v_net_dispatched_qty
  FROM public.order_dispatches od
  WHERE od.order_id = v_order_id
    AND COALESCE(od.is_reversed, false) = false;

  UPDATE public.orders
  SET dispatched_quantity = v_net_dispatched_qty,
      dispatch_status =
        CASE
          WHEN v_net_dispatched_qty <= 0 THEN 'not_dispatched'
          WHEN v_net_dispatched_qty < v_total_order_qty THEN 'partial'
          ELSE 'dispatched'
        END,
      updated_at = now()
  WHERE id = v_order_id;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Order not found: %', v_order_id;
  END IF;
END;
$$;

ALTER FUNCTION public.reverse_dispatch(UUID, TEXT) OWNER TO postgres;

COMMENT ON FUNCTION public.reverse_dispatch(UUID, TEXT) IS
'Reverses a dispatch: restores stock to source (superadmin or parent customer), subtracts from customer inventory.';


-- ============================================================================
-- 5. RLS POLICIES FOR customer_inventory
-- ============================================================================

ALTER TABLE public.customer_inventory ENABLE ROW LEVEL SECURITY;

-- Allow superadmin/operations_admin to view all customer inventories
DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename = 'customer_inventory' AND policyname = 'admins_view_all_customer_inventory') THEN
    CREATE POLICY admins_view_all_customer_inventory ON public.customer_inventory
      FOR SELECT USING (public.is_admin_role());
  END IF;
END $$;

-- Allow superadmin/operations_admin to insert/update (for trigger and manual adjustments)
DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename = 'customer_inventory' AND policyname = 'admins_modify_customer_inventory') THEN
    CREATE POLICY admins_modify_customer_inventory ON public.customer_inventory
      FOR ALL USING (public.is_admin_role());
  END IF;
END $$;

-- Customers can view their own inventory only
DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename = 'customer_inventory' AND policyname = 'customers_view_own_inventory') THEN
    CREATE POLICY customers_view_own_inventory ON public.customer_inventory
      FOR SELECT USING (
        customer_id IN (
          SELECT id FROM public.customers WHERE auth_user_id = auth.uid()
        )
      );
  END IF;
END $$;


-- ============================================================================
-- 6. HELPER VIEW: Customer Inventory with Product Details
-- ============================================================================

CREATE OR REPLACE VIEW public.v_customer_inventory AS
SELECT
    ci.id,
    ci.customer_id,
    c.name AS customer_name,
    c.customer_level,
    ci.product_id,
    ci.sku,
    ci.product_name,
    ci.quantity,
    p.mrp,
    p.gst_percent,
    pc.name AS category_name,
    ci.updated_at
FROM public.customer_inventory ci
JOIN public.customers c ON ci.customer_id = c.id
JOIN public.products p ON ci.product_id = p.id
LEFT JOIN public.product_categories pc ON p.category_id = pc.id
ORDER BY c.name, pc.name, ci.product_name;

ALTER VIEW public.v_customer_inventory OWNER TO postgres;


-- ============================================================================
-- DONE! Summary of changes:
-- ============================================================================
-- ✅ Added parent_id column to customers table
-- ✅ Created customer_inventory table (per-customer stock, base unit PCS)
-- ✅ Updated handle_inventory_on_dispatch() trigger:
--      - C&F dispatch: subtract superadmin, add C&F
--      - SS dispatch: subtract parent C&F, add SS
--      - DBR dispatch: subtract parent SS, add DBR
-- ✅ Updated reverse_dispatch() RPC:
--      - Reverses all the above correctly
-- ✅ Added RLS policies for customer_inventory
-- ✅ Created v_customer_inventory view for easy querying
-- ============================================================================
