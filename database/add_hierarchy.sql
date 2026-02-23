-- SQL Migration: Add Multi-Tiered B2B Hierarchy Support
-- Run this in your Supabase SQL Editor

-- 1. Add "seller_id" track who is receiving the order
ALTER TABLE "public"."orders" 
ADD COLUMN IF NOT EXISTS "seller_id" UUID;

-- 2. Add "owner_id" to Inventory Items
ALTER TABLE "public"."inventory_items" 
ADD COLUMN IF NOT EXISTS "owner_id" UUID;

-- Replace existing SKU uniqueness with Owner + SKU uniqueness to allow customers to have their own stock of the same SKU
ALTER TABLE "public"."inventory_items" DROP CONSTRAINT IF EXISTS "inventory_items_sku_key";
CREATE UNIQUE INDEX IF NOT EXISTS "idx_inventory_items_owner_sku" ON "public"."inventory_items" ("owner_id", "sku");

-- 3. Add "parent_id" to Customers (to build the C&F -> SS -> DBR chain)
ALTER TABLE "public"."customers" 
ADD COLUMN IF NOT EXISTS "parent_id" UUID REFERENCES "public"."customers"("id");

-- 4. Update Dispatch Trigger to strictly deduct from Sender Inventory and add stock to Customer Inventory
CREATE OR REPLACE FUNCTION public.handle_inventory_on_dispatch() RETURNS trigger
    LANGUAGE plpgsql
    AS $$
DECLARE
  v_order_total_qty integer;
  v_new_dispatched_qty integer;
  v_customer_id uuid;
  v_product_id uuid;
  v_sku text;
  v_product_name text;
BEGIN
  -- 1. Deduct from the Sender's Inventory (e.g. Superadmin)
  UPDATE public.inventory_items
  SET quantity = quantity - NEW.quantity
  WHERE id = NEW.inventory_item_id
  RETURNING product_id, sku, product_name INTO v_product_id, v_sku, v_product_name;

  -- 2. Add to Customer's Inventory (Buyer)
  SELECT customer_id INTO v_customer_id FROM public.orders WHERE id = NEW.order_id;
  IF v_customer_id IS NOT NULL AND v_product_id IS NOT NULL THEN
    INSERT INTO public.inventory_items (id, product_id, sku, product_name, quantity, owner_id)
    VALUES (gen_random_uuid(), v_product_id, v_sku, v_product_name, NEW.quantity, v_customer_id)
    ON CONFLICT ("owner_id", "sku") DO UPDATE 
    SET quantity = public.inventory_items.quantity + EXCLUDED.quantity,
        updated_at = now();
  END IF;

  -- 3. Update Order Dispatch Status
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

-- 5. Update Reverse Dispatch Trigger to deduct from customer inventory back to sender
CREATE OR REPLACE FUNCTION public.handle_inventory_on_dispatch_reversal() RETURNS trigger
    LANGUAGE plpgsql
    AS $$
DECLARE
  v_customer_id uuid;
  v_product_id uuid;
BEGIN
  -- Only proceed if the dispatch is being reversed now
  IF NEW.is_reversed = true AND OLD.is_reversed = false THEN

    -- 1. Restore the Sender's Inventory (e.g. Superadmin)
    UPDATE public.inventory_items
    SET quantity = quantity + NEW.quantity
    WHERE id = NEW.inventory_item_id
    RETURNING product_id INTO v_product_id;

    -- 2. Deduct from Customer's Inventory (since it's reversed)
    SELECT customer_id INTO v_customer_id FROM public.orders WHERE id = NEW.order_id;
    IF v_customer_id IS NOT NULL AND v_product_id IS NOT NULL THEN
      UPDATE public.inventory_items
      SET quantity = quantity - NEW.quantity,
          updated_at = now()
      WHERE owner_id = v_customer_id AND product_id = v_product_id;
    END IF;

  END IF;
  RETURN NEW;
END;
$$;

-- 6. Add customer_id and seller_id into existing Invoice columns
ALTER TABLE "public"."invoices" ADD COLUMN IF NOT EXISTS "customer_id" UUID;
ALTER TABLE "public"."invoices" ADD COLUMN IF NOT EXISTS "seller_id" UUID;

DROP FUNCTION IF EXISTS public.generate_invoices_by_category(uuid);
CREATE OR REPLACE FUNCTION public.generate_invoices_by_category(p_order_id uuid) RETURNS json
    LANGUAGE plpgsql SECURITY DEFINER
    AS $$
DECLARE
  v_order RECORD;
  v_category RECORD;
  v_item RECORD;
  v_invoice_id UUID;
  v_invoice_number TEXT;
  v_gst_rate NUMERIC(5,2);
  v_subtotal NUMERIC(12,2);
  v_gst_amount NUMERIC(12,2);
  v_total_amount NUMERIC(12,2);
  v_invoices_created INTEGER := 0;
  v_result_invoices JSONB := '[]'::JSONB;
  v_pack_size INTEGER;
  v_product_id UUID;
BEGIN
  -- 1. Validate order exists
  SELECT o.id, o.customer_name, o.customer_id, o.seller_id, o.price_list_id, o.invoice_status,
         o.order_number
  INTO v_order
  FROM orders o
  WHERE o.id = p_order_id;

  IF v_order.id IS NULL THEN
    RAISE EXCEPTION 'Order % not found', p_order_id;
  END IF;

  -- 2. Delete any existing invoices for this order (clean slate)
  DELETE FROM invoice_items WHERE invoice_id IN (SELECT id FROM invoices WHERE order_id = p_order_id);
  DELETE FROM invoices WHERE order_id = p_order_id;

  -- 3. Get distinct categories from order items
  FOR v_category IN
    WITH order_cats AS (
      SELECT DISTINCT
        COALESCE(pc.name, 'Uncategorized') AS category_name,
        get_gst_rate_for_category(pc.name) AS gst_rate
      FROM order_items oi
      LEFT JOIN inventory_items ii ON oi.inventory_item_id = ii.id
      LEFT JOIN products p ON ii.sku = p.sku OR ii.product_name = p.product_name
      LEFT JOIN product_categories pc ON p.category_id = pc.id
      WHERE oi.order_id = p_order_id
    )
    SELECT * FROM order_cats ORDER BY gst_rate DESC, category_name
  LOOP
    -- 4. Generate unique invoice number
    SELECT 'INV-' || LPAD((COALESCE(MAX(CAST(REPLACE(invoice_number, 'INV-', '') AS INTEGER)), 0) + 1)::TEXT, 6, '0')
    INTO v_invoice_number
    FROM invoices;

    -- Ensure GST rate is never NULL (default to 5%)
    v_gst_rate := COALESCE(v_category.gst_rate, 5.00);
    v_invoice_id := gen_random_uuid();
    v_subtotal := 0;

    -- 5. Create the invoice record (now includes customer and seller IDs mapping over from orders)
    INSERT INTO invoices (
      id, invoice_number, order_id, category_name, gst_rate,
      subtotal, gst_amount, total_amount, status, created_at, customer_id, seller_id
    ) VALUES (
      v_invoice_id, v_invoice_number, p_order_id, v_category.category_name, v_gst_rate,
      0.00::NUMERIC, 0.00::NUMERIC, 0.00::NUMERIC, 'pending', NOW(), v_order.customer_id, v_order.seller_id
    );

    -- 6. Insert invoice items for this category
    FOR v_item IN
      SELECT  
        oi.id AS order_item_id,
        ii.sku,
        ii.product_name,
        p.id AS product_id,
        COALESCE(oi.quantity, 1) AS item_qty,
        COALESCE(oi.unit_price, 0) AS item_unit_price,
        COALESCE(oi.total_price, 0) AS item_total_price,
        COALESCE(oi.jar_per_carton_snapshot, 12) AS jar_per_carton_from_order,
        u.code AS uom_code,
        COALESCE(pc.name, 'Uncategorized') AS cat_name
      FROM order_items oi
      LEFT JOIN inventory_items ii ON oi.inventory_item_id = ii.id
      LEFT JOIN products p ON ii.sku = p.sku OR ii.product_name = p.product_name
      LEFT JOIN product_categories pc ON p.category_id = pc.id
      LEFT JOIN uoms u ON oi.order_uom_id = u.id
      WHERE oi.order_id = p_order_id
        AND COALESCE(pc.name, 'Uncategorized') = v_category.category_name
    LOOP
      -- Get the correct pack size from product_uom_conversions
      v_product_id := v_item.product_id;
      IF v_product_id IS NOT NULL THEN
        v_pack_size := get_pack_size_for_uom(v_product_id, COALESCE(v_item.uom_code, 'CARTON'));
      ELSE
        v_pack_size := COALESCE(v_item.jar_per_carton_from_order, 12);
      END IF;

      DECLARE
        v_line_subtotal NUMERIC(12,2) := COALESCE(v_item.item_total_price, 0);
        v_line_gst NUMERIC(12,2) := ROUND(COALESCE(v_item.item_total_price, 0) * COALESCE(v_gst_rate, 5.00) / 100, 2);
        v_line_total NUMERIC(12,2) := COALESCE(v_item.item_total_price, 0) + ROUND(COALESCE(v_item.item_total_price, 0) * COALESCE(v_gst_rate, 5.00) / 100, 2);
      BEGIN
        INSERT INTO invoice_items (
          id, invoice_id, order_item_id, sku, product_name,
          hsn_sac, mrp, cartons, jar_per_carton, pcs_per_jar, qty_pcs,
          jar_price, carton_price, line_subtotal,
          gst_percent, gst_line_amount, line_total, uom_code, created_at
        ) VALUES (
          gen_random_uuid(),
          v_invoice_id,
          v_item.order_item_id,
          COALESCE(v_item.sku, 'UNKNOWN'),
          COALESCE(v_item.product_name, 'Unknown Product'),
          '',
          0,
          v_item.item_qty,
          v_pack_size,
          1,
          v_item.item_qty * v_pack_size,
          COALESCE(v_item.item_unit_price / NULLIF(v_pack_size, 0), 0),
          COALESCE(v_item.item_unit_price, 0),
          v_line_subtotal,
          COALESCE(v_gst_rate, 5.00),
          v_line_gst,
          v_line_total,
          COALESCE(v_item.uom_code, 'CARTON'),
          NOW()
        );

        v_subtotal := COALESCE(v_subtotal, 0) + COALESCE(v_line_subtotal, 0);
      END;
    END LOOP;

    -- 7. Update invoice totals
    v_subtotal := COALESCE(v_subtotal, 0);
    v_gst_amount := ROUND(COALESCE(v_subtotal, 0) * COALESCE(v_gst_rate, 5.00) / 100, 2);
    v_total_amount := COALESCE(v_subtotal, 0) + COALESCE(v_gst_amount, 0);

    UPDATE invoices
    SET subtotal = COALESCE(v_subtotal, 0),
        gst_amount = COALESCE(v_gst_amount, 0),
        total_amount = COALESCE(v_total_amount, 0)
    WHERE id = v_invoice_id;

    v_invoices_created := v_invoices_created + 1;
    v_result_invoices := v_result_invoices || jsonb_build_object(
      'invoice_id', v_invoice_id,
      'invoice_number', v_invoice_number,
      'category_name', v_category.category_name,
      'gst_rate', v_gst_rate,
      'subtotal', v_subtotal,
      'gst_amount', v_gst_amount,
      'total_amount', v_total_amount
    );
  END LOOP;

  -- 8. Update order status
  UPDATE orders 
  SET invoice_status = 'invoiced',
      updated_at = NOW()
  WHERE id = p_order_id;

  -- 9. Return result
  RETURN json_build_object(
    'success', true,
    'order_id', p_order_id,
    'invoices_count', v_invoices_created,
    'invoices', v_result_invoices
  );
END;
$$;

DROP FUNCTION IF EXISTS public.generate_invoice_for_order(uuid);
CREATE OR REPLACE FUNCTION public.generate_invoice_for_order(p_order_id uuid) RETURNS json
LANGUAGE plpgsql SECURITY DEFINER
AS $$
DECLARE
   -- Simplified fallback just in case, mapping customer and seller
   v_seller UUID;
   v_customer UUID;
BEGIN
   SELECT seller_id, customer_id INTO v_seller, v_customer FROM orders WHERE id = p_order_id;
   -- Just pass to the primary function as fallback protection
   RETURN generate_invoices_by_category(p_order_id);
END;
$$;


-- 7. Add customer_id and seller_id to SQL Views
CREATE OR REPLACE VIEW public.v_customer_invoices AS
SELECT
  i.id AS invoice_id,
  i.invoice_number,
  i.created_at::DATE AS invoice_date,
  i.order_id,
  o.order_number,
  i.customer_id,
  i.seller_id,
  i.category_name,
  i.subtotal,
  i.gst_amount,
  i.total_amount,
  i.paid_amount,
  GREATEST(0, (COALESCE(i.total_amount, 0) - COALESCE(i.paid_amount, 0))) AS balance_due,
  i.status AS invoice_status,
  i.payment_status,
  o.dispatch_status
FROM public.invoices i
LEFT JOIN public.orders o ON i.order_id = o.id
ORDER BY i.created_at DESC;


-- 8. Add customer_id and seller_id to v_invoice_register View
DROP VIEW IF EXISTS public.v_invoice_register;
CREATE OR REPLACE VIEW public.v_invoice_register AS
 WITH order_totals AS (
         SELECT invoices.order_id,
            sum(COALESCE(invoices.total_amount, (0)::numeric)) AS order_total
           FROM public.invoices
          GROUP BY invoices.order_id
        ), order_payments_sum AS (
         SELECT order_payments.order_id,
            COALESCE(sum(order_payments.amount), (0)::numeric) AS total_paid
           FROM public.order_payments
          GROUP BY order_payments.order_id
        ), invoice_proportional_payments AS (
         SELECT i_1.id AS invoice_id,
                CASE
                    WHEN (COALESCE(ot.order_total, (0)::numeric) > (0)::numeric) THEN round(((COALESCE(ops.total_paid, (0)::numeric) * COALESCE(i_1.total_amount, (0)::numeric)) / ot.order_total), 2)
                    ELSE (0)::numeric
                END AS paid_amount
           FROM ((public.invoices i_1
             LEFT JOIN order_totals ot ON ((i_1.order_id = ot.order_id)))
             LEFT JOIN order_payments_sum ops ON ((ops.order_id = i_1.order_id)))
        )
 SELECT i.id AS invoice_id,
    i.invoice_number,
    (i.created_at)::date AS invoice_date,
    i.order_id,
    o.order_number,
    i.customer_id,
    i.seller_id,
    o.customer_name,
    o.customer_level_snapshot,
    o.price_list_id,
    pl.name AS price_list_name,
    COALESCE(i.subtotal, (0)::numeric) AS subtotal_taxable,
    COALESCE(i.discount_type, 'NONE'::text) AS discount_type,
    COALESCE(i.discount_value, (0)::numeric) AS discount_value,
    COALESCE(i.discount_amount, (0)::numeric) AS discount_amount,
    (COALESCE(i.subtotal, (0)::numeric) - COALESCE(i.discount_amount, (0)::numeric)) AS taxable_after_discount,
    COALESCE(i.gst_amount, (0)::numeric) AS gst_amount,
    COALESCE(i.total_amount, (0)::numeric) AS grand_total,
    COALESCE(ipp.paid_amount, (0)::numeric) AS paid_amount,
    GREATEST((0)::numeric, (COALESCE(i.total_amount, (0)::numeric) - COALESCE(ipp.paid_amount, (0)::numeric))) AS balance_due,
    COALESCE(i.status, 'pending'::text) AS invoice_status,
        CASE
            WHEN (COALESCE(ipp.paid_amount, (0)::numeric) >= COALESCE(i.total_amount, (0)::numeric)) THEN 'paid'::text
            WHEN (COALESCE(ipp.paid_amount, (0)::numeric) > (0)::numeric) THEN 'partial'::text
            ELSE 'unpaid'::text
        END AS payment_status,
    COALESCE(o.dispatch_status, 'pending'::text) AS dispatch_status,
    i.created_at
   FROM (((public.invoices i
     LEFT JOIN public.orders o ON ((i.order_id = o.id)))
     LEFT JOIN public.price_lists pl ON ((o.price_list_id = pl.id)))
     LEFT JOIN invoice_proportional_payments ipp ON ((ipp.invoice_id = i.id)))
  ORDER BY i.created_at DESC;


-- 9. Add customer_id and seller_id to v_order_invoices View
DROP VIEW IF EXISTS public.v_order_invoices;
CREATE OR REPLACE VIEW public.v_order_invoices AS
 SELECT i.id AS invoice_id,
    i.invoice_number,
    i.order_id,
    i.customer_id,
    i.seller_id,
    o.order_number,
    o.customer_name,
    i.category_name,
    COALESCE(i.gst_rate, 5.00) AS gst_rate,
    i.subtotal,
    COALESCE(i.discount_amount, (0)::numeric) AS discount_amount,
    i.gst_amount,
    i.total_amount,
    i.status,
    i.created_at
   FROM (public.invoices i
     LEFT JOIN public.orders o ON ((i.order_id = o.id)))
  ORDER BY i.created_at DESC;


-- 10. Remove auto-seller trigger — seller_id is now explicitly chosen at order time
-- The customer picks who to place the order with (which parent/seller) when creating the order.
-- parent_id on customers table is kept as optional/informational but NOT used for order routing.
DROP TRIGGER IF EXISTS trigger_set_order_seller_id ON public.orders;
DROP FUNCTION IF EXISTS public.set_order_seller_id();


-- 11. Row Level Security Update for App Order Ecosystem
-- Enable customers to view orders where they are the buyer or the seller
ALTER TABLE public.orders ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Customers can read their own or received orders" ON public.orders;
CREATE POLICY "Customers can read their own or received orders" ON public.orders
FOR SELECT USING (
    EXISTS (
        SELECT 1 FROM public.profiles
        WHERE profiles.id = auth.uid() AND profiles.role = 'customer'
        AND (orders.customer_id = profiles.customer_id OR orders.seller_id = profiles.customer_id)
    )
);

-- Enable customers to place new draft orders natively
DROP POLICY IF EXISTS "Customers can create orders natively" ON public.orders;
CREATE POLICY "Customers can create orders natively" ON public.orders
FOR INSERT WITH CHECK (
    EXISTS (
        SELECT 1 FROM public.profiles
        WHERE profiles.id = auth.uid() AND profiles.role = 'customer'
        AND orders.customer_id = profiles.customer_id
    )
);

-- Enable customers to view their order items
ALTER TABLE public.order_items ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Customers can read their order items" ON public.order_items;
CREATE POLICY "Customers can read their order items" ON public.order_items
FOR SELECT USING (
    EXISTS (
        SELECT 1 FROM public.orders o
        JOIN public.profiles p ON p.id = auth.uid()
        WHERE o.id = order_items.order_id 
        AND p.role = 'customer'
        AND (o.customer_id = p.customer_id OR o.seller_id = p.customer_id)
    )
);

-- Enable customers to securely insert their order items
DROP POLICY IF EXISTS "Customers can insert their order items" ON public.order_items;
CREATE POLICY "Customers can insert their order items" ON public.order_items
FOR INSERT WITH CHECK (
    EXISTS (
        SELECT 1 FROM public.orders o
        JOIN public.profiles p ON p.id = auth.uid()
        WHERE o.id = order_items.order_id 
        AND p.role = 'customer'
        AND o.customer_id = p.customer_id
    )
);
