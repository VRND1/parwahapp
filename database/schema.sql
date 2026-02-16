
\restrict 1JaL3eV0nGwNta75qqL55HdlyVmnIm4dKYqmgqg6tyCBFQceSuGEEnII2G1BvBj


SET statement_timeout = 0;
SET lock_timeout = 0;
SET idle_in_transaction_session_timeout = 0;
SET transaction_timeout = 0;
SET client_encoding = 'UTF8';
SET standard_conforming_strings = on;
SELECT pg_catalog.set_config('search_path', '', false);
SET check_function_bodies = false;
SET xmloption = content;
SET client_min_messages = warning;
SET row_security = off;


COMMENT ON SCHEMA "public" IS 'standard public schema';



CREATE EXTENSION IF NOT EXISTS "pg_graphql" WITH SCHEMA "graphql";






CREATE EXTENSION IF NOT EXISTS "pg_stat_statements" WITH SCHEMA "extensions";






CREATE EXTENSION IF NOT EXISTS "pgcrypto" WITH SCHEMA "extensions";






CREATE EXTENSION IF NOT EXISTS "supabase_vault" WITH SCHEMA "vault";






CREATE EXTENSION IF NOT EXISTS "uuid-ossp" WITH SCHEMA "extensions";






CREATE TYPE "public"."app_role" AS ENUM (
    'superadmin',
    'finance_admin',
    'operations_admin',
    'mis_admin',
    'readonly_admin',
    'customer'
);


ALTER TYPE "public"."app_role" OWNER TO "postgres";


CREATE TYPE "public"."inventory_transaction_type" AS ENUM (
    'inward',
    'outward',
    'adjustment'
);


ALTER TYPE "public"."inventory_transaction_type" OWNER TO "postgres";


CREATE TYPE "public"."order_status" AS ENUM (
    'draft',
    'confirmed',
    'processing',
    'completed',
    'cancelled'
);


ALTER TYPE "public"."order_status" OWNER TO "postgres";


CREATE OR REPLACE FUNCTION "public"."add_order_item_priced"("p_order_id" "uuid", "p_inventory_item_id" "uuid", "p_quantity" integer) RETURNS json
    LANGUAGE "plpgsql" SECURITY DEFINER
    AS $$
DECLARE
  v_order RECORD;
  v_inventory RECORD;
  v_product RECORD;
  v_unit_price NUMERIC(12,2) := 0;
  v_total_price NUMERIC(12,2);
  v_order_item_id UUID;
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

  IF v_product.id IS NOT NULL THEN
    IF v_order.price_list_id IS NOT NULL THEN
      SELECT base_price INTO v_unit_price
      FROM price_list_items
      WHERE price_list_id = v_order.price_list_id AND product_id = v_product.id
        AND base_price IS NOT NULL AND base_price > 0;
    END IF;

    IF v_unit_price IS NULL OR v_unit_price = 0 THEN
      SELECT base_price INTO v_unit_price
      FROM price_list_items
      WHERE product_id = v_product.id AND base_price IS NOT NULL AND base_price > 0
      LIMIT 1;
    END IF;

    IF v_unit_price IS NULL OR v_unit_price = 0 THEN
      v_unit_price := COALESCE(v_product.mrp, 1);
    END IF;
  END IF;

  IF v_unit_price IS NULL OR v_unit_price = 0 THEN
    v_unit_price := 1;
  END IF;

  v_total_price := v_unit_price * p_quantity;
  v_order_item_id := gen_random_uuid();
  
  -- NO total_price in INSERT
  INSERT INTO order_items (
    id, order_id, inventory_item_id, quantity, unit_price, created_at
  ) VALUES (
    v_order_item_id, p_order_id, p_inventory_item_id, p_quantity, v_unit_price, NOW()
  );

  UPDATE orders
  SET total_amount = COALESCE(total_amount, 0) + v_total_price,
      updated_at = NOW()
  WHERE id = p_order_id;

  RETURN json_build_object(
    'success', true,
    'order_item_id', v_order_item_id,
    'unit_price', v_unit_price,
    'total_price', v_total_price
  );
END;
$$;


ALTER FUNCTION "public"."add_order_item_priced"("p_order_id" "uuid", "p_inventory_item_id" "uuid", "p_quantity" integer) OWNER TO "postgres";


CREATE OR REPLACE FUNCTION "public"."add_order_item_priced_v2"("p_order_id" "uuid", "p_product_sku" "text", "p_order_uom_code" "text", "p_order_qty" numeric) RETURNS json
    LANGUAGE "plpgsql" SECURITY DEFINER
    AS $$
DECLARE
  v_order RECORD;
  v_product RECORD;
  v_inventory_item_id UUID;
  v_uom_id UUID;
  
  v_price_list_id UUID;
  v_pli_id UUID;
  v_price_uom_id UUID;
  
  v_unit_price NUMERIC(12,2) := 0;
  v_base_price NUMERIC(12,2) := 0;
  
  v_pack_size INTEGER := 1;
  v_conversion_factor NUMERIC := 1;
  
  v_order_item_id UUID;
BEGIN
  -- 1. Get Order
  SELECT o.*, c.customer_level 
  INTO v_order
  FROM orders o
  LEFT JOIN customers c ON o.customer_id = c.id
  WHERE o.id = p_order_id;

  IF v_order.id IS NULL THEN RAISE EXCEPTION 'Order % not found', p_order_id; END IF;

  -- 2. Validate Product
  SELECT * INTO v_product FROM products WHERE sku = p_product_sku;
  IF v_product.id IS NULL THEN RAISE EXCEPTION 'Product SKU % not found', p_product_sku; END IF;

  -- 3. Get/Create Inventory
  SELECT id INTO v_inventory_item_id FROM inventory_items WHERE sku = p_product_sku;
  IF v_inventory_item_id IS NULL THEN
    INSERT INTO inventory_items (id, sku, product_name, current_stock, unit)
    VALUES (gen_random_uuid(), p_product_sku, v_product.product_name, 0, 'PCS')
    RETURNING id INTO v_inventory_item_id;
  END IF;

  -- 4. Get Order UOM
  SELECT id INTO v_uom_id FROM uoms WHERE UPPER(code) = UPPER(p_order_uom_code);
  IF v_uom_id IS NULL THEN
    SELECT id INTO v_uom_id FROM uoms WHERE UPPER(code) = 'CARTON';
  END IF;

  -- 5. PRICING LOGIC (UOM Recursive + Level)
  v_price_list_id := v_order.price_list_id;
  IF v_price_list_id IS NULL THEN
     SELECT id INTO v_price_list_id FROM price_lists WHERE name LIKE '%8%' LIMIT 1;
  END IF;

  SELECT id, price_uom_id, base_price INTO v_pli_id, v_price_uom_id, v_base_price
  FROM price_list_items WHERE price_list_id = v_price_list_id AND product_id = v_product.id LIMIT 1;

  IF v_pli_id IS NOT NULL THEN
    IF v_order.customer_level IS NOT NULL THEN
      SELECT landed_price INTO v_unit_price FROM price_list_item_levels
      WHERE price_list_item_id = v_pli_id AND LOWER(customer_level) = LOWER(v_order.customer_level) LIMIT 1;
    END IF;
    IF v_unit_price IS NULL OR v_unit_price = 0 THEN v_unit_price := v_base_price; END IF;
  END IF;

  IF (v_unit_price IS NULL OR v_unit_price = 0) AND v_product.mrp IS NOT NULL THEN
     v_unit_price := ROUND(v_product.mrp * 0.92, 2);
  END IF;
  IF v_unit_price IS NULL THEN v_unit_price := 0; END IF;

  -- Recursive Conversion (Walk the Chain)
  IF v_uom_id IS NOT NULL AND v_price_uom_id IS NOT NULL AND v_uom_id <> v_price_uom_id THEN
    WITH RECURSIVE conversion_path AS (
        SELECT to_uom_id, COALESCE(conversion_factor, multiplier) as factor
        FROM product_uom_conversions WHERE product_id = v_product.id AND from_uom_id = v_uom_id
        UNION ALL
        SELECT puc.to_uom_id, cp.factor * COALESCE(puc.conversion_factor, puc.multiplier)
        FROM product_uom_conversions puc JOIN conversion_path cp ON puc.from_uom_id = cp.to_uom_id
        WHERE puc.product_id = v_product.id
    )
    SELECT factor INTO v_conversion_factor FROM conversion_path WHERE to_uom_id = v_price_uom_id LIMIT 1;
    
    IF v_conversion_factor IS NOT NULL AND v_conversion_factor > 1 THEN
       v_unit_price := v_unit_price * v_conversion_factor;
    END IF;
  END IF;

  -- 6. Pack Size
  SELECT COALESCE(conversion_factor, multiplier, 1)::INTEGER INTO v_pack_size
  FROM product_uom_conversions WHERE product_id = v_product.id AND from_uom_id = v_uom_id LIMIT 1;
  IF v_pack_size IS NULL OR v_pack_size = 0 THEN v_pack_size := 1; END IF;

  -- 7. Insert Order Item
  v_order_item_id := gen_random_uuid();
  
  INSERT INTO order_items (
    id, order_id, inventory_item_id, quantity, unit_price,
    order_uom_id, jar_per_carton_snapshot, created_at
  ) VALUES (
    v_order_item_id, p_order_id, v_inventory_item_id, 
    p_order_qty::INTEGER, v_unit_price, v_uom_id, v_pack_size, NOW()
  );

  -- 8. UPDATE ORDER TOTAL (RECALCULATE FROM SUM)
  -- This fixes the double-counting bug. Even if a trigger runs, this resets it to the correct sum.
  UPDATE orders
  SET total_amount = (
      SELECT COALESCE(SUM(unit_price * quantity), 0)
      FROM order_items
      WHERE order_id = p_order_id
  ),
  updated_at = NOW()
  WHERE id = p_order_id;

  RETURN json_build_object(
    'success', true,
    'order_item_id', v_order_item_id,
    'product_name', v_product.product_name,
    'unit_price', v_unit_price,
    'pack_size', v_pack_size,
    'message', 'Total recalculated successfully'
  );
END;
$$;


ALTER FUNCTION "public"."add_order_item_priced_v2"("p_order_id" "uuid", "p_product_sku" "text", "p_order_uom_code" "text", "p_order_qty" numeric) OWNER TO "postgres";


CREATE OR REPLACE FUNCTION "public"."add_payment"("p_order_id" "uuid", "p_invoice_id" "uuid", "p_amount" numeric, "p_payment_mode" "text", "p_reference_no" "text" DEFAULT NULL::"text", "p_notes" "text" DEFAULT NULL::"text") RETURNS "uuid"
    LANGUAGE "plpgsql"
    AS $$
declare
    v_order_total numeric;
    v_paid_amount numeric;
    v_remaining numeric;
    v_payment_id uuid;
begin
    -- 1. Validate order
    select total_amount, paid_amount
    into v_order_total, v_paid_amount
    from public.orders
    where id = p_order_id;

    if not found then
        raise exception 'Order % not found', p_order_id;
    end if;

    -- 2. Validate amount
    if p_amount <= 0 then
        raise exception 'Payment amount must be greater than zero';
    end if;

    v_remaining := v_order_total - v_paid_amount;

    if p_amount > v_remaining then
        raise exception
            'Payment amount %. Exceeds remaining balance %',
            p_amount, v_remaining;
    end if;

    -- 3. Insert payment
    insert into public.payments (
        order_id,
        invoice_id,
        amount,
        payment_mode,
        reference_no,
        notes,
        created_by
    )
    values (
        p_order_id,
        p_invoice_id,
        p_amount,
        p_payment_mode,
        p_reference_no,
        p_notes,
        auth.uid()
    )
    returning id into v_payment_id;

    return v_payment_id;
end;
$$;


ALTER FUNCTION "public"."add_payment"("p_order_id" "uuid", "p_invoice_id" "uuid", "p_amount" numeric, "p_payment_mode" "text", "p_reference_no" "text", "p_notes" "text") OWNER TO "postgres";


CREATE OR REPLACE FUNCTION "public"."add_payment"("p_order_id" "uuid", "p_invoice_id" "uuid", "p_amount" numeric, "p_payment_mode" "text", "p_reference_no" "text", "p_notes" "text", "p_created_by" "uuid") RETURNS "uuid"
    LANGUAGE "plpgsql" SECURITY DEFINER
    AS $$
declare
    v_order_total numeric;
    v_paid_amount numeric;
    v_remaining numeric;
    v_payment_id uuid;
    v_created_by uuid;
begin
    -- pick created_by: auth user first, else explicit admin/testing user
    v_created_by := coalesce(auth.uid(), p_created_by);

    if v_created_by is null then
        raise exception 'created_by is required (auth.uid() is null and p_created_by is null)';
    end if;

    -- 1. Validate order
    select total_amount, paid_amount
    into v_order_total, v_paid_amount
    from public.orders
    where id = p_order_id;

    if not found then
        raise exception 'Order % not found', p_order_id;
    end if;

    -- 2. Validate amount
    if p_amount <= 0 then
        raise exception 'Payment amount must be greater than zero';
    end if;

    v_remaining := v_order_total - v_paid_amount;

    if p_amount > v_remaining then
        raise exception
            'Payment amount %. Exceeds remaining balance %',
            p_amount, v_remaining;
    end if;

    -- 3. Insert payment
    insert into public.payments (
        order_id,
        invoice_id,
        amount,
        payment_mode,
        reference_no,
        notes,
        created_by
    )
    values (
        p_order_id,
        p_invoice_id,
        p_amount,
        p_payment_mode,
        p_reference_no,
        p_notes,
        v_created_by
    )
    returning id into v_payment_id;

    return v_payment_id;
end;
$$;


ALTER FUNCTION "public"."add_payment"("p_order_id" "uuid", "p_invoice_id" "uuid", "p_amount" numeric, "p_payment_mode" "text", "p_reference_no" "text", "p_notes" "text", "p_created_by" "uuid") OWNER TO "postgres";


CREATE OR REPLACE FUNCTION "public"."cancel_order"("p_order_id" "uuid", "p_reason" "text") RETURNS "void"
    LANGUAGE "plpgsql" SECURITY DEFINER
    SET "search_path" TO 'public'
    AS $$
DECLARE
  v_actor uuid;
  v_status order_status;
  v_dispatch_status text;
  v_has_active_dispatch boolean;
BEGIN
  v_actor := auth.uid();
  IF v_actor IS NULL THEN
    RAISE EXCEPTION 'Not authenticated';
  END IF;

  -- Role authorization (DB-enforced)
  IF NOT EXISTS (
    SELECT 1
    FROM public.profiles p
    WHERE p.id = v_actor
      AND p.role IN ('superadmin','operations_admin')
      AND COALESCE(p.status, 'active') = 'active'
  ) THEN
    RAISE EXCEPTION 'Not authorized to cancel order';
  END IF;

  -- Lock order row
  SELECT o.status, o.dispatch_status
  INTO v_status, v_dispatch_status
  FROM public.orders o
  WHERE o.id = p_order_id
  FOR UPDATE;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Order not found: %', p_order_id;
  END IF;

  -- Block if already cancelled or completed
  IF v_status = 'cancelled'::order_status THEN
    RAISE EXCEPTION 'Order already cancelled';
  END IF;

  IF v_status = 'completed'::order_status THEN
    RAISE EXCEPTION 'Completed orders cannot be cancelled';
  END IF;

  -- Block cancel if any non-reversed dispatch exists
  SELECT EXISTS (
    SELECT 1
    FROM public.order_dispatches od
    WHERE od.order_id = p_order_id
      AND COALESCE(od.is_reversed, false) = false
  )
  INTO v_has_active_dispatch;

  IF v_has_active_dispatch THEN
    RAISE EXCEPTION 'Cannot cancel: order has active dispatches. Reverse dispatch first.';
  END IF;

  -- Also block if dispatch_status indicates any dispatch (extra safety)
  IF v_dispatch_status IS NOT NULL AND v_dispatch_status <> 'not_dispatched' THEN
    RAISE EXCEPTION 'Cannot cancel: dispatch_status is %, must be not_dispatched', v_dispatch_status;
  END IF;

  -- Cancel order with audit
  UPDATE public.orders
  SET status = 'cancelled'::order_status,
      cancelled_at = now(),
      cancelled_by = v_actor,
      cancel_reason = NULLIF(trim(p_reason), ''),
      updated_at = now()
  WHERE id = p_order_id;

END;
$$;


ALTER FUNCTION "public"."cancel_order"("p_order_id" "uuid", "p_reason" "text") OWNER TO "postgres";


CREATE OR REPLACE FUNCTION "public"."generate_invoice_for_order"("p_order_id" "uuid") RETURNS "uuid"
    LANGUAGE "plpgsql" SECURITY DEFINER
    AS $$
declare
  v_invoice_id uuid;
  v_invoice_number text;
  v_items_count int;
begin
  -- 1) Check if invoice already exists for this order
  select id into v_invoice_id
  from public.invoices
  where order_id = p_order_id;

  if v_invoice_id is not null then
    select count(*) into v_items_count
    from public.invoice_items
    where invoice_id = v_invoice_id;

    -- 🔧 PATCH: if items exist, just recalc totals (discount + GST)
    if v_items_count > 0 then
      perform public.recalc_invoice_totals(v_invoice_id);

      update public.orders
      set invoice_id = v_invoice_id,
          invoice_status = 'invoiced'
      where id = p_order_id;

      return v_invoice_id;
    end if;
  else
    -- 2) Create invoice header
    v_invoice_number := public.next_invoice_number();

    insert into public.invoices (invoice_number, order_id)
    values (v_invoice_number, p_order_id)
    returning id into v_invoice_id;
  end if;

  -- 3) Generate invoice items (only when missing)
  insert into public.invoice_items (
    invoice_id,
    order_item_id,
    sku,
    product_name,
    hsn_sac,
    mrp,
    cartons,
    jar_per_carton,
    pcs_per_jar,
    qty_pcs,
    jar_price,
    carton_price,
    line_subtotal,
    gst_percent,
    gst_line_amount,
    line_total
  )
  select
    v_invoice_id,
    oi.id,
    ii.sku,
    ii.product_name,
    p.hsn_sac,
    p.mrp,
    oi.quantity::numeric as cartons,
    oi.jar_per_carton_snapshot,
    oi.pcs_per_jar_snapshot,
    (oi.quantity::numeric * coalesce(oi.jar_per_carton_snapshot,0) * coalesce(oi.pcs_per_jar_snapshot,0)) as qty_pcs,
    case
      when oi.jar_per_carton_snapshot is not null and oi.jar_per_carton_snapshot > 0
      then round(oi.unit_price / oi.jar_per_carton_snapshot, 2)
      else null
    end as jar_price,
    oi.unit_price as carton_price,
    round(oi.unit_price * oi.quantity::numeric, 2) as line_subtotal,
    coalesce(p.gst_percent,0)::numeric as gst_percent,
    round((oi.unit_price * oi.quantity::numeric) * (coalesce(p.gst_percent,0)::numeric/100), 2) as gst_line_amount,
    round((oi.unit_price * oi.quantity::numeric) +
          ((oi.unit_price * oi.quantity::numeric) * (coalesce(p.gst_percent,0)::numeric/100)), 2) as line_total
  from public.order_items oi
  join public.inventory_items ii on ii.id = oi.inventory_item_id
  left join public.products p on p.sku = ii.sku
  where oi.order_id = p_order_id;

  -- 4) Always recalc totals (handles discount + GST)
  perform public.recalc_invoice_totals(v_invoice_id);

  -- 5) Mark order invoiced + link invoice
  update public.orders
  set invoice_id = v_invoice_id,
      invoice_status = 'invoiced'
  where id = p_order_id;

  return v_invoice_id;
end;
$$;


ALTER FUNCTION "public"."generate_invoice_for_order"("p_order_id" "uuid") OWNER TO "postgres";


CREATE OR REPLACE FUNCTION "public"."generate_invoices_by_category"("p_order_id" "uuid") RETURNS json
    LANGUAGE "plpgsql" SECURITY DEFINER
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
  SELECT o.id, o.customer_name, o.customer_id, o.price_list_id, o.invoice_status,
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

    -- 5. Create the invoice record
    INSERT INTO invoices (
      id, invoice_number, order_id, category_name, gst_rate,
      subtotal, gst_amount, total_amount, status, created_at
    ) VALUES (
      v_invoice_id, v_invoice_number, p_order_id, v_category.category_name, v_gst_rate,
      0.00::NUMERIC, 0.00::NUMERIC, 0.00::NUMERIC, 'pending', NOW()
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
      
      -- Calculate line values with NULL protection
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
          '',  -- hsn_sac (fetched separately in frontend)
          0,   -- mrp (fetched separately in frontend)
          v_item.item_qty,
          v_pack_size,  -- Use the correctly fetched pack size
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

    -- Track created invoices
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


ALTER FUNCTION "public"."generate_invoices_by_category"("p_order_id" "uuid") OWNER TO "postgres";


COMMENT ON FUNCTION "public"."generate_invoices_by_category"("p_order_id" "uuid") IS 'Generates separate invoices per product category with correct pack sizes. 18% GST for batteries/hair dye, 5% for others.';



CREATE OR REPLACE FUNCTION "public"."generate_order_number"() RETURNS "text"
    LANGUAGE "plpgsql"
    AS $$
DECLARE
  seq INT;
BEGIN
  seq := nextval('order_number_seq');
  RETURN 'ORD-' || LPAD(seq::TEXT, 6, '0');
END;
$$;


ALTER FUNCTION "public"."generate_order_number"() OWNER TO "postgres";


CREATE OR REPLACE FUNCTION "public"."generate_receipt_number"() RETURNS "text"
    LANGUAGE "plpgsql"
    AS $$
DECLARE
    v_next_val INTEGER;
BEGIN
    SELECT nextval('receipt_no_seq') INTO v_next_val;
    RETURN 'RCPT-' || LPAD(v_next_val::TEXT, 4, '0');
END;
$$;


ALTER FUNCTION "public"."generate_receipt_number"() OWNER TO "postgres";


CREATE OR REPLACE FUNCTION "public"."get_customer_outstanding"("p_customer_id" "uuid") RETURNS numeric
    LANGUAGE "plpgsql"
    AS $$
DECLARE
    v_total_invoiced NUMERIC := 0;
    v_total_paid NUMERIC := 0;
BEGIN
    -- Total invoiced amount for this customer
    SELECT COALESCE(SUM(i.total_amount), 0)
    INTO v_total_invoiced
    FROM invoices i
    JOIN orders o ON i.order_id = o.id
    WHERE o.customer_id = p_customer_id
    AND i.status != 'cancelled';
    
    -- Total paid (only POSTED payments)
    SELECT COALESCE(SUM(op.amount), 0)
    INTO v_total_paid
    FROM order_payments op
    JOIN orders o ON op.order_id = o.id
    WHERE o.customer_id = p_customer_id
    AND op.status = 'POSTED';
    
    RETURN v_total_invoiced - v_total_paid;
END;
$$;


ALTER FUNCTION "public"."get_customer_outstanding"("p_customer_id" "uuid") OWNER TO "postgres";


CREATE OR REPLACE FUNCTION "public"."get_gst_rate_for_category"("p_category_name" "text") RETURNS numeric
    LANGUAGE "plpgsql" IMMUTABLE
    AS $$
BEGIN
  -- 18% GST for Batteries and Hair Dye
  IF p_category_name IS NOT NULL AND (
     LOWER(p_category_name) LIKE '%batter%' OR 
     LOWER(p_category_name) LIKE '%hair%' OR 
     LOWER(p_category_name) LIKE '%dye%'
  ) THEN
    RETURN 18.00;
  END IF;
  
  -- 5% GST for everything else (Confectionery, Toothbrush, etc.)
  RETURN 5.00;
END;
$$;


ALTER FUNCTION "public"."get_gst_rate_for_category"("p_category_name" "text") OWNER TO "postgres";


CREATE OR REPLACE FUNCTION "public"."get_pack_size_for_uom"("p_product_id" "uuid", "p_uom_code" "text") RETURNS integer
    LANGUAGE "plpgsql" STABLE
    AS $$
DECLARE
  v_from_uom_id UUID;
  v_to_uom_id UUID;
  v_conversion_factor NUMERIC;
  v_category_name TEXT;
BEGIN
  -- Get from_uom_id (the current UOM)
  SELECT id INTO v_from_uom_id 
  FROM uoms 
  WHERE UPPER(code) = UPPER(p_uom_code);
  
  IF v_from_uom_id IS NULL THEN
    RETURN 12; -- Default fallback
  END IF;
  
  -- Get the product's category to determine the UOM hierarchy
  SELECT pc.name INTO v_category_name
  FROM products p
  LEFT JOIN product_categories pc ON p.category_id = pc.id
  WHERE p.id = p_product_id;
  
  -- Determine the "to" UOM based on category and current UOM
  -- Batteries: CARTON -> BOX -> SHEET -> PCS
  -- Hair Dye: CARTON -> BOX -> PCS
  -- Confectionery: CARTON -> JAR -> PCS
  -- Toothbrush: CARTON -> BOX -> PCS
  
  IF v_category_name IS NOT NULL AND LOWER(v_category_name) LIKE '%batter%' THEN
    -- Batteries hierarchy
    SELECT id INTO v_to_uom_id FROM uoms WHERE UPPER(code) = CASE UPPER(p_uom_code)
      WHEN 'CARTON' THEN 'BOX'
      WHEN 'BOX' THEN 'SHEET'
      WHEN 'SHEET' THEN 'PCS'
      ELSE 'PCS'
    END;
  ELSIF v_category_name IS NOT NULL AND (LOWER(v_category_name) LIKE '%hair%' OR LOWER(v_category_name) LIKE '%dye%') THEN
    -- Hair Dye hierarchy
    SELECT id INTO v_to_uom_id FROM uoms WHERE UPPER(code) = CASE UPPER(p_uom_code)
      WHEN 'CARTON' THEN 'BOX'
      WHEN 'BOX' THEN 'PCS'
      ELSE 'PCS'
    END;
  ELSIF v_category_name IS NOT NULL AND (LOWER(v_category_name) LIKE '%toothbrush%' OR LOWER(v_category_name) LIKE '%banat%' OR LOWER(v_category_name) LIKE '%oral%') THEN
    -- Toothbrush hierarchy
    SELECT id INTO v_to_uom_id FROM uoms WHERE UPPER(code) = CASE UPPER(p_uom_code)
      WHEN 'CARTON' THEN 'BOX'
      WHEN 'BOX' THEN 'PCS'
      ELSE 'PCS'
    END;
  ELSE
    -- Confectionery (default) hierarchy
    SELECT id INTO v_to_uom_id FROM uoms WHERE UPPER(code) = CASE UPPER(p_uom_code)
      WHEN 'CARTON' THEN 'JAR'
      WHEN 'JAR' THEN 'PCS'
      ELSE 'PCS'
    END;
  END IF;
  
  IF v_to_uom_id IS NULL THEN
    RETURN 12; -- Default fallback
  END IF;
  
  -- Try to get conversion factor from product_uom_conversions
  SELECT conversion_factor INTO v_conversion_factor
  FROM product_uom_conversions
  WHERE product_id = p_product_id
    AND from_uom_id = v_from_uom_id
    AND to_uom_id = v_to_uom_id;
  
  -- If not found, try reverse
  IF v_conversion_factor IS NULL THEN
    SELECT 1.0 / NULLIF(conversion_factor, 0) INTO v_conversion_factor
    FROM product_uom_conversions
    WHERE product_id = p_product_id
      AND from_uom_id = v_to_uom_id
      AND to_uom_id = v_from_uom_id;
  END IF;
  
  -- If still null, return default based on category
  IF v_conversion_factor IS NULL OR v_conversion_factor <= 0 THEN
    -- Use sensible defaults based on category
    IF v_category_name IS NOT NULL AND LOWER(v_category_name) LIKE '%batter%' THEN
      RETURN 10; -- Default for batteries
    ELSIF v_category_name IS NOT NULL AND (LOWER(v_category_name) LIKE '%hair%' OR LOWER(v_category_name) LIKE '%dye%') THEN
      IF UPPER(p_uom_code) = 'CARTON' THEN
        RETURN 40; -- 40 boxes per carton
      ELSE
        RETURN 12; -- 12 pcs per box
      END IF;
    ELSE
      RETURN 12; -- Default for confectionery
    END IF;
  END IF;
  
  RETURN ROUND(v_conversion_factor)::INTEGER;
END;
$$;


ALTER FUNCTION "public"."get_pack_size_for_uom"("p_product_id" "uuid", "p_uom_code" "text") OWNER TO "postgres";


COMMENT ON FUNCTION "public"."get_pack_size_for_uom"("p_product_id" "uuid", "p_uom_code" "text") IS 'Gets the correct pack size (conversion factor) for a product based on its UOM and category hierarchy';



CREATE OR REPLACE FUNCTION "public"."handle_inventory_on_dispatch"() RETURNS "trigger"
    LANGUAGE "plpgsql"
    AS $$
DECLARE
  v_order_total_qty integer;
  v_new_dispatched_qty integer;
BEGIN
  UPDATE public.inventory_items
  SET quantity = quantity - NEW.quantity
  WHERE id = NEW.inventory_item_id;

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


ALTER FUNCTION "public"."handle_inventory_on_dispatch"() OWNER TO "postgres";


CREATE OR REPLACE FUNCTION "public"."handle_new_user"() RETURNS "trigger"
    LANGUAGE "plpgsql" SECURITY DEFINER
    AS $$
begin
  insert into public.profiles (id, full_name, role, status)
  values (
    new.id,
    coalesce(new.raw_user_meta_data->>'full_name', ''),
    'readonly_admin',
    'active'
  )
  on conflict (id) do nothing;

  return new;
end;
$$;


ALTER FUNCTION "public"."handle_new_user"() OWNER TO "postgres";


CREATE OR REPLACE FUNCTION "public"."is_admin_role"() RETURNS boolean
    LANGUAGE "sql" STABLE
    AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.profiles p
    WHERE p.id = auth.uid()
      AND p.status = 'active'
      AND p.role IN ('superadmin', 'operations_admin')
  );
$$;


ALTER FUNCTION "public"."is_admin_role"() OWNER TO "postgres";


CREATE OR REPLACE FUNCTION "public"."is_superadmin"("uid" "uuid") RETURNS boolean
    LANGUAGE "sql" STABLE
    AS $$
  select exists (
    select 1
    from public.profiles p
    where p.id = uid
      and p.role = 'superadmin'
      and p.status = 'active'
  );
$$;


ALTER FUNCTION "public"."is_superadmin"("uid" "uuid") OWNER TO "postgres";


CREATE OR REPLACE FUNCTION "public"."make_sku"("prefix" "text", "product_name" "text") RETURNS "text"
    LANGUAGE "sql" IMMUTABLE
    AS $$
  select
    upper(prefix) || '-' ||
    upper(
      trim(both '-' from regexp_replace(
        regexp_replace(
          regexp_replace(lower(product_name), '[\(\)\[\]\{\}]', ' ', 'g'),
          '[^a-z0-9]+', '-', 'g'
        ),
        '-+', '-', 'g'
      ))
    );
$$;


ALTER FUNCTION "public"."make_sku"("prefix" "text", "product_name" "text") OWNER TO "postgres";


CREATE OR REPLACE FUNCTION "public"."next_invoice_number"() RETURNS "text"
    LANGUAGE "sql"
    AS $$
  select 'INV-' || lpad(nextval('public.invoice_number_seq')::text, 6, '0');
$$;


ALTER FUNCTION "public"."next_invoice_number"() OWNER TO "postgres";


CREATE OR REPLACE FUNCTION "public"."normalize_gstin"() RETURNS "trigger"
    LANGUAGE "plpgsql"
    AS $$
begin
  if new.gstin is not null then
    new.gstin := upper(trim(new.gstin));
    if new.gstin = '' then
      new.gstin := null;
    end if;
  end if;
  return new;
end;
$$;


ALTER FUNCTION "public"."normalize_gstin"() OWNER TO "postgres";


CREATE OR REPLACE FUNCTION "public"."orders_before_insert_fill_defaults"() RETURNS "trigger"
    LANGUAGE "plpgsql"
    AS $$
declare
  v_customer_name text;
begin
  -- Fill created_by from auth context if not provided
  if new.created_by is null then
    new.created_by := auth.uid();
  end if;

  -- If customer_id is provided, snapshot customer_name from customers
  if new.customer_id is not null then
    select c.name into v_customer_name
    from public.customers c
    where c.id = new.customer_id;

    if v_customer_name is null then
      raise exception 'Invalid customer_id: %', new.customer_id;
    end if;

    -- Fill customer_name if null or empty (keeps your NOT NULL safe)
    if new.customer_name is null or btrim(new.customer_name) = '' then
      new.customer_name := v_customer_name;
    end if;
  end if;

  -- Final guard: customer_name must always be present
  if new.customer_name is null or btrim(new.customer_name) = '' then
    raise exception 'customer_name is required (or provide customer_id)';
  end if;

  return new;
end;
$$;


ALTER FUNCTION "public"."orders_before_insert_fill_defaults"() OWNER TO "postgres";


CREATE OR REPLACE FUNCTION "public"."recalc_invoice_payment"("p_invoice_id" "uuid") RETURNS "void"
    LANGUAGE "plpgsql" SECURITY DEFINER
    AS $$
declare
  v_total numeric;
  v_paid  numeric;
  v_bal   numeric;
  v_status text;
begin
  -- invoice total
  select coalesce(total_amount, 0)
    into v_total
  from public.invoices
  where id = p_invoice_id;

  if not found then
    return;
  end if;

  -- sum of payments linked to this invoice
  select coalesce(sum(amount), 0)
    into v_paid
  from public.payments
  where invoice_id = p_invoice_id;

  v_bal := greatest(v_total - v_paid, 0);

  v_status := case
    when v_paid <= 0 then 'unpaid'
    when v_bal <= 0 then 'paid'
    else 'partial'
  end;

  update public.invoices
  set
    paid_amount = round(v_paid, 2),
    balance_due = round(v_bal, 2),
    payment_status = v_status
  where id = p_invoice_id;
end;
$$;


ALTER FUNCTION "public"."recalc_invoice_payment"("p_invoice_id" "uuid") OWNER TO "postgres";


CREATE OR REPLACE FUNCTION "public"."recalc_invoice_totals"("p_invoice_id" "uuid") RETURNS "void"
    LANGUAGE "plpgsql"
    AS $$
declare
  v_discount_type text;
  v_discount_value numeric;
begin
  select discount_type, discount_value
    into v_discount_type, v_discount_value
  from public.invoices
  where id = p_invoice_id;

  -- Pass through to the real function
  perform public.recalc_invoice_totals(p_invoice_id, v_discount_type, v_discount_value);
end;
$$;


ALTER FUNCTION "public"."recalc_invoice_totals"("p_invoice_id" "uuid") OWNER TO "postgres";


CREATE OR REPLACE FUNCTION "public"."recalc_invoice_totals"("p_invoice_id" "uuid", "p_discount_type" "text", "p_discount_value" numeric) RETURNS json
    LANGUAGE "plpgsql" SECURITY DEFINER
    AS $$
DECLARE
  v_subtotal NUMERIC(12,2);
  v_discount_amount NUMERIC(12,2);
  v_discounted_subtotal NUMERIC(12,2);
  v_gst_rate NUMERIC(5,2);
  v_gst_amount NUMERIC(12,2);
  v_total_amount NUMERIC(12,2);
BEGIN
  -- Validate inputs
  IF p_discount_type NOT IN ('PERCENT', 'AMOUNT') THEN
    RAISE EXCEPTION 'Invalid discount type. Must be PERCENT or AMOUNT.';
  END IF;

  IF p_discount_value < 0 THEN
    RAISE EXCEPTION 'Discount value cannot be negative.';
  END IF;

  -- Get subtotal and GST rate from invoice
  SELECT 
    COALESCE(SUM(ii.line_subtotal), 0),
    COALESCE(i.gst_rate, 5.00)
  INTO v_subtotal, v_gst_rate
  FROM invoices i
  LEFT JOIN invoice_items ii ON ii.invoice_id = i.id
  WHERE i.id = p_invoice_id
  GROUP BY i.id, i.gst_rate;

  IF v_subtotal IS NULL THEN
    -- Fallback to invoice's stored subtotal
    SELECT subtotal, COALESCE(gst_rate, 5.00)
    INTO v_subtotal, v_gst_rate
    FROM invoices WHERE id = p_invoice_id;
  END IF;

  IF v_subtotal IS NULL OR v_subtotal = 0 THEN
    RAISE EXCEPTION 'Invoice not found or has no items.';
  END IF;

  -- Calculate discount
  IF p_discount_type = 'PERCENT' THEN
    IF p_discount_value > 100 THEN
      RAISE EXCEPTION 'Percentage discount cannot exceed 100.';
    END IF;
    v_discount_amount := ROUND(v_subtotal * p_discount_value / 100, 2);
  ELSE
    IF p_discount_value > v_subtotal THEN
      RAISE EXCEPTION 'Fixed discount cannot exceed subtotal of %.', v_subtotal;
    END IF;
    v_discount_amount := ROUND(p_discount_value, 2);
  END IF;

  -- Calculate final amounts
  v_discounted_subtotal := v_subtotal - v_discount_amount;
  v_gst_amount := ROUND(v_discounted_subtotal * v_gst_rate / 100, 2);
  v_total_amount := v_discounted_subtotal + v_gst_amount;

  -- Update invoice
  UPDATE invoices
  SET subtotal = v_subtotal,
      discount_type = p_discount_type,
      discount_value = p_discount_value,
      discount_amount = v_discount_amount,
      gst_amount = v_gst_amount,
      total_amount = v_total_amount,
      updated_at = NOW()
  WHERE id = p_invoice_id;

  RETURN json_build_object(
    'success', true,
    'invoice_id', p_invoice_id,
    'subtotal', v_subtotal,
    'discount_type', p_discount_type,
    'discount_value', p_discount_value,
    'discount_amount', v_discount_amount,
    'discounted_subtotal', v_discounted_subtotal,
    'gst_rate', v_gst_rate,
    'gst_amount', v_gst_amount,
    'total_amount', v_total_amount
  );
END;
$$;


ALTER FUNCTION "public"."recalc_invoice_totals"("p_invoice_id" "uuid", "p_discount_type" "text", "p_discount_value" numeric) OWNER TO "postgres";


CREATE OR REPLACE FUNCTION "public"."recalc_order_payment"("p_order_id" "uuid") RETURNS "void"
    LANGUAGE "plpgsql"
    AS $$
DECLARE
  v_total numeric;
  v_paid  numeric;
BEGIN
  SELECT COALESCE(total_amount, 0) INTO v_total
  FROM public.orders
  WHERE id = p_order_id;

  SELECT COALESCE(SUM(amount), 0) INTO v_paid
  FROM public.order_payments
  WHERE order_id = p_order_id;

  UPDATE public.orders
  SET paid_amount = v_paid,
      payment_status =
        CASE
          WHEN v_total = 0 THEN 'pending'
          WHEN v_paid = 0 THEN 'pending'
          WHEN v_paid < v_total THEN 'partial'
          ELSE 'paid'
        END,
      updated_at = now()
  WHERE id = p_order_id;
END;
$$;


ALTER FUNCTION "public"."recalc_order_payment"("p_order_id" "uuid") OWNER TO "postgres";


CREATE OR REPLACE FUNCTION "public"."recalc_order_payment_from_payments"("p_order_id" "uuid") RETURNS "void"
    LANGUAGE "plpgsql"
    AS $$
declare
    v_paid numeric;
    v_total numeric;
begin
    -- 1. Sum all payments
    select coalesce(sum(amount), 0)
    into v_paid
    from public.payments
    where order_id = p_order_id;

    -- 2. Get order total
    select total_amount
    into v_total
    from public.orders
    where id = p_order_id;

    if not found then
        raise exception 'Order % not found for payment recalculation', p_order_id;
    end if;

    -- 3. Update order
    update public.orders
    set
        paid_amount = v_paid,
        payment_status = case
            when v_paid = 0 then 'unpaid'
            when v_paid < v_total then 'partial'
            else 'paid'
        end,
        updated_at = now()
    where id = p_order_id;
end;
$$;


ALTER FUNCTION "public"."recalc_order_payment_from_payments"("p_order_id" "uuid") OWNER TO "postgres";


CREATE OR REPLACE FUNCTION "public"."recalc_order_totals"("p_order_id" "uuid") RETURNS "void"
    LANGUAGE "plpgsql"
    AS $$
BEGIN
  UPDATE public.orders o
  SET total_amount = COALESCE((
        SELECT SUM(oi.total_price)
        FROM public.order_items oi
        WHERE oi.order_id = p_order_id
      ), 0),
      updated_at = now()
  WHERE o.id = p_order_id;
END;
$$;


ALTER FUNCTION "public"."recalc_order_totals"("p_order_id" "uuid") OWNER TO "postgres";


CREATE OR REPLACE FUNCTION "public"."recalculate_order_paid_amount"() RETURNS "trigger"
    LANGUAGE "plpgsql"
    AS $$
DECLARE
  total_paid NUMERIC(12,2);
BEGIN
  SELECT COALESCE(SUM(amount), 0)
  INTO total_paid
  FROM public.order_payments
  WHERE order_id = NEW.order_id;

  UPDATE public.orders
  SET paid_amount = total_paid
  WHERE id = NEW.order_id;

  RETURN NEW;
END;
$$;


ALTER FUNCTION "public"."recalculate_order_paid_amount"() OWNER TO "postgres";


CREATE OR REPLACE FUNCTION "public"."record_payment_with_receipt"("p_order_id" "uuid", "p_amount" numeric, "p_payment_mode" "text", "p_reference_note" "text" DEFAULT NULL::"text", "p_remarks" "text" DEFAULT NULL::"text", "p_payment_date" "date" DEFAULT CURRENT_DATE) RETURNS json
    LANGUAGE "plpgsql" SECURITY DEFINER
    AS $$
DECLARE
    v_payment_id UUID;
    v_receipt_no TEXT;
    v_customer_id UUID;
    v_balance_before NUMERIC;
    v_balance_after NUMERIC;
    v_remaining_amount NUMERIC := p_amount;
    v_invoice RECORD;
    v_allocate_amount NUMERIC;
BEGIN
    -- Get customer_id from order
    SELECT customer_id INTO v_customer_id
    FROM orders WHERE id = p_order_id;
    
    IF v_customer_id IS NULL THEN
        RAISE EXCEPTION 'Order not found or has no customer';
    END IF;
    
    -- Calculate balance BEFORE this payment
    v_balance_before := get_customer_outstanding(v_customer_id);
    
    -- Calculate balance AFTER this payment
    v_balance_after := v_balance_before - p_amount;
    
    -- Insert payment record (trigger will generate receipt_no)
    INSERT INTO order_payments (
        order_id, amount, payment_mode, reference_note, remarks,
        payment_date, balance_after_receipt, created_by, status
    ) VALUES (
        p_order_id, p_amount, p_payment_mode, p_reference_note, p_remarks,
        p_payment_date, v_balance_after, auth.uid(), 'POSTED'
    )
    RETURNING id, receipt_no INTO v_payment_id, v_receipt_no;
    
    -- Auto-allocate to unpaid/partially paid invoices (FIFO - oldest first)
    FOR v_invoice IN 
        SELECT 
            i.id AS invoice_id,
            i.total_amount,
            COALESCE(SUM(pa.allocated_amount), 0) AS already_paid,
            i.total_amount - COALESCE(SUM(pa.allocated_amount), 0) AS due_amount
        FROM invoices i
        LEFT JOIN payment_allocations pa ON i.id = pa.invoice_id
        LEFT JOIN order_payments op ON pa.payment_id = op.id AND op.status = 'POSTED'
        WHERE i.order_id = p_order_id
        AND i.status != 'cancelled'
        GROUP BY i.id, i.total_amount, i.created_at
        HAVING i.total_amount - COALESCE(SUM(pa.allocated_amount), 0) > 0
        ORDER BY i.created_at ASC
    LOOP
        EXIT WHEN v_remaining_amount <= 0;
        
        -- Calculate how much to allocate to this invoice
        v_allocate_amount := LEAST(v_remaining_amount, v_invoice.due_amount);
        
        -- Insert allocation
        INSERT INTO payment_allocations (payment_id, invoice_id, allocated_amount)
        VALUES (v_payment_id, v_invoice.invoice_id, v_allocate_amount);
        
        -- Update invoice paid_amount
        UPDATE invoices 
        SET paid_amount = COALESCE(paid_amount, 0) + v_allocate_amount,
            payment_status = CASE 
                WHEN COALESCE(paid_amount, 0) + v_allocate_amount >= total_amount THEN 'paid'
                ELSE 'partial'
            END
        WHERE id = v_invoice.invoice_id;
        
        v_remaining_amount := v_remaining_amount - v_allocate_amount;
    END LOOP;
    
    RETURN json_build_object(
        'success', true,
        'payment_id', v_payment_id,
        'receipt_no', v_receipt_no,
        'amount', p_amount,
        'balance_before', v_balance_before,
        'balance_after', v_balance_after
    );
END;
$$;


ALTER FUNCTION "public"."record_payment_with_receipt"("p_order_id" "uuid", "p_amount" numeric, "p_payment_mode" "text", "p_reference_note" "text", "p_remarks" "text", "p_payment_date" "date") OWNER TO "postgres";


CREATE OR REPLACE FUNCTION "public"."reverse_dispatch"("p_dispatch_id" "uuid", "p_reason" "text") RETURNS "void"
    LANGUAGE "plpgsql" SECURITY DEFINER
    SET "search_path" TO 'public'
    AS $$
DECLARE
  v_order_id uuid;
  v_inventory_item_id uuid;
  v_qty integer;

  v_total_order_qty integer;
  v_net_dispatched_qty integer;

  v_actor uuid;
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

  -- Restore inventory
  UPDATE public.inventory_items
  SET quantity = quantity + v_qty,
      updated_at = now()
  WHERE id = v_inventory_item_id;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Inventory item not found: %', v_inventory_item_id;
  END IF;

  -- Mark dispatch reversed (audit)
  UPDATE public.order_dispatches
  SET is_reversed = true,
      reversed_at = now(),
      reversed_reason = NULLIF(trim(p_reason), ''),
      reversed_by = v_actor
  WHERE id = p_dispatch_id;

  -- Compute total ordered quantity
  SELECT COALESCE(SUM(oi.quantity), 0)
  INTO v_total_order_qty
  FROM public.order_items oi
  WHERE oi.order_id = v_order_id;

  -- Compute net dispatched quantity (only non-reversed dispatch rows)
  SELECT COALESCE(SUM(od.quantity), 0)
  INTO v_net_dispatched_qty
  FROM public.order_dispatches od
  WHERE od.order_id = v_order_id
    AND COALESCE(od.is_reversed, false) = false;

  -- Update order fields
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


ALTER FUNCTION "public"."reverse_dispatch"("p_dispatch_id" "uuid", "p_reason" "text") OWNER TO "postgres";


CREATE OR REPLACE FUNCTION "public"."set_order_created_by"() RETURNS "trigger"
    LANGUAGE "plpgsql"
    AS $$
begin
  -- Only set created_by if it wasn't provided.
  -- In the real app auth.uid() will be present.
  new.created_by := coalesce(new.created_by, auth.uid());
  return new;
end;
$$;


ALTER FUNCTION "public"."set_order_created_by"() OWNER TO "postgres";


CREATE OR REPLACE FUNCTION "public"."set_order_number"() RETURNS "trigger"
    LANGUAGE "plpgsql"
    AS $$
BEGIN
  IF NEW.order_number IS NULL THEN
    NEW.order_number := generate_order_number();
  END IF;
  RETURN NEW;
END;
$$;


ALTER FUNCTION "public"."set_order_number"() OWNER TO "postgres";


CREATE OR REPLACE FUNCTION "public"."set_order_universal_margin"("p_order_id" "uuid", "p_margin_percent" numeric) RETURNS "void"
    LANGUAGE "plpgsql"
    AS $$
declare
  v_price_list_id uuid;
begin
  if p_margin_percent not in (5, 7, 8) then
    raise exception 'Invalid margin %. Allowed: 5, 7, 8', p_margin_percent;
  end if;

  select id into v_price_list_id
  from public.price_lists
  where name = case
    when p_margin_percent = 5 then 'Universal Price List - 5%'
    when p_margin_percent = 7 then 'Universal Price List - 7%'
    when p_margin_percent = 8 then 'Universal Price List - 8%'
  end
  limit 1;

  if v_price_list_id is null then
    raise exception 'Universal price list not found for margin %', p_margin_percent;
  end if;

  update public.orders
  set price_list_id = v_price_list_id
  where id = p_order_id;

  if not found then
    raise exception 'Order % not found', p_order_id;
  end if;
end;
$$;


ALTER FUNCTION "public"."set_order_universal_margin"("p_order_id" "uuid", "p_margin_percent" numeric) OWNER TO "postgres";


CREATE OR REPLACE FUNCTION "public"."set_payment_created_by"() RETURNS "trigger"
    LANGUAGE "plpgsql"
    AS $$
BEGIN
  IF NEW.created_by IS NULL THEN
    NEW.created_by := auth.uid();
  END IF;
  RETURN NEW;
END;
$$;


ALTER FUNCTION "public"."set_payment_created_by"() OWNER TO "postgres";


CREATE OR REPLACE FUNCTION "public"."set_updated_at"() RETURNS "trigger"
    LANGUAGE "plpgsql"
    AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END $$;


ALTER FUNCTION "public"."set_updated_at"() OWNER TO "postgres";


CREATE OR REPLACE FUNCTION "public"."trg_generate_receipt_no"() RETURNS "trigger"
    LANGUAGE "plpgsql"
    AS $$
BEGIN
    -- Only generate if receipt_no is not already set
    IF NEW.receipt_no IS NULL THEN
        NEW.receipt_no := generate_receipt_number();
    END IF;
    
    -- Set payment_date if not provided
    IF NEW.payment_date IS NULL THEN
        NEW.payment_date := CURRENT_DATE;
    END IF;
    
    -- Set default status
    IF NEW.status IS NULL THEN
        NEW.status := 'POSTED';
    END IF;
    
    RETURN NEW;
END;
$$;


ALTER FUNCTION "public"."trg_generate_receipt_no"() OWNER TO "postgres";


CREATE OR REPLACE FUNCTION "public"."trg_payments_recalc_invoice"() RETURNS "trigger"
    LANGUAGE "plpgsql" SECURITY DEFINER
    AS $$
begin
  -- handle invoice_id changes & deletes safely
  if tg_op = 'DELETE' then
    if old.invoice_id is not null then
      perform public.recalc_invoice_payment(old.invoice_id);
    end if;
    return old;
  end if;

  -- INSERT or UPDATE
  if new.invoice_id is not null then
    perform public.recalc_invoice_payment(new.invoice_id);
  end if;

  -- if invoice_id changed, recalc old too
  if tg_op = 'UPDATE' and old.invoice_id is distinct from new.invoice_id then
    if old.invoice_id is not null then
      perform public.recalc_invoice_payment(old.invoice_id);
    end if;
  end if;

  return new;
end;
$$;


ALTER FUNCTION "public"."trg_payments_recalc_invoice"() OWNER TO "postgres";


CREATE OR REPLACE FUNCTION "public"."trg_recalc_order_payment"() RETURNS "trigger"
    LANGUAGE "plpgsql"
    AS $$
BEGIN
  IF TG_OP IN ('INSERT', 'UPDATE') THEN
    PERFORM public.recalc_order_payment(NEW.order_id);
    RETURN NEW;
  END IF;

  IF TG_OP = 'DELETE' THEN
    PERFORM public.recalc_order_payment(OLD.order_id);
    RETURN OLD;
  END IF;

  RETURN NULL;
END;
$$;


ALTER FUNCTION "public"."trg_recalc_order_payment"() OWNER TO "postgres";


CREATE OR REPLACE FUNCTION "public"."trg_recalc_order_payment_from_payments"() RETURNS "trigger"
    LANGUAGE "plpgsql"
    AS $$
begin
    if (tg_op = 'INSERT') then
        perform public.recalc_order_payment_from_payments(new.order_id);
    elsif (tg_op = 'DELETE') then
        perform public.recalc_order_payment_from_payments(old.order_id);
    end if;

    return null;
end;
$$;


ALTER FUNCTION "public"."trg_recalc_order_payment_from_payments"() OWNER TO "postgres";


CREATE OR REPLACE FUNCTION "public"."trg_recalc_order_totals"() RETURNS "trigger"
    LANGUAGE "plpgsql"
    AS $$
BEGIN
  -- if INSERT or UPDATE, recalc using NEW.order_id
  IF TG_OP IN ('INSERT', 'UPDATE') THEN
    PERFORM public.recalc_order_totals(NEW.order_id);
    RETURN NEW;
  END IF;

  -- if DELETE, recalc using OLD.order_id
  IF TG_OP = 'DELETE' THEN
    PERFORM public.recalc_order_totals(OLD.order_id);
    RETURN OLD;
  END IF;

  RETURN NULL;
END;
$$;


ALTER FUNCTION "public"."trg_recalc_order_totals"() OWNER TO "postgres";


CREATE OR REPLACE FUNCTION "public"."update_dispatch_status"() RETURNS "trigger"
    LANGUAGE "plpgsql"
    AS $$
BEGIN
  IF NEW.dispatched_quantity <= 0 THEN
    NEW.dispatch_status := 'not_dispatched';
  ELSIF NEW.dispatched_quantity < OLD.dispatched_quantity THEN
    NEW.dispatch_status := 'partial';
  ELSE
    NEW.dispatch_status := 'dispatched';
  END IF;

  RETURN NEW;
END;
$$;


ALTER FUNCTION "public"."update_dispatch_status"() OWNER TO "postgres";


CREATE OR REPLACE FUNCTION "public"."update_payment_status"() RETURNS "trigger"
    LANGUAGE "plpgsql"
    AS $$
BEGIN
  IF NEW.paid_amount <= 0 THEN
    NEW.payment_status := 'unpaid';
  ELSIF NEW.paid_amount < NEW.total_amount THEN
    NEW.payment_status := 'partial';
  ELSE
    NEW.payment_status := 'paid';
  END IF;

  RETURN NEW;
END;
$$;


ALTER FUNCTION "public"."update_payment_status"() OWNER TO "postgres";


CREATE OR REPLACE FUNCTION "public"."validate_inventory_before_dispatch"() RETURNS "trigger"
    LANGUAGE "plpgsql"
    AS $$
DECLARE
  available_stock INTEGER;
BEGIN
  SELECT quantity
  INTO available_stock
  FROM public.inventory_items
  WHERE id = NEW.inventory_item_id;

  IF available_stock IS NULL THEN
    RAISE EXCEPTION 'No inventory found for this item';
  END IF;

  IF NEW.quantity > available_stock THEN
    RAISE EXCEPTION
      'Insufficient inventory. Available: %, Requested: %',
      available_stock, NEW.quantity;
  END IF;

  RETURN NEW;
END;
$$;


ALTER FUNCTION "public"."validate_inventory_before_dispatch"() OWNER TO "postgres";


CREATE OR REPLACE FUNCTION "public"."void_receipt"("p_payment_id" "uuid", "p_void_reason" "text") RETURNS json
    LANGUAGE "plpgsql" SECURITY DEFINER
    AS $$
DECLARE
    v_payment RECORD;
    v_customer_id UUID;
    v_allocation RECORD;
BEGIN
    -- Get payment details
    SELECT op.*, o.customer_id
    INTO v_payment
    FROM order_payments op
    JOIN orders o ON op.order_id = o.id
    WHERE op.id = p_payment_id;
    
    IF v_payment IS NULL THEN
        RAISE EXCEPTION 'Payment not found';
    END IF;
    
    IF v_payment.status = 'VOID' THEN
        RAISE EXCEPTION 'Payment is already voided';
    END IF;
    
    v_customer_id := v_payment.customer_id;
    
    -- Reverse all allocations
    FOR v_allocation IN 
        SELECT * FROM payment_allocations WHERE payment_id = p_payment_id
    LOOP
        -- Reduce invoice paid_amount
        UPDATE invoices 
        SET paid_amount = GREATEST(0, COALESCE(paid_amount, 0) - v_allocation.allocated_amount),
            payment_status = CASE 
                WHEN GREATEST(0, COALESCE(paid_amount, 0) - v_allocation.allocated_amount) <= 0 THEN 'pending'
                WHEN GREATEST(0, COALESCE(paid_amount, 0) - v_allocation.allocated_amount) < total_amount THEN 'partial'
                ELSE 'paid'
            END
        WHERE id = v_allocation.invoice_id;
    END LOOP;
    
    -- Delete allocations
    DELETE FROM payment_allocations WHERE payment_id = p_payment_id;
    
    -- Mark payment as VOID
    UPDATE order_payments
    SET status = 'VOID',
        voided_at = NOW(),
        voided_by = auth.uid(),
        void_reason = p_void_reason,
        -- Recalculate balance after void
        balance_after_receipt = get_customer_outstanding(v_customer_id)
    WHERE id = p_payment_id;
    
    RETURN json_build_object(
        'success', true,
        'message', 'Receipt voided successfully',
        'receipt_no', v_payment.receipt_no,
        'voided_amount', v_payment.amount
    );
END;
$$;


ALTER FUNCTION "public"."void_receipt"("p_payment_id" "uuid", "p_void_reason" "text") OWNER TO "postgres";

SET default_tablespace = '';

SET default_table_access_method = "heap";


CREATE TABLE IF NOT EXISTS "public"."cfs" (
    "id" "uuid" DEFAULT "gen_random_uuid"() NOT NULL,
    "state_id" "uuid" NOT NULL,
    "name" "text" NOT NULL,
    "code" "text",
    "contact_name" "text",
    "phone" "text",
    "email" "text",
    "address" "text",
    "status" "text" DEFAULT 'active'::"text" NOT NULL,
    "created_at" timestamp with time zone DEFAULT "now"() NOT NULL
);


ALTER TABLE "public"."cfs" OWNER TO "postgres";


CREATE TABLE IF NOT EXISTS "public"."customer_state_price_lists" (
    "id" "uuid" DEFAULT "gen_random_uuid"() NOT NULL,
    "state_code" "text" NOT NULL,
    "customer_level" "text" NOT NULL,
    "price_list_id" "uuid" NOT NULL,
    "is_active" boolean DEFAULT true NOT NULL,
    "created_at" timestamp with time zone DEFAULT "now"() NOT NULL
);


ALTER TABLE "public"."customer_state_price_lists" OWNER TO "postgres";


CREATE TABLE IF NOT EXISTS "public"."customers" (
    "id" "uuid" DEFAULT "gen_random_uuid"() NOT NULL,
    "name" "text" NOT NULL,
    "phone" "text",
    "address" "text",
    "status" "text" DEFAULT 'active'::"text" NOT NULL,
    "created_at" timestamp with time zone DEFAULT "now"() NOT NULL,
    "updated_at" timestamp with time zone DEFAULT "now"() NOT NULL,
    "customer_level" "text",
    "default_price_list_id" "uuid",
    "gstin" "text",
    "email" "text",
    "auth_user_id" "uuid",
    CONSTRAINT "customers_customer_level_check" CHECK (("customer_level" = ANY (ARRAY['cf'::"text", 'ss'::"text", 'dbr'::"text", 'retailer'::"text"]))),
    CONSTRAINT "customers_gstin_format_check" CHECK ((("gstin" IS NULL) OR ("gstin" ~ '^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z]{1}[0-9A-Z]{1}Z[0-9A-Z]{1}$'::"text")))
);


ALTER TABLE "public"."customers" OWNER TO "postgres";


CREATE TABLE IF NOT EXISTS "public"."distributors" (
    "id" "uuid" DEFAULT "gen_random_uuid"() NOT NULL,
    "super_stockist_id" "uuid" NOT NULL,
    "name" "text" NOT NULL,
    "code" "text",
    "contact_name" "text",
    "phone" "text",
    "email" "text",
    "address" "text",
    "status" "text" DEFAULT 'active'::"text" NOT NULL,
    "created_at" timestamp with time zone DEFAULT "now"() NOT NULL
);


ALTER TABLE "public"."distributors" OWNER TO "postgres";


CREATE TABLE IF NOT EXISTS "public"."inventory_items" (
    "id" "uuid" DEFAULT "gen_random_uuid"() NOT NULL,
    "product_name" "text" NOT NULL,
    "sku" "text" NOT NULL,
    "quantity" integer DEFAULT 0 NOT NULL,
    "created_at" timestamp with time zone DEFAULT "now"() NOT NULL,
    "updated_at" timestamp with time zone DEFAULT "now"() NOT NULL,
    "product_id" "uuid"
);


ALTER TABLE "public"."inventory_items" OWNER TO "postgres";


CREATE TABLE IF NOT EXISTS "public"."inventory_transactions" (
    "id" "uuid" DEFAULT "gen_random_uuid"() NOT NULL,
    "item_id" "uuid" NOT NULL,
    "transaction_type" "public"."inventory_transaction_type" NOT NULL,
    "quantity" integer NOT NULL,
    "reference_order_id" "uuid",
    "created_by" "uuid" NOT NULL,
    "created_at" timestamp with time zone DEFAULT "now"() NOT NULL
);


ALTER TABLE "public"."inventory_transactions" OWNER TO "postgres";


CREATE TABLE IF NOT EXISTS "public"."invoice_items" (
    "id" "uuid" DEFAULT "gen_random_uuid"() NOT NULL,
    "invoice_id" "uuid" NOT NULL,
    "order_item_id" "uuid" NOT NULL,
    "sku" "text" NOT NULL,
    "product_name" "text" NOT NULL,
    "hsn_sac" "text",
    "mrp" numeric,
    "cartons" numeric NOT NULL,
    "jar_per_carton" numeric,
    "pcs_per_jar" numeric,
    "qty_pcs" numeric,
    "jar_price" numeric,
    "carton_price" numeric NOT NULL,
    "line_subtotal" numeric NOT NULL,
    "gst_percent" numeric DEFAULT 0 NOT NULL,
    "gst_line_amount" numeric DEFAULT 0 NOT NULL,
    "line_total" numeric DEFAULT 0 NOT NULL,
    "created_at" timestamp with time zone DEFAULT "now"() NOT NULL,
    "uom_code" "text" DEFAULT 'CARTON'::"text"
);


ALTER TABLE "public"."invoice_items" OWNER TO "postgres";


CREATE SEQUENCE IF NOT EXISTS "public"."invoice_number_seq"
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE "public"."invoice_number_seq" OWNER TO "postgres";


CREATE TABLE IF NOT EXISTS "public"."invoices" (
    "id" "uuid" DEFAULT "gen_random_uuid"() NOT NULL,
    "invoice_number" "text" NOT NULL,
    "order_id" "uuid" NOT NULL,
    "gst_type" "text" DEFAULT 'IGST'::"text" NOT NULL,
    "subtotal" numeric DEFAULT 0 NOT NULL,
    "gst_amount" numeric DEFAULT 0 NOT NULL,
    "total_amount" numeric DEFAULT 0 NOT NULL,
    "status" "text" DEFAULT 'draft'::"text" NOT NULL,
    "created_at" timestamp with time zone DEFAULT "now"() NOT NULL,
    "paid_amount" numeric DEFAULT 0 NOT NULL,
    "balance_due" numeric DEFAULT 0 NOT NULL,
    "payment_status" "text" DEFAULT 'unpaid'::"text" NOT NULL,
    "discount_type" "text",
    "discount_value" numeric,
    "discount_amount" numeric,
    "gst_rate" numeric(5,2) DEFAULT 5.00,
    "category_name" "text",
    "updated_at" timestamp with time zone DEFAULT "now"(),
    CONSTRAINT "invoices_payment_status_check" CHECK (("payment_status" = ANY (ARRAY['unpaid'::"text", 'partial'::"text", 'paid'::"text"])))
);


ALTER TABLE "public"."invoices" OWNER TO "postgres";


CREATE TABLE IF NOT EXISTS "public"."order_dispatches" (
    "id" "uuid" DEFAULT "gen_random_uuid"() NOT NULL,
    "order_id" "uuid" NOT NULL,
    "product_id" "uuid",
    "quantity" integer NOT NULL,
    "dispatched_by" "uuid",
    "created_at" timestamp with time zone DEFAULT "now"(),
    "inventory_item_id" "uuid",
    "is_reversed" boolean DEFAULT false NOT NULL,
    "reversed_at" timestamp with time zone,
    "reversed_reason" "text",
    "reversed_by" "uuid",
    CONSTRAINT "order_dispatches_quantity_check" CHECK (("quantity" > 0)),
    CONSTRAINT "order_dispatches_reversal_audit_check" CHECK (((("is_reversed" = false) AND ("reversed_at" IS NULL) AND ("reversed_by" IS NULL)) OR (("is_reversed" = true) AND ("reversed_at" IS NOT NULL) AND ("reversed_by" IS NOT NULL))))
);


ALTER TABLE "public"."order_dispatches" OWNER TO "postgres";


CREATE TABLE IF NOT EXISTS "public"."order_items" (
    "id" "uuid" DEFAULT "gen_random_uuid"() NOT NULL,
    "order_id" "uuid" NOT NULL,
    "inventory_item_id" "uuid" NOT NULL,
    "quantity" integer NOT NULL,
    "unit_price" numeric(12,2) NOT NULL,
    "total_price" numeric(12,2) GENERATED ALWAYS AS ((("quantity")::numeric * "unit_price")) STORED,
    "created_at" timestamp with time zone DEFAULT "now"(),
    "order_uom_id" "uuid",
    "base_quantity" numeric,
    "pcs_per_jar_snapshot" numeric,
    "jar_per_carton_snapshot" numeric,
    CONSTRAINT "order_items_quantity_check" CHECK (("quantity" > 0)),
    CONSTRAINT "order_items_unit_price_check" CHECK (("unit_price" >= (0)::numeric))
);


ALTER TABLE "public"."order_items" OWNER TO "postgres";


CREATE SEQUENCE IF NOT EXISTS "public"."order_number_seq"
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE "public"."order_number_seq" OWNER TO "postgres";


CREATE TABLE IF NOT EXISTS "public"."order_payments" (
    "id" "uuid" DEFAULT "gen_random_uuid"() NOT NULL,
    "order_id" "uuid" NOT NULL,
    "amount" numeric(12,2) NOT NULL,
    "payment_mode" "text" NOT NULL,
    "reference_note" "text",
    "created_by" "uuid",
    "created_at" timestamp with time zone DEFAULT "now"(),
    "receipt_no" "text",
    "status" "text" DEFAULT 'POSTED'::"text",
    "balance_after_receipt" numeric(12,2),
    "remarks" "text",
    "payment_date" "date" DEFAULT CURRENT_DATE,
    "voided_at" timestamp with time zone,
    "voided_by" "uuid",
    "void_reason" "text",
    CONSTRAINT "order_payments_amount_check" CHECK (("amount" > (0)::numeric)),
    CONSTRAINT "order_payments_payment_mode_check" CHECK (("payment_mode" = ANY (ARRAY['cash'::"text", 'upi'::"text", 'bank_transfer'::"text", 'cheque'::"text"]))),
    CONSTRAINT "order_payments_status_check" CHECK (("status" = ANY (ARRAY['POSTED'::"text", 'VOID'::"text"])))
);


ALTER TABLE "public"."order_payments" OWNER TO "postgres";


CREATE TABLE IF NOT EXISTS "public"."orders" (
    "id" "uuid" DEFAULT "gen_random_uuid"() NOT NULL,
    "order_number" "text" NOT NULL,
    "customer_name" "text" NOT NULL,
    "created_by" "uuid" DEFAULT "auth"."uid"() NOT NULL,
    "status" "public"."order_status" DEFAULT 'draft'::"public"."order_status" NOT NULL,
    "total_amount" numeric(12,2) DEFAULT 0 NOT NULL,
    "created_at" timestamp with time zone DEFAULT "now"() NOT NULL,
    "updated_at" timestamp with time zone DEFAULT "now"() NOT NULL,
    "paid_amount" numeric(12,2) DEFAULT 0 NOT NULL,
    "payment_status" "text" DEFAULT 'unpaid'::"text" NOT NULL,
    "dispatched_quantity" integer DEFAULT 0 NOT NULL,
    "dispatch_status" "text" DEFAULT 'not_dispatched'::"text" NOT NULL,
    "cancelled_at" timestamp with time zone,
    "cancelled_by" "uuid",
    "cancel_reason" "text",
    "customer_id" "uuid",
    "price_list_id" "uuid" DEFAULT 'b7131e5e-e961-4fd3-9b91-046bb1953a5b'::"uuid",
    "customer_level_snapshot" "text",
    "invoice_id" "uuid",
    "invoice_status" "text" DEFAULT 'not_invoiced'::"text" NOT NULL,
    CONSTRAINT "orders_cancel_audit_check" CHECK (((("status" <> 'cancelled'::"public"."order_status") AND ("cancelled_at" IS NULL) AND ("cancelled_by" IS NULL)) OR (("status" = 'cancelled'::"public"."order_status") AND ("cancelled_at" IS NOT NULL) AND ("cancelled_by" IS NOT NULL)))),
    CONSTRAINT "orders_dispatch_status_check" CHECK (("dispatch_status" = ANY (ARRAY['not_dispatched'::"text", 'partial'::"text", 'dispatched'::"text"]))),
    CONSTRAINT "orders_payment_status_check" CHECK (("payment_status" = ANY (ARRAY['unpaid'::"text", 'partial'::"text", 'paid'::"text"])))
);


ALTER TABLE "public"."orders" OWNER TO "postgres";


CREATE OR REPLACE VIEW "public"."orders_with_customer" AS
 SELECT "o"."id",
    "o"."order_number",
    "o"."customer_name",
    "o"."created_by",
    "o"."status",
    "o"."total_amount",
    "o"."created_at",
    "o"."updated_at",
    "o"."paid_amount",
    "o"."payment_status",
    "o"."dispatched_quantity",
    "o"."dispatch_status",
    "o"."cancelled_at",
    "o"."cancelled_by",
    "o"."cancel_reason",
    "o"."customer_id",
    COALESCE("c"."name", "o"."customer_name") AS "customer_display_name",
    "c"."phone" AS "customer_phone"
   FROM ("public"."orders" "o"
     LEFT JOIN "public"."customers" "c" ON (("c"."id" = "o"."customer_id")));


ALTER VIEW "public"."orders_with_customer" OWNER TO "postgres";


CREATE TABLE IF NOT EXISTS "public"."org_memberships" (
    "id" "uuid" DEFAULT "gen_random_uuid"() NOT NULL,
    "user_id" "uuid" NOT NULL,
    "role" "text" NOT NULL,
    "cf_id" "uuid",
    "super_stockist_id" "uuid",
    "distributor_id" "uuid",
    "sr_id" "uuid",
    "is_active" boolean DEFAULT true NOT NULL,
    "created_at" timestamp with time zone DEFAULT "now"() NOT NULL,
    CONSTRAINT "org_memberships_role_check" CHECK (("role" = ANY (ARRAY['SUPER_ADMIN'::"text", 'CF'::"text", 'SS'::"text", 'DISTRIBUTOR'::"text", 'SR'::"text"]))),
    CONSTRAINT "org_memberships_scope_check" CHECK (((("role" = 'SUPER_ADMIN'::"text") AND ("cf_id" IS NULL) AND ("super_stockist_id" IS NULL) AND ("distributor_id" IS NULL) AND ("sr_id" IS NULL)) OR (("role" = 'CF'::"text") AND ("cf_id" IS NOT NULL) AND ("super_stockist_id" IS NULL) AND ("distributor_id" IS NULL) AND ("sr_id" IS NULL)) OR (("role" = 'SS'::"text") AND ("cf_id" IS NULL) AND ("super_stockist_id" IS NOT NULL) AND ("distributor_id" IS NULL) AND ("sr_id" IS NULL)) OR (("role" = 'DISTRIBUTOR'::"text") AND ("cf_id" IS NULL) AND ("super_stockist_id" IS NULL) AND ("distributor_id" IS NOT NULL) AND ("sr_id" IS NULL)) OR (("role" = 'SR'::"text") AND ("cf_id" IS NULL) AND ("super_stockist_id" IS NULL) AND ("distributor_id" IS NULL) AND ("sr_id" IS NOT NULL))))
);


ALTER TABLE "public"."org_memberships" OWNER TO "postgres";


CREATE TABLE IF NOT EXISTS "public"."payment_allocations" (
    "id" "uuid" DEFAULT "gen_random_uuid"() NOT NULL,
    "payment_id" "uuid" NOT NULL,
    "invoice_id" "uuid" NOT NULL,
    "allocated_amount" numeric(12,2) NOT NULL,
    "created_at" timestamp with time zone DEFAULT "now"(),
    CONSTRAINT "payment_allocations_allocated_amount_check" CHECK (("allocated_amount" > (0)::numeric))
);


ALTER TABLE "public"."payment_allocations" OWNER TO "postgres";


CREATE TABLE IF NOT EXISTS "public"."payments" (
    "id" "uuid" DEFAULT "gen_random_uuid"() NOT NULL,
    "order_id" "uuid" NOT NULL,
    "invoice_id" "uuid",
    "amount" numeric NOT NULL,
    "payment_mode" "text" NOT NULL,
    "reference_no" "text",
    "notes" "text",
    "created_by" "uuid" NOT NULL,
    "created_at" timestamp with time zone DEFAULT "now"() NOT NULL,
    CONSTRAINT "payments_amount_check" CHECK (("amount" > (0)::numeric)),
    CONSTRAINT "payments_payment_mode_check" CHECK (("payment_mode" = ANY (ARRAY['cash'::"text", 'upi'::"text", 'bank'::"text", 'cheque'::"text"])))
);


ALTER TABLE "public"."payments" OWNER TO "postgres";


CREATE TABLE IF NOT EXISTS "public"."price_list_item_levels" (
    "id" "uuid" DEFAULT "gen_random_uuid"() NOT NULL,
    "price_list_item_id" "uuid" NOT NULL,
    "customer_level" "text" NOT NULL,
    "landed_price" numeric NOT NULL,
    "margin_percent" numeric,
    "created_at" timestamp with time zone DEFAULT "now"() NOT NULL,
    CONSTRAINT "price_list_item_levels_customer_level_check" CHECK (("customer_level" = ANY (ARRAY['cf'::"text", 'ss'::"text", 'dbr'::"text", 'retailer'::"text"]))),
    CONSTRAINT "price_list_item_levels_landed_price_check" CHECK (("landed_price" >= (0)::numeric)),
    CONSTRAINT "price_list_item_levels_margin_percent_check" CHECK ((("margin_percent" >= (0)::numeric) AND ("margin_percent" <= (100)::numeric)))
);


ALTER TABLE "public"."price_list_item_levels" OWNER TO "postgres";


CREATE TABLE IF NOT EXISTS "public"."price_list_items" (
    "id" "uuid" DEFAULT "gen_random_uuid"() NOT NULL,
    "price_list_id" "uuid" NOT NULL,
    "product_id" "uuid" NOT NULL,
    "price_uom_id" "uuid" NOT NULL,
    "base_price" numeric,
    "gst_amount" numeric,
    "created_at" timestamp with time zone DEFAULT "now"() NOT NULL
);


ALTER TABLE "public"."price_list_items" OWNER TO "postgres";


CREATE TABLE IF NOT EXISTS "public"."price_lists" (
    "id" "uuid" DEFAULT "gen_random_uuid"() NOT NULL,
    "name" "text" NOT NULL,
    "effective_from" "date" DEFAULT CURRENT_DATE NOT NULL,
    "effective_to" "date",
    "is_active" boolean DEFAULT true NOT NULL,
    "created_at" timestamp with time zone DEFAULT "now"() NOT NULL,
    CONSTRAINT "price_lists_check" CHECK ((("effective_to" IS NULL) OR ("effective_to" >= "effective_from")))
);


ALTER TABLE "public"."price_lists" OWNER TO "postgres";


CREATE TABLE IF NOT EXISTS "public"."product_categories" (
    "id" "uuid" DEFAULT "gen_random_uuid"() NOT NULL,
    "name" "text" NOT NULL,
    "is_active" boolean DEFAULT true NOT NULL,
    "created_at" timestamp with time zone DEFAULT "now"() NOT NULL
);


ALTER TABLE "public"."product_categories" OWNER TO "postgres";


CREATE TABLE IF NOT EXISTS "public"."product_uom_conversions" (
    "id" "uuid" DEFAULT "gen_random_uuid"() NOT NULL,
    "product_id" "uuid" NOT NULL,
    "from_uom_id" "uuid" NOT NULL,
    "to_uom_id" "uuid" NOT NULL,
    "multiplier" numeric NOT NULL,
    "created_at" timestamp with time zone DEFAULT "now"() NOT NULL,
    "conversion_factor" numeric(12,4) DEFAULT 1 NOT NULL,
    CONSTRAINT "product_uom_conversions_check" CHECK (("from_uom_id" <> "to_uom_id")),
    CONSTRAINT "product_uom_conversions_multiplier_check" CHECK (("multiplier" > (0)::numeric))
);


ALTER TABLE "public"."product_uom_conversions" OWNER TO "postgres";


CREATE TABLE IF NOT EXISTS "public"."products" (
    "id" "uuid" DEFAULT "gen_random_uuid"() NOT NULL,
    "category_id" "uuid",
    "sku" "text" NOT NULL,
    "product_name" "text" NOT NULL,
    "mrp" numeric,
    "gst_percent" numeric NOT NULL,
    "base_uom_id" "uuid",
    "is_active" boolean DEFAULT true NOT NULL,
    "created_at" timestamp with time zone DEFAULT "now"() NOT NULL,
    "updated_at" timestamp with time zone DEFAULT "now"() NOT NULL,
    "hsn_sac" "text",
    CONSTRAINT "products_gst_percent_check" CHECK ((("gst_percent" >= (0)::numeric) AND ("gst_percent" <= (100)::numeric)))
);


ALTER TABLE "public"."products" OWNER TO "postgres";


CREATE TABLE IF NOT EXISTS "public"."profiles" (
    "id" "uuid" NOT NULL,
    "full_name" "text",
    "role" "public"."app_role" DEFAULT 'readonly_admin'::"public"."app_role" NOT NULL,
    "status" "text" DEFAULT 'active'::"text" NOT NULL,
    "created_at" timestamp with time zone DEFAULT "now"() NOT NULL,
    "updated_at" timestamp with time zone DEFAULT "now"() NOT NULL,
    "must_set_password" boolean DEFAULT true NOT NULL,
    "customer_id" "uuid"
);


ALTER TABLE "public"."profiles" OWNER TO "postgres";


CREATE SEQUENCE IF NOT EXISTS "public"."receipt_no_seq"
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE "public"."receipt_no_seq" OWNER TO "postgres";


CREATE TABLE IF NOT EXISTS "public"."srs" (
    "id" "uuid" DEFAULT "gen_random_uuid"() NOT NULL,
    "cf_id" "uuid" NOT NULL,
    "distributor_id" "uuid" NOT NULL,
    "name" "text" NOT NULL,
    "code" "text",
    "phone" "text",
    "email" "text",
    "status" "text" DEFAULT 'active'::"text" NOT NULL,
    "created_at" timestamp with time zone DEFAULT "now"() NOT NULL
);


ALTER TABLE "public"."srs" OWNER TO "postgres";


CREATE TABLE IF NOT EXISTS "public"."states" (
    "id" "uuid" DEFAULT "gen_random_uuid"() NOT NULL,
    "name" "text" NOT NULL,
    "code" "text",
    "is_active" boolean DEFAULT true NOT NULL,
    "created_at" timestamp with time zone DEFAULT "now"() NOT NULL
);


ALTER TABLE "public"."states" OWNER TO "postgres";


CREATE TABLE IF NOT EXISTS "public"."stg_banat_prices" (
    "model" "text",
    "base_price" numeric,
    "cf_price" numeric,
    "ss_price" numeric,
    "dbr_price" numeric,
    "retail_price" numeric
);


ALTER TABLE "public"."stg_banat_prices" OWNER TO "postgres";


CREATE TABLE IF NOT EXISTS "public"."stg_banat_prices_v2" (
    "sku" "text" NOT NULL,
    "model" "text",
    "price_uom_code" "text" NOT NULL,
    "base_price" numeric,
    "cf_price" numeric,
    "ss_price" numeric,
    "dbr_price" numeric,
    "retail_price" numeric
);


ALTER TABLE "public"."stg_banat_prices_v2" OWNER TO "postgres";


CREATE TABLE IF NOT EXISTS "public"."stg_confectionery_5_margin" (
    "product_name" "text" NOT NULL,
    "mrp" numeric,
    "pcs_per_jar" numeric,
    "jar_per_carton" numeric,
    "base_price" numeric,
    "cf_price" numeric NOT NULL,
    "ss_price" numeric NOT NULL,
    "dbr_price" numeric NOT NULL,
    "retail_price" numeric NOT NULL,
    "created_at" timestamp with time zone DEFAULT "now"() NOT NULL,
    "sku" "text"
);


ALTER TABLE "public"."stg_confectionery_5_margin" OWNER TO "postgres";


CREATE TABLE IF NOT EXISTS "public"."stg_confectionery_7_margin" (
    "product_name" "text" NOT NULL,
    "sku" "text" NOT NULL,
    "price_uom_code" "text" DEFAULT 'JAR'::"text" NOT NULL,
    "cf_price" numeric NOT NULL,
    "ss_price" numeric NOT NULL,
    "dbr_price" numeric NOT NULL,
    "retail_price" numeric NOT NULL,
    "pcs_per_jar" numeric,
    "jar_per_carton" numeric,
    "created_at" timestamp with time zone DEFAULT "now"() NOT NULL
);


ALTER TABLE "public"."stg_confectionery_7_margin" OWNER TO "postgres";


CREATE TABLE IF NOT EXISTS "public"."stg_confectionery_7_margin_raw" (
    "product_name" "text" NOT NULL,
    "base_price" numeric,
    "cf_price" numeric NOT NULL,
    "ss_price" numeric NOT NULL,
    "dbr_price" numeric NOT NULL,
    "retail_price" numeric NOT NULL,
    "pcs_per_jar" numeric,
    "jar_per_cartoon" numeric,
    "created_at" timestamp with time zone DEFAULT "now"() NOT NULL
);


ALTER TABLE "public"."stg_confectionery_7_margin_raw" OWNER TO "postgres";


CREATE TABLE IF NOT EXISTS "public"."stg_confectionery_8_margin" (
    "product_name" "text" NOT NULL,
    "sku" "text" NOT NULL,
    "price_uom_code" "text" DEFAULT 'JAR'::"text" NOT NULL,
    "cf_price" numeric NOT NULL,
    "ss_price" numeric NOT NULL,
    "dbr_price" numeric NOT NULL,
    "retail_price" numeric NOT NULL,
    "pcs_per_jar" numeric,
    "jar_per_carton" numeric,
    "created_at" timestamp with time zone DEFAULT "now"() NOT NULL
);


ALTER TABLE "public"."stg_confectionery_8_margin" OWNER TO "postgres";


CREATE TABLE IF NOT EXISTS "public"."stg_confectionery_8_margin_raw" (
    "product_name" "text" NOT NULL,
    "base_price" numeric,
    "cf_price" numeric NOT NULL,
    "ss_price" numeric NOT NULL,
    "dbr_price" numeric NOT NULL,
    "retail_price" numeric NOT NULL,
    "pcs_per_jar" numeric,
    "jar_per_cartoon" numeric,
    "created_at" timestamp with time zone DEFAULT "now"() NOT NULL
);


ALTER TABLE "public"."stg_confectionery_8_margin_raw" OWNER TO "postgres";


CREATE TABLE IF NOT EXISTS "public"."super_stockists" (
    "id" "uuid" DEFAULT "gen_random_uuid"() NOT NULL,
    "cf_id" "uuid" NOT NULL,
    "name" "text" NOT NULL,
    "code" "text",
    "contact_name" "text",
    "phone" "text",
    "email" "text",
    "address" "text",
    "status" "text" DEFAULT 'active'::"text" NOT NULL,
    "created_at" timestamp with time zone DEFAULT "now"() NOT NULL
);


ALTER TABLE "public"."super_stockists" OWNER TO "postgres";


CREATE TABLE IF NOT EXISTS "public"."uoms" (
    "id" "uuid" DEFAULT "gen_random_uuid"() NOT NULL,
    "code" "text" NOT NULL,
    "name" "text" NOT NULL,
    "created_at" timestamp with time zone DEFAULT "now"() NOT NULL
);


ALTER TABLE "public"."uoms" OWNER TO "postgres";


CREATE OR REPLACE VIEW "public"."v_ageing_buckets_summary" AS
 WITH "order_totals" AS (
         SELECT "invoices"."order_id",
            "sum"(COALESCE("invoices"."total_amount", (0)::numeric)) AS "order_total"
           FROM "public"."invoices"
          GROUP BY "invoices"."order_id"
        ), "order_payments_sum" AS (
         SELECT "order_payments"."order_id",
            COALESCE("sum"("order_payments"."amount"), (0)::numeric) AS "total_paid"
           FROM "public"."order_payments"
          GROUP BY "order_payments"."order_id"
        ), "invoice_proportional_payments" AS (
         SELECT "i"."id" AS "invoice_id",
            "i"."total_amount",
            "i"."created_at",
                CASE
                    WHEN (COALESCE("ot"."order_total", (0)::numeric) > (0)::numeric) THEN "round"(((COALESCE("ops"."total_paid", (0)::numeric) * COALESCE("i"."total_amount", (0)::numeric)) / "ot"."order_total"), 2)
                    ELSE (0)::numeric
                END AS "paid_amount"
           FROM (("public"."invoices" "i"
             LEFT JOIN "order_totals" "ot" ON (("i"."order_id" = "ot"."order_id")))
             LEFT JOIN "order_payments_sum" "ops" ON (("ops"."order_id" = "i"."order_id")))
        ), "buckets" AS (
         SELECT
                CASE
                    WHEN (EXTRACT(day FROM ("now"() - "invoice_proportional_payments"."created_at")) <= (7)::numeric) THEN '0-7'::"text"
                    WHEN (EXTRACT(day FROM ("now"() - "invoice_proportional_payments"."created_at")) <= (15)::numeric) THEN '8-15'::"text"
                    WHEN (EXTRACT(day FROM ("now"() - "invoice_proportional_payments"."created_at")) <= (30)::numeric) THEN '16-30'::"text"
                    WHEN (EXTRACT(day FROM ("now"() - "invoice_proportional_payments"."created_at")) <= (60)::numeric) THEN '31-60'::"text"
                    ELSE '60+'::"text"
                END AS "bucket",
            GREATEST((0)::numeric, (COALESCE("invoice_proportional_payments"."total_amount", (0)::numeric) - "invoice_proportional_payments"."paid_amount")) AS "balance_due"
           FROM "invoice_proportional_payments"
          WHERE ((COALESCE("invoice_proportional_payments"."total_amount", (0)::numeric) - "invoice_proportional_payments"."paid_amount") > (0)::numeric)
        )
 SELECT "bucket",
    "count"(*) AS "invoice_count",
    COALESCE("sum"("balance_due"), (0)::numeric) AS "total_amount"
   FROM "buckets"
  GROUP BY "bucket"
  ORDER BY
        CASE "bucket"
            WHEN '0-7'::"text" THEN 1
            WHEN '8-15'::"text" THEN 2
            WHEN '16-30'::"text" THEN 3
            WHEN '31-60'::"text" THEN 4
            WHEN '60+'::"text" THEN 5
            ELSE NULL::integer
        END;


ALTER VIEW "public"."v_ageing_buckets_summary" OWNER TO "postgres";


CREATE OR REPLACE VIEW "public"."v_customer_ledger" AS
 SELECT "customer_id",
    "customer_name",
    "txn_date",
    "txn_type",
    "ref_no",
    "debit_amount",
    "credit_amount"
   FROM ( SELECT "o"."customer_id",
            "o"."customer_name",
            ("i"."created_at")::"date" AS "txn_date",
            'invoice'::"text" AS "txn_type",
            "i"."invoice_number" AS "ref_no",
            COALESCE("i"."total_amount", (0)::numeric) AS "debit_amount",
            0 AS "credit_amount",
            "i"."created_at" AS "sort_date"
           FROM ("public"."invoices" "i"
             LEFT JOIN "public"."orders" "o" ON (("i"."order_id" = "o"."id")))
          WHERE ("o"."customer_id" IS NOT NULL)
        UNION ALL
         SELECT "o"."customer_id",
            "o"."customer_name",
            ("p"."created_at")::"date" AS "txn_date",
            'payment'::"text" AS "txn_type",
            ("p"."id")::"text" AS "ref_no",
            0 AS "debit_amount",
            COALESCE("p"."amount", (0)::numeric) AS "credit_amount",
            "p"."created_at" AS "sort_date"
           FROM ("public"."order_payments" "p"
             LEFT JOIN "public"."orders" "o" ON (("p"."order_id" = "o"."id")))
          WHERE ("o"."customer_id" IS NOT NULL)) "ledger"
  ORDER BY "customer_id", "txn_date", "sort_date";


ALTER VIEW "public"."v_customer_ledger" OWNER TO "postgres";


CREATE OR REPLACE VIEW "public"."v_dispatch_register" AS
 SELECT "o"."id" AS "order_id",
    "i"."id" AS "invoice_id",
    "i"."invoice_number",
    "o"."customer_id",
    "o"."customer_name",
    "o"."dispatch_status",
    "o"."invoice_status",
    "o"."payment_status",
    "o"."updated_at" AS "dispatch_updated_at",
    "o"."created_at" AS "order_created_at",
    "pl"."id" AS "price_list_id",
    "pl"."name" AS "price_list_name"
   FROM (("public"."orders" "o"
     LEFT JOIN "public"."invoices" "i" ON (("i"."order_id" = "o"."id")))
     LEFT JOIN "public"."price_lists" "pl" ON (("pl"."id" = "o"."price_list_id")))
  WHERE ("o"."dispatch_status" IS NOT NULL);


ALTER VIEW "public"."v_dispatch_register" OWNER TO "postgres";


CREATE OR REPLACE VIEW "public"."v_invoice_register" AS
 WITH "order_totals" AS (
         SELECT "invoices"."order_id",
            "sum"(COALESCE("invoices"."total_amount", (0)::numeric)) AS "order_total"
           FROM "public"."invoices"
          GROUP BY "invoices"."order_id"
        ), "order_payments_sum" AS (
         SELECT "order_payments"."order_id",
            COALESCE("sum"("order_payments"."amount"), (0)::numeric) AS "total_paid"
           FROM "public"."order_payments"
          GROUP BY "order_payments"."order_id"
        ), "invoice_proportional_payments" AS (
         SELECT "i_1"."id" AS "invoice_id",
                CASE
                    WHEN (COALESCE("ot"."order_total", (0)::numeric) > (0)::numeric) THEN "round"(((COALESCE("ops"."total_paid", (0)::numeric) * COALESCE("i_1"."total_amount", (0)::numeric)) / "ot"."order_total"), 2)
                    ELSE (0)::numeric
                END AS "paid_amount"
           FROM (("public"."invoices" "i_1"
             LEFT JOIN "order_totals" "ot" ON (("i_1"."order_id" = "ot"."order_id")))
             LEFT JOIN "order_payments_sum" "ops" ON (("ops"."order_id" = "i_1"."order_id")))
        )
 SELECT "i"."id" AS "invoice_id",
    "i"."invoice_number",
    ("i"."created_at")::"date" AS "invoice_date",
    "i"."order_id",
    "o"."order_number",
    "o"."customer_id",
    "o"."customer_name",
    "o"."customer_level_snapshot",
    "o"."price_list_id",
    "pl"."name" AS "price_list_name",
    COALESCE("i"."subtotal", (0)::numeric) AS "subtotal_taxable",
    COALESCE("i"."discount_type", 'NONE'::"text") AS "discount_type",
    COALESCE("i"."discount_value", (0)::numeric) AS "discount_value",
    COALESCE("i"."discount_amount", (0)::numeric) AS "discount_amount",
    (COALESCE("i"."subtotal", (0)::numeric) - COALESCE("i"."discount_amount", (0)::numeric)) AS "taxable_after_discount",
    COALESCE("i"."gst_amount", (0)::numeric) AS "gst_amount",
    COALESCE("i"."total_amount", (0)::numeric) AS "grand_total",
    COALESCE("ipp"."paid_amount", (0)::numeric) AS "paid_amount",
    GREATEST((0)::numeric, (COALESCE("i"."total_amount", (0)::numeric) - COALESCE("ipp"."paid_amount", (0)::numeric))) AS "balance_due",
    COALESCE("i"."status", 'pending'::"text") AS "invoice_status",
        CASE
            WHEN (COALESCE("ipp"."paid_amount", (0)::numeric) >= COALESCE("i"."total_amount", (0)::numeric)) THEN 'paid'::"text"
            WHEN (COALESCE("ipp"."paid_amount", (0)::numeric) > (0)::numeric) THEN 'partial'::"text"
            ELSE 'unpaid'::"text"
        END AS "payment_status",
    COALESCE("o"."dispatch_status", 'pending'::"text") AS "dispatch_status",
    "i"."created_at"
   FROM ((("public"."invoices" "i"
     LEFT JOIN "public"."orders" "o" ON (("i"."order_id" = "o"."id")))
     LEFT JOIN "public"."price_lists" "pl" ON (("o"."price_list_id" = "pl"."id")))
     LEFT JOIN "invoice_proportional_payments" "ipp" ON (("ipp"."invoice_id" = "i"."id")))
  ORDER BY "i"."created_at" DESC;


ALTER VIEW "public"."v_invoice_register" OWNER TO "postgres";


CREATE OR REPLACE VIEW "public"."v_my_memberships" AS
 SELECT "user_id",
    "role",
    "cf_id",
    "super_stockist_id",
    "distributor_id",
    "sr_id"
   FROM "public"."org_memberships"
  WHERE (("is_active" = true) AND ("user_id" = "auth"."uid"()));


ALTER VIEW "public"."v_my_memberships" OWNER TO "postgres";


CREATE OR REPLACE VIEW "public"."v_order_invoices" AS
 SELECT "i"."id" AS "invoice_id",
    "i"."invoice_number",
    "i"."order_id",
    "o"."order_number",
    "o"."customer_name",
    "i"."category_name",
    COALESCE("i"."gst_rate", 5.00) AS "gst_rate",
    "i"."subtotal",
    COALESCE("i"."discount_amount", (0)::numeric) AS "discount_amount",
    "i"."gst_amount",
    "i"."total_amount",
    "i"."status",
    "i"."created_at"
   FROM ("public"."invoices" "i"
     LEFT JOIN "public"."orders" "o" ON (("i"."order_id" = "o"."id")))
  ORDER BY "i"."created_at" DESC;


ALTER VIEW "public"."v_order_invoices" OWNER TO "postgres";


CREATE OR REPLACE VIEW "public"."v_order_priceable_products" AS
 SELECT "o"."id" AS "order_id",
    "p"."id" AS "product_id",
    "p"."sku",
    "p"."product_name",
    "pc"."name" AS "category_name",
    "u"."code" AS "price_uom"
   FROM (((("public"."orders" "o"
     JOIN "public"."price_list_items" "pli" ON (("pli"."price_list_id" = "o"."price_list_id")))
     JOIN "public"."products" "p" ON (("p"."id" = "pli"."product_id")))
     JOIN "public"."product_categories" "pc" ON (("pc"."id" = "p"."category_id")))
     JOIN "public"."uoms" "u" ON (("u"."id" = "pli"."price_uom_id")))
  WHERE ("p"."is_active" = true);


ALTER VIEW "public"."v_order_priceable_products" OWNER TO "postgres";


CREATE OR REPLACE VIEW "public"."v_outstanding_invoices" AS
 WITH "order_totals" AS (
         SELECT "invoices"."order_id",
            "sum"(COALESCE("invoices"."total_amount", (0)::numeric)) AS "order_total"
           FROM "public"."invoices"
          GROUP BY "invoices"."order_id"
        ), "order_payments_sum" AS (
         SELECT "order_payments"."order_id",
            COALESCE("sum"("order_payments"."amount"), (0)::numeric) AS "total_paid"
           FROM "public"."order_payments"
          GROUP BY "order_payments"."order_id"
        ), "invoice_proportional_payments" AS (
         SELECT "i_1"."id" AS "invoice_id",
                CASE
                    WHEN (COALESCE("ot"."order_total", (0)::numeric) > (0)::numeric) THEN "round"(((COALESCE("ops"."total_paid", (0)::numeric) * COALESCE("i_1"."total_amount", (0)::numeric)) / "ot"."order_total"), 2)
                    ELSE (0)::numeric
                END AS "paid_amount"
           FROM (("public"."invoices" "i_1"
             LEFT JOIN "order_totals" "ot" ON (("i_1"."order_id" = "ot"."order_id")))
             LEFT JOIN "order_payments_sum" "ops" ON (("ops"."order_id" = "i_1"."order_id")))
        )
 SELECT "i"."id" AS "invoice_id",
    "i"."invoice_number",
    ("i"."created_at")::"date" AS "invoice_date",
    "o"."customer_id",
    "o"."customer_name",
    COALESCE("i"."total_amount", (0)::numeric) AS "grand_total",
    COALESCE("ipp"."paid_amount", (0)::numeric) AS "paid_amount",
    GREATEST((0)::numeric, (COALESCE("i"."total_amount", (0)::numeric) - COALESCE("ipp"."paid_amount", (0)::numeric))) AS "balance_due",
    (EXTRACT(day FROM ("now"() - "i"."created_at")))::integer AS "ageing_days",
        CASE
            WHEN (EXTRACT(day FROM ("now"() - "i"."created_at")) <= (7)::numeric) THEN '0-7'::"text"
            WHEN (EXTRACT(day FROM ("now"() - "i"."created_at")) <= (15)::numeric) THEN '8-15'::"text"
            WHEN (EXTRACT(day FROM ("now"() - "i"."created_at")) <= (30)::numeric) THEN '16-30'::"text"
            WHEN (EXTRACT(day FROM ("now"() - "i"."created_at")) <= (60)::numeric) THEN '31-60'::"text"
            ELSE '60+'::"text"
        END AS "ageing_bucket",
        CASE
            WHEN (COALESCE("ipp"."paid_amount", (0)::numeric) >= COALESCE("i"."total_amount", (0)::numeric)) THEN 'paid'::"text"
            WHEN (COALESCE("ipp"."paid_amount", (0)::numeric) > (0)::numeric) THEN 'partial'::"text"
            ELSE 'unpaid'::"text"
        END AS "payment_status"
   FROM (("public"."invoices" "i"
     LEFT JOIN "public"."orders" "o" ON (("i"."order_id" = "o"."id")))
     LEFT JOIN "invoice_proportional_payments" "ipp" ON (("ipp"."invoice_id" = "i"."id")))
  WHERE ((COALESCE("i"."total_amount", (0)::numeric) - COALESCE("ipp"."paid_amount", (0)::numeric)) > (0)::numeric)
  ORDER BY ((EXTRACT(day FROM ("now"() - "i"."created_at")))::integer) DESC, "i"."created_at" DESC;


ALTER VIEW "public"."v_outstanding_invoices" OWNER TO "postgres";


CREATE OR REPLACE VIEW "public"."v_payment_register" AS
 WITH "invoice_allocations" AS (
         SELECT "pa"."payment_id",
            "string_agg"("i"."invoice_number", ', '::"text" ORDER BY "i"."invoice_number") AS "invoice_numbers",
            "count"(DISTINCT "i"."id") AS "invoice_count",
            "sum"("pa"."allocated_amount") AS "total_allocated"
           FROM ("public"."payment_allocations" "pa"
             JOIN "public"."invoices" "i" ON (("pa"."invoice_id" = "i"."id")))
          GROUP BY "pa"."payment_id"
        ), "order_invoices" AS (
         SELECT "invoices"."order_id",
            "string_agg"("invoices"."invoice_number", ', '::"text" ORDER BY "invoices"."invoice_number") AS "invoice_numbers",
            "count"(*) AS "invoice_count"
           FROM "public"."invoices"
          GROUP BY "invoices"."order_id"
        )
 SELECT "op"."id" AS "payment_id",
    "op"."receipt_no",
    COALESCE("op"."payment_date", ("op"."created_at")::"date") AS "payment_date",
    "o"."customer_id",
    COALESCE("o"."customer_name", 'Unknown'::"text") AS "customer_name",
    "op"."order_id",
    COALESCE("o"."order_number", ('ORD-'::"text" || "left"(("op"."order_id")::"text", 6))) AS "order_number",
    COALESCE("ia"."invoice_numbers", "oi"."invoice_numbers") AS "invoice_numbers",
    COALESCE("ia"."invoice_count", "oi"."invoice_count", (0)::bigint) AS "invoice_count",
    "op"."amount" AS "amount_received",
    COALESCE("op"."payment_mode", 'cash'::"text") AS "payment_mode",
    "op"."created_by" AS "entered_by_id",
    COALESCE("p"."full_name", 'System'::"text") AS "entered_by_name",
    "op"."reference_note",
    "op"."remarks",
    COALESCE("op"."status", 'POSTED'::"text") AS "status",
    "op"."voided_at",
    "op"."voided_by",
    "pv"."full_name" AS "voided_by_name",
    "op"."void_reason",
    "op"."balance_after_receipt",
    "op"."created_at"
   FROM ((((("public"."order_payments" "op"
     LEFT JOIN "public"."orders" "o" ON (("op"."order_id" = "o"."id")))
     LEFT JOIN "invoice_allocations" "ia" ON (("op"."id" = "ia"."payment_id")))
     LEFT JOIN "order_invoices" "oi" ON (("op"."order_id" = "oi"."order_id")))
     LEFT JOIN "public"."profiles" "p" ON (("op"."created_by" = "p"."id")))
     LEFT JOIN "public"."profiles" "pv" ON (("op"."voided_by" = "pv"."id")))
  ORDER BY "op"."created_at" DESC;


ALTER VIEW "public"."v_payment_register" OWNER TO "postgres";


CREATE OR REPLACE VIEW "public"."v_product_sales" AS
 SELECT "ii"."sku",
    "ii"."product_name",
    "pc"."name" AS "category_name",
    "sum"(COALESCE("ii"."cartons", (0)::numeric)) AS "total_cartons_sold",
    "sum"(COALESCE("ii"."qty_pcs", (0)::numeric)) AS "total_pcs_sold",
    ("sum"("ii"."line_subtotal"))::numeric(18,2) AS "taxable_total",
    ("sum"("ii"."gst_line_amount"))::numeric(18,2) AS "gst_total",
    ("sum"("ii"."line_total"))::numeric(18,2) AS "grand_total",
    "count"(DISTINCT "ii"."invoice_id") AS "invoices_count"
   FROM (((("public"."invoice_items" "ii"
     JOIN "public"."invoices" "i" ON (("i"."id" = "ii"."invoice_id")))
     JOIN "public"."orders" "o" ON (("o"."id" = "i"."order_id")))
     LEFT JOIN "public"."products" "p" ON (("p"."sku" = "ii"."sku")))
     LEFT JOIN "public"."product_categories" "pc" ON (("pc"."id" = "p"."category_id")))
  WHERE ("o"."invoice_status" = 'invoiced'::"text")
  GROUP BY "ii"."sku", "ii"."product_name", "pc"."name";


ALTER VIEW "public"."v_product_sales" OWNER TO "postgres";


CREATE OR REPLACE VIEW "public"."v_receivables_kpis" AS
 WITH "order_totals" AS (
         SELECT "invoices"."order_id",
            "sum"(COALESCE("invoices"."total_amount", (0)::numeric)) AS "order_total"
           FROM "public"."invoices"
          GROUP BY "invoices"."order_id"
        ), "order_payments_sum" AS (
         SELECT "order_payments"."order_id",
            COALESCE("sum"("order_payments"."amount"), (0)::numeric) AS "total_paid"
           FROM "public"."order_payments"
          GROUP BY "order_payments"."order_id"
        ), "invoice_proportional_payments" AS (
         SELECT "i"."id" AS "invoice_id",
            "i"."total_amount",
            "i"."created_at",
                CASE
                    WHEN (COALESCE("ot"."order_total", (0)::numeric) > (0)::numeric) THEN "round"(((COALESCE("ops"."total_paid", (0)::numeric) * COALESCE("i"."total_amount", (0)::numeric)) / "ot"."order_total"), 2)
                    ELSE (0)::numeric
                END AS "paid_amount"
           FROM (("public"."invoices" "i"
             LEFT JOIN "order_totals" "ot" ON (("i"."order_id" = "ot"."order_id")))
             LEFT JOIN "order_payments_sum" "ops" ON (("ops"."order_id" = "i"."order_id")))
        ), "outstanding" AS (
         SELECT "invoice_proportional_payments"."invoice_id",
            "invoice_proportional_payments"."total_amount",
            "invoice_proportional_payments"."paid_amount",
            GREATEST((0)::numeric, (COALESCE("invoice_proportional_payments"."total_amount", (0)::numeric) - "invoice_proportional_payments"."paid_amount")) AS "balance_due",
            EXTRACT(day FROM ("now"() - "invoice_proportional_payments"."created_at")) AS "ageing_days"
           FROM "invoice_proportional_payments"
          WHERE ((COALESCE("invoice_proportional_payments"."total_amount", (0)::numeric) - "invoice_proportional_payments"."paid_amount") > (0)::numeric)
        )
 SELECT COALESCE("sum"("balance_due"), (0)::numeric) AS "total_outstanding",
    "count"(*) FILTER (WHERE ("paid_amount" = (0)::numeric)) AS "unpaid_count",
    "count"(*) FILTER (WHERE (("paid_amount" > (0)::numeric) AND ("paid_amount" < "total_amount"))) AS "partial_count",
    "round"(COALESCE("avg"("ageing_days"), (0)::numeric), 1) AS "avg_ageing_days"
   FROM "outstanding";


ALTER VIEW "public"."v_receivables_kpis" OWNER TO "postgres";


CREATE OR REPLACE VIEW "public"."v_sales_summary_daily" AS
 SELECT ("i"."created_at")::"date" AS "sales_date",
    "count"(*) AS "invoices_count",
    ("sum"("i"."subtotal"))::numeric(18,2) AS "taxable_total",
    ("sum"("i"."gst_amount"))::numeric(18,2) AS "gst_total",
    ("sum"("i"."total_amount"))::numeric(18,2) AS "grand_total"
   FROM ("public"."invoices" "i"
     JOIN "public"."orders" "o" ON (("o"."id" = "i"."order_id")))
  WHERE ("o"."invoice_status" = 'invoiced'::"text")
  GROUP BY (("i"."created_at")::"date");


ALTER VIEW "public"."v_sales_summary_daily" OWNER TO "postgres";


CREATE OR REPLACE VIEW "public"."v_sales_summary_monthly" AS
 SELECT ("date_trunc"('month'::"text", "i"."created_at"))::"date" AS "sales_month",
    "count"(*) AS "invoices_count",
    ("sum"("i"."subtotal"))::numeric(18,2) AS "taxable_total",
    ("sum"("i"."gst_amount"))::numeric(18,2) AS "gst_total",
    ("sum"("i"."total_amount"))::numeric(18,2) AS "grand_total"
   FROM ("public"."invoices" "i"
     JOIN "public"."orders" "o" ON (("o"."id" = "i"."order_id")))
  WHERE ("o"."invoice_status" = 'invoiced'::"text")
  GROUP BY (("date_trunc"('month'::"text", "i"."created_at"))::"date");


ALTER VIEW "public"."v_sales_summary_monthly" OWNER TO "postgres";


ALTER TABLE ONLY "public"."cfs"
    ADD CONSTRAINT "cfs_code_key" UNIQUE ("code");



ALTER TABLE ONLY "public"."cfs"
    ADD CONSTRAINT "cfs_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."customer_state_price_lists"
    ADD CONSTRAINT "customer_state_price_lists_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."customer_state_price_lists"
    ADD CONSTRAINT "customer_state_price_lists_state_code_customer_level_is_act_key" UNIQUE ("state_code", "customer_level", "is_active");



ALTER TABLE ONLY "public"."customers"
    ADD CONSTRAINT "customers_auth_user_id_key" UNIQUE ("auth_user_id");



ALTER TABLE ONLY "public"."customers"
    ADD CONSTRAINT "customers_email_key" UNIQUE ("email");



ALTER TABLE ONLY "public"."customers"
    ADD CONSTRAINT "customers_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."distributors"
    ADD CONSTRAINT "distributors_code_key" UNIQUE ("code");



ALTER TABLE ONLY "public"."distributors"
    ADD CONSTRAINT "distributors_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."inventory_items"
    ADD CONSTRAINT "inventory_items_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."inventory_items"
    ADD CONSTRAINT "inventory_items_sku_key" UNIQUE ("sku");



ALTER TABLE ONLY "public"."inventory_transactions"
    ADD CONSTRAINT "inventory_transactions_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."invoice_items"
    ADD CONSTRAINT "invoice_items_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."invoices"
    ADD CONSTRAINT "invoices_invoice_number_key" UNIQUE ("invoice_number");



ALTER TABLE ONLY "public"."invoices"
    ADD CONSTRAINT "invoices_pkey" PRIMARY KEY ("id");



ALTER TABLE "public"."order_dispatches"
    ADD CONSTRAINT "order_dispatches_inventory_item_required" CHECK (("inventory_item_id" IS NOT NULL)) NOT VALID;



ALTER TABLE ONLY "public"."order_dispatches"
    ADD CONSTRAINT "order_dispatches_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."order_items"
    ADD CONSTRAINT "order_items_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."order_payments"
    ADD CONSTRAINT "order_payments_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."order_payments"
    ADD CONSTRAINT "order_payments_receipt_no_key" UNIQUE ("receipt_no");



ALTER TABLE ONLY "public"."orders"
    ADD CONSTRAINT "orders_order_number_key" UNIQUE ("order_number");



ALTER TABLE ONLY "public"."orders"
    ADD CONSTRAINT "orders_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."org_memberships"
    ADD CONSTRAINT "org_memberships_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."payment_allocations"
    ADD CONSTRAINT "payment_allocations_payment_id_invoice_id_key" UNIQUE ("payment_id", "invoice_id");



ALTER TABLE ONLY "public"."payment_allocations"
    ADD CONSTRAINT "payment_allocations_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."payments"
    ADD CONSTRAINT "payments_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."price_list_item_levels"
    ADD CONSTRAINT "price_list_item_levels_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."price_list_item_levels"
    ADD CONSTRAINT "price_list_item_levels_price_list_item_id_customer_level_key" UNIQUE ("price_list_item_id", "customer_level");



ALTER TABLE ONLY "public"."price_list_items"
    ADD CONSTRAINT "price_list_items_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."price_list_items"
    ADD CONSTRAINT "price_list_items_price_list_id_product_id_key" UNIQUE ("price_list_id", "product_id");



ALTER TABLE ONLY "public"."price_lists"
    ADD CONSTRAINT "price_lists_name_key" UNIQUE ("name");



ALTER TABLE ONLY "public"."price_lists"
    ADD CONSTRAINT "price_lists_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."product_categories"
    ADD CONSTRAINT "product_categories_name_key" UNIQUE ("name");



ALTER TABLE ONLY "public"."product_categories"
    ADD CONSTRAINT "product_categories_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."product_uom_conversions"
    ADD CONSTRAINT "product_uom_conversions_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."product_uom_conversions"
    ADD CONSTRAINT "product_uom_conversions_product_id_from_uom_id_to_uom_id_key" UNIQUE ("product_id", "from_uom_id", "to_uom_id");



ALTER TABLE ONLY "public"."products"
    ADD CONSTRAINT "products_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."products"
    ADD CONSTRAINT "products_sku_key" UNIQUE ("sku");



ALTER TABLE ONLY "public"."profiles"
    ADD CONSTRAINT "profiles_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."srs"
    ADD CONSTRAINT "srs_code_key" UNIQUE ("code");



ALTER TABLE ONLY "public"."srs"
    ADD CONSTRAINT "srs_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."states"
    ADD CONSTRAINT "states_code_key" UNIQUE ("code");



ALTER TABLE ONLY "public"."states"
    ADD CONSTRAINT "states_name_key" UNIQUE ("name");



ALTER TABLE ONLY "public"."states"
    ADD CONSTRAINT "states_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."super_stockists"
    ADD CONSTRAINT "super_stockists_code_key" UNIQUE ("code");



ALTER TABLE ONLY "public"."super_stockists"
    ADD CONSTRAINT "super_stockists_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."uoms"
    ADD CONSTRAINT "uoms_code_key" UNIQUE ("code");



ALTER TABLE ONLY "public"."uoms"
    ADD CONSTRAINT "uoms_pkey" PRIMARY KEY ("id");



CREATE INDEX "cfs_state_id_idx" ON "public"."cfs" USING "btree" ("state_id");



CREATE INDEX "distributors_ss_id_idx" ON "public"."distributors" USING "btree" ("super_stockist_id");



CREATE INDEX "idx_customers_name" ON "public"."customers" USING "btree" ("name");



CREATE INDEX "idx_invoice_items_invoice_id" ON "public"."invoice_items" USING "btree" ("invoice_id");



CREATE INDEX "idx_order_dispatches_is_reversed" ON "public"."order_dispatches" USING "btree" ("is_reversed");



CREATE INDEX "idx_order_dispatches_order_id_created_at" ON "public"."order_dispatches" USING "btree" ("order_id", "created_at");



CREATE INDEX "idx_orders_customer_id" ON "public"."orders" USING "btree" ("customer_id");



CREATE INDEX "idx_org_memberships_user_active" ON "public"."org_memberships" USING "btree" ("user_id") WHERE "is_active";



CREATE INDEX "idx_payment_allocations_invoice" ON "public"."payment_allocations" USING "btree" ("invoice_id");



CREATE INDEX "idx_payment_allocations_payment" ON "public"."payment_allocations" USING "btree" ("payment_id");



CREATE INDEX "idx_price_levels_item" ON "public"."price_list_item_levels" USING "btree" ("price_list_item_id");



CREATE INDEX "idx_price_list_items_list" ON "public"."price_list_items" USING "btree" ("price_list_id");



CREATE INDEX "idx_price_lists_active_dates" ON "public"."price_lists" USING "btree" ("is_active", "effective_from", "effective_to");



CREATE INDEX "srs_cf_id_idx" ON "public"."srs" USING "btree" ("cf_id");



CREATE INDEX "srs_distributor_id_idx" ON "public"."srs" USING "btree" ("distributor_id");



CREATE INDEX "super_stockists_cf_id_idx" ON "public"."super_stockists" USING "btree" ("cf_id");



CREATE UNIQUE INDEX "ux_stg_conf_7_margin_sku" ON "public"."stg_confectionery_7_margin" USING "btree" ("sku");



CREATE UNIQUE INDEX "ux_stg_conf_8_margin_sku" ON "public"."stg_confectionery_8_margin" USING "btree" ("sku");



CREATE OR REPLACE TRIGGER "profiles_set_updated_at" BEFORE UPDATE ON "public"."profiles" FOR EACH ROW EXECUTE FUNCTION "public"."set_updated_at"();



CREATE OR REPLACE TRIGGER "trg_customers_normalize_gstin" BEFORE INSERT OR UPDATE ON "public"."customers" FOR EACH ROW EXECUTE FUNCTION "public"."normalize_gstin"();



CREATE OR REPLACE TRIGGER "trg_handle_inventory_on_dispatch" AFTER INSERT ON "public"."order_dispatches" FOR EACH ROW EXECUTE FUNCTION "public"."handle_inventory_on_dispatch"();



CREATE OR REPLACE TRIGGER "trg_order_items_recalc_totals" AFTER INSERT OR DELETE OR UPDATE ON "public"."order_items" FOR EACH ROW EXECUTE FUNCTION "public"."trg_recalc_order_totals"();



CREATE OR REPLACE TRIGGER "trg_order_payments_recalc" AFTER INSERT OR DELETE OR UPDATE ON "public"."order_payments" FOR EACH ROW EXECUTE FUNCTION "public"."trg_recalc_order_payment"();



CREATE OR REPLACE TRIGGER "trg_order_payments_receipt_no" BEFORE INSERT ON "public"."order_payments" FOR EACH ROW EXECUTE FUNCTION "public"."trg_generate_receipt_no"();



CREATE OR REPLACE TRIGGER "trg_orders_before_insert_fill_defaults" BEFORE INSERT ON "public"."orders" FOR EACH ROW EXECUTE FUNCTION "public"."orders_before_insert_fill_defaults"();



CREATE OR REPLACE TRIGGER "trg_payments_recalc" AFTER INSERT OR DELETE ON "public"."payments" FOR EACH ROW EXECUTE FUNCTION "public"."trg_recalc_order_payment_from_payments"();



CREATE OR REPLACE TRIGGER "trg_payments_recalc_invoice" AFTER INSERT OR DELETE OR UPDATE ON "public"."payments" FOR EACH ROW EXECUTE FUNCTION "public"."trg_payments_recalc_invoice"();



CREATE OR REPLACE TRIGGER "trg_products_updated_at" BEFORE UPDATE ON "public"."products" FOR EACH ROW EXECUTE FUNCTION "public"."set_updated_at"();



CREATE OR REPLACE TRIGGER "trg_recalculate_paid_amount" AFTER INSERT ON "public"."order_payments" FOR EACH ROW EXECUTE FUNCTION "public"."recalculate_order_paid_amount"();



CREATE OR REPLACE TRIGGER "trg_set_created_by" BEFORE INSERT ON "public"."orders" FOR EACH ROW EXECUTE FUNCTION "public"."set_order_created_by"();



CREATE OR REPLACE TRIGGER "trg_set_order_created_by" BEFORE INSERT ON "public"."orders" FOR EACH ROW EXECUTE FUNCTION "public"."set_order_created_by"();



CREATE OR REPLACE TRIGGER "trg_set_order_number" BEFORE INSERT ON "public"."orders" FOR EACH ROW EXECUTE FUNCTION "public"."set_order_number"();



CREATE OR REPLACE TRIGGER "trg_set_payment_created_by" BEFORE INSERT ON "public"."order_payments" FOR EACH ROW EXECUTE FUNCTION "public"."set_payment_created_by"();



CREATE OR REPLACE TRIGGER "trg_update_dispatch_status" BEFORE UPDATE OF "dispatched_quantity" ON "public"."orders" FOR EACH ROW EXECUTE FUNCTION "public"."update_dispatch_status"();



CREATE OR REPLACE TRIGGER "trg_update_payment_status" BEFORE INSERT OR UPDATE OF "paid_amount", "total_amount" ON "public"."orders" FOR EACH ROW EXECUTE FUNCTION "public"."update_payment_status"();



CREATE OR REPLACE TRIGGER "trg_validate_inventory_before_dispatch" BEFORE INSERT ON "public"."order_dispatches" FOR EACH ROW EXECUTE FUNCTION "public"."validate_inventory_before_dispatch"();



ALTER TABLE ONLY "public"."cfs"
    ADD CONSTRAINT "cfs_state_id_fkey" FOREIGN KEY ("state_id") REFERENCES "public"."states"("id");



ALTER TABLE ONLY "public"."customer_state_price_lists"
    ADD CONSTRAINT "customer_state_price_lists_price_list_id_fkey" FOREIGN KEY ("price_list_id") REFERENCES "public"."price_lists"("id") ON DELETE RESTRICT;



ALTER TABLE ONLY "public"."customers"
    ADD CONSTRAINT "customers_default_price_list_fk" FOREIGN KEY ("default_price_list_id") REFERENCES "public"."price_lists"("id") ON DELETE SET NULL;



ALTER TABLE ONLY "public"."distributors"
    ADD CONSTRAINT "distributors_super_stockist_id_fkey" FOREIGN KEY ("super_stockist_id") REFERENCES "public"."super_stockists"("id");



ALTER TABLE ONLY "public"."inventory_transactions"
    ADD CONSTRAINT "inventory_transactions_created_by_fkey" FOREIGN KEY ("created_by") REFERENCES "auth"."users"("id");



ALTER TABLE ONLY "public"."inventory_transactions"
    ADD CONSTRAINT "inventory_transactions_item_id_fkey" FOREIGN KEY ("item_id") REFERENCES "public"."inventory_items"("id") ON DELETE CASCADE;



ALTER TABLE ONLY "public"."inventory_transactions"
    ADD CONSTRAINT "inventory_transactions_reference_order_id_fkey" FOREIGN KEY ("reference_order_id") REFERENCES "public"."orders"("id");



ALTER TABLE ONLY "public"."invoice_items"
    ADD CONSTRAINT "invoice_items_invoice_id_fkey" FOREIGN KEY ("invoice_id") REFERENCES "public"."invoices"("id") ON DELETE CASCADE;



ALTER TABLE ONLY "public"."invoice_items"
    ADD CONSTRAINT "invoice_items_order_item_id_fkey" FOREIGN KEY ("order_item_id") REFERENCES "public"."order_items"("id") ON DELETE RESTRICT;



ALTER TABLE ONLY "public"."invoices"
    ADD CONSTRAINT "invoices_order_id_fkey" FOREIGN KEY ("order_id") REFERENCES "public"."orders"("id") ON DELETE CASCADE;



ALTER TABLE ONLY "public"."order_dispatches"
    ADD CONSTRAINT "order_dispatches_dispatched_by_fkey" FOREIGN KEY ("dispatched_by") REFERENCES "public"."profiles"("id");



ALTER TABLE ONLY "public"."order_dispatches"
    ADD CONSTRAINT "order_dispatches_inventory_item_id_fkey" FOREIGN KEY ("inventory_item_id") REFERENCES "public"."inventory_items"("id");



ALTER TABLE ONLY "public"."order_dispatches"
    ADD CONSTRAINT "order_dispatches_order_id_fkey" FOREIGN KEY ("order_id") REFERENCES "public"."orders"("id") ON DELETE CASCADE;



ALTER TABLE ONLY "public"."order_items"
    ADD CONSTRAINT "order_items_inventory_item_id_fkey" FOREIGN KEY ("inventory_item_id") REFERENCES "public"."inventory_items"("id");



ALTER TABLE ONLY "public"."order_items"
    ADD CONSTRAINT "order_items_order_id_fkey" FOREIGN KEY ("order_id") REFERENCES "public"."orders"("id") ON DELETE CASCADE;



ALTER TABLE ONLY "public"."order_payments"
    ADD CONSTRAINT "order_payments_created_by_fkey" FOREIGN KEY ("created_by") REFERENCES "public"."profiles"("id");



ALTER TABLE ONLY "public"."order_payments"
    ADD CONSTRAINT "order_payments_order_id_fkey" FOREIGN KEY ("order_id") REFERENCES "public"."orders"("id") ON DELETE CASCADE;



ALTER TABLE ONLY "public"."order_payments"
    ADD CONSTRAINT "order_payments_voided_by_fkey" FOREIGN KEY ("voided_by") REFERENCES "auth"."users"("id");



ALTER TABLE ONLY "public"."orders"
    ADD CONSTRAINT "orders_created_by_fkey" FOREIGN KEY ("created_by") REFERENCES "auth"."users"("id");



ALTER TABLE ONLY "public"."orders"
    ADD CONSTRAINT "orders_customer_id_fkey" FOREIGN KEY ("customer_id") REFERENCES "public"."customers"("id") ON DELETE SET NULL;



ALTER TABLE ONLY "public"."orders"
    ADD CONSTRAINT "orders_invoice_id_fkey" FOREIGN KEY ("invoice_id") REFERENCES "public"."invoices"("id");



ALTER TABLE ONLY "public"."orders"
    ADD CONSTRAINT "orders_price_list_fk" FOREIGN KEY ("price_list_id") REFERENCES "public"."price_lists"("id") ON DELETE RESTRICT;



ALTER TABLE ONLY "public"."org_memberships"
    ADD CONSTRAINT "org_memberships_cf_id_fkey" FOREIGN KEY ("cf_id") REFERENCES "public"."cfs"("id") ON DELETE RESTRICT;



ALTER TABLE ONLY "public"."org_memberships"
    ADD CONSTRAINT "org_memberships_distributor_id_fkey" FOREIGN KEY ("distributor_id") REFERENCES "public"."distributors"("id") ON DELETE RESTRICT;



ALTER TABLE ONLY "public"."org_memberships"
    ADD CONSTRAINT "org_memberships_sr_id_fkey" FOREIGN KEY ("sr_id") REFERENCES "public"."srs"("id") ON DELETE RESTRICT;



ALTER TABLE ONLY "public"."org_memberships"
    ADD CONSTRAINT "org_memberships_super_stockist_id_fkey" FOREIGN KEY ("super_stockist_id") REFERENCES "public"."super_stockists"("id") ON DELETE RESTRICT;



ALTER TABLE ONLY "public"."org_memberships"
    ADD CONSTRAINT "org_memberships_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "auth"."users"("id") ON DELETE CASCADE;



ALTER TABLE ONLY "public"."payment_allocations"
    ADD CONSTRAINT "payment_allocations_invoice_id_fkey" FOREIGN KEY ("invoice_id") REFERENCES "public"."invoices"("id") ON DELETE CASCADE;



ALTER TABLE ONLY "public"."payment_allocations"
    ADD CONSTRAINT "payment_allocations_payment_id_fkey" FOREIGN KEY ("payment_id") REFERENCES "public"."order_payments"("id") ON DELETE CASCADE;



ALTER TABLE ONLY "public"."payments"
    ADD CONSTRAINT "payments_created_by_fkey" FOREIGN KEY ("created_by") REFERENCES "auth"."users"("id");



ALTER TABLE ONLY "public"."payments"
    ADD CONSTRAINT "payments_invoice_id_fkey" FOREIGN KEY ("invoice_id") REFERENCES "public"."invoices"("id") ON DELETE SET NULL;



ALTER TABLE ONLY "public"."payments"
    ADD CONSTRAINT "payments_order_id_fkey" FOREIGN KEY ("order_id") REFERENCES "public"."orders"("id") ON DELETE CASCADE;



ALTER TABLE ONLY "public"."price_list_item_levels"
    ADD CONSTRAINT "price_list_item_levels_price_list_item_id_fkey" FOREIGN KEY ("price_list_item_id") REFERENCES "public"."price_list_items"("id") ON DELETE CASCADE;



ALTER TABLE ONLY "public"."price_list_items"
    ADD CONSTRAINT "price_list_items_price_list_id_fkey" FOREIGN KEY ("price_list_id") REFERENCES "public"."price_lists"("id") ON DELETE CASCADE;



ALTER TABLE ONLY "public"."price_list_items"
    ADD CONSTRAINT "price_list_items_price_uom_id_fkey" FOREIGN KEY ("price_uom_id") REFERENCES "public"."uoms"("id") ON DELETE RESTRICT;



ALTER TABLE ONLY "public"."price_list_items"
    ADD CONSTRAINT "price_list_items_product_id_fkey" FOREIGN KEY ("product_id") REFERENCES "public"."products"("id") ON DELETE CASCADE;



ALTER TABLE ONLY "public"."product_uom_conversions"
    ADD CONSTRAINT "product_uom_conversions_from_uom_id_fkey" FOREIGN KEY ("from_uom_id") REFERENCES "public"."uoms"("id") ON DELETE RESTRICT;



ALTER TABLE ONLY "public"."product_uom_conversions"
    ADD CONSTRAINT "product_uom_conversions_product_id_fkey" FOREIGN KEY ("product_id") REFERENCES "public"."products"("id") ON DELETE CASCADE;



ALTER TABLE ONLY "public"."product_uom_conversions"
    ADD CONSTRAINT "product_uom_conversions_to_uom_id_fkey" FOREIGN KEY ("to_uom_id") REFERENCES "public"."uoms"("id") ON DELETE RESTRICT;



ALTER TABLE ONLY "public"."products"
    ADD CONSTRAINT "products_base_uom_id_fkey" FOREIGN KEY ("base_uom_id") REFERENCES "public"."uoms"("id") ON DELETE RESTRICT;



ALTER TABLE ONLY "public"."products"
    ADD CONSTRAINT "products_category_id_fkey" FOREIGN KEY ("category_id") REFERENCES "public"."product_categories"("id") ON DELETE RESTRICT;



ALTER TABLE ONLY "public"."profiles"
    ADD CONSTRAINT "profiles_id_fkey" FOREIGN KEY ("id") REFERENCES "auth"."users"("id") ON DELETE CASCADE;



ALTER TABLE ONLY "public"."srs"
    ADD CONSTRAINT "srs_cf_id_fkey" FOREIGN KEY ("cf_id") REFERENCES "public"."cfs"("id");



ALTER TABLE ONLY "public"."srs"
    ADD CONSTRAINT "srs_distributor_id_fkey" FOREIGN KEY ("distributor_id") REFERENCES "public"."distributors"("id");



ALTER TABLE ONLY "public"."super_stockists"
    ADD CONSTRAINT "super_stockists_cf_id_fkey" FOREIGN KEY ("cf_id") REFERENCES "public"."cfs"("id");



CREATE POLICY "Finance admin can insert payments" ON "public"."order_payments" FOR INSERT WITH CHECK ((EXISTS ( SELECT 1
   FROM "public"."profiles"
  WHERE (("profiles"."id" = "auth"."uid"()) AND ("profiles"."role" = 'finance_admin'::"public"."app_role") AND ("profiles"."status" = 'active'::"text")))));



CREATE POLICY "Finance admin can read all orders" ON "public"."orders" FOR SELECT USING ((EXISTS ( SELECT 1
   FROM "public"."profiles"
  WHERE (("profiles"."id" = "auth"."uid"()) AND ("profiles"."role" = 'finance_admin'::"public"."app_role") AND ("profiles"."status" = 'active'::"text")))));



CREATE POLICY "Finance admin can read order items" ON "public"."order_items" FOR SELECT USING ((EXISTS ( SELECT 1
   FROM "public"."profiles"
  WHERE (("profiles"."id" = "auth"."uid"()) AND ("profiles"."role" = 'finance_admin'::"public"."app_role") AND ("profiles"."status" = 'active'::"text")))));



CREATE POLICY "Finance admin can read payments" ON "public"."order_payments" FOR SELECT USING ((EXISTS ( SELECT 1
   FROM "public"."profiles"
  WHERE (("profiles"."id" = "auth"."uid"()) AND ("profiles"."role" = 'finance_admin'::"public"."app_role") AND ("profiles"."status" = 'active'::"text")))));



CREATE POLICY "MIS admin can read all orders" ON "public"."orders" FOR SELECT USING ((EXISTS ( SELECT 1
   FROM "public"."profiles"
  WHERE (("profiles"."id" = "auth"."uid"()) AND ("profiles"."role" = 'mis_admin'::"public"."app_role") AND ("profiles"."status" = 'active'::"text")))));



CREATE POLICY "MIS admin can read order items" ON "public"."order_items" FOR SELECT USING ((EXISTS ( SELECT 1
   FROM "public"."profiles"
  WHERE (("profiles"."id" = "auth"."uid"()) AND ("profiles"."role" = 'mis_admin'::"public"."app_role") AND ("profiles"."status" = 'active'::"text")))));



CREATE POLICY "Operations admin can create orders" ON "public"."orders" FOR INSERT WITH CHECK ((EXISTS ( SELECT 1
   FROM "public"."profiles"
  WHERE (("profiles"."id" = "auth"."uid"()) AND ("profiles"."role" = 'operations_admin'::"public"."app_role") AND ("profiles"."status" = 'active'::"text")))));



CREATE POLICY "Operations admin can insert inventory transactions" ON "public"."inventory_transactions" FOR INSERT WITH CHECK ((EXISTS ( SELECT 1
   FROM "public"."profiles"
  WHERE (("profiles"."id" = "auth"."uid"()) AND ("profiles"."role" = 'operations_admin'::"public"."app_role") AND ("profiles"."status" = 'active'::"text")))));



CREATE POLICY "Operations admin can insert order items" ON "public"."order_items" FOR INSERT WITH CHECK ((EXISTS ( SELECT 1
   FROM "public"."profiles"
  WHERE (("profiles"."id" = "auth"."uid"()) AND ("profiles"."role" = 'operations_admin'::"public"."app_role") AND ("profiles"."status" = 'active'::"text")))));



CREATE POLICY "Operations admin can read all orders" ON "public"."orders" FOR SELECT USING ((EXISTS ( SELECT 1
   FROM "public"."profiles"
  WHERE (("profiles"."id" = "auth"."uid"()) AND ("profiles"."role" = 'operations_admin'::"public"."app_role") AND ("profiles"."status" = 'active'::"text")))));



CREATE POLICY "Operations admin can read inventory items" ON "public"."inventory_items" FOR SELECT USING ((EXISTS ( SELECT 1
   FROM "public"."profiles"
  WHERE (("profiles"."id" = "auth"."uid"()) AND ("profiles"."role" = 'operations_admin'::"public"."app_role") AND ("profiles"."status" = 'active'::"text")))));



CREATE POLICY "Operations admin can read inventory transactions" ON "public"."inventory_transactions" FOR SELECT USING ((EXISTS ( SELECT 1
   FROM "public"."profiles"
  WHERE (("profiles"."id" = "auth"."uid"()) AND ("profiles"."role" = 'operations_admin'::"public"."app_role") AND ("profiles"."status" = 'active'::"text")))));



CREATE POLICY "Operations admin can read order items" ON "public"."order_items" FOR SELECT USING ((EXISTS ( SELECT 1
   FROM "public"."profiles"
  WHERE (("profiles"."id" = "auth"."uid"()) AND ("profiles"."role" = 'operations_admin'::"public"."app_role") AND ("profiles"."status" = 'active'::"text")))));



CREATE POLICY "Operations admin can update inventory transactions" ON "public"."inventory_transactions" FOR UPDATE USING ((EXISTS ( SELECT 1
   FROM "public"."profiles"
  WHERE (("profiles"."id" = "auth"."uid"()) AND ("profiles"."role" = 'operations_admin'::"public"."app_role") AND ("profiles"."status" = 'active'::"text")))));



CREATE POLICY "Operations admin can update order items" ON "public"."order_items" FOR UPDATE USING ((EXISTS ( SELECT 1
   FROM "public"."profiles"
  WHERE (("profiles"."id" = "auth"."uid"()) AND ("profiles"."role" = 'operations_admin'::"public"."app_role") AND ("profiles"."status" = 'active'::"text"))))) WITH CHECK ((EXISTS ( SELECT 1
   FROM "public"."profiles"
  WHERE (("profiles"."id" = "auth"."uid"()) AND ("profiles"."role" = 'operations_admin'::"public"."app_role") AND ("profiles"."status" = 'active'::"text")))));



CREATE POLICY "Operations admin can update orders" ON "public"."orders" FOR UPDATE USING ((EXISTS ( SELECT 1
   FROM "public"."profiles"
  WHERE (("profiles"."id" = "auth"."uid"()) AND ("profiles"."role" = 'operations_admin'::"public"."app_role") AND ("profiles"."status" = 'active'::"text"))))) WITH CHECK ((EXISTS ( SELECT 1
   FROM "public"."profiles"
  WHERE (("profiles"."id" = "auth"."uid"()) AND ("profiles"."role" = 'operations_admin'::"public"."app_role") AND ("profiles"."status" = 'active'::"text")))));



CREATE POLICY "Read-only admin can read order items" ON "public"."order_items" FOR SELECT USING ((EXISTS ( SELECT 1
   FROM "public"."profiles"
  WHERE (("profiles"."id" = "auth"."uid"()) AND ("profiles"."role" = 'readonly_admin'::"public"."app_role") AND ("profiles"."status" = 'active'::"text")))));



CREATE POLICY "Superadmin can create orders" ON "public"."orders" FOR INSERT WITH CHECK ((EXISTS ( SELECT 1
   FROM "public"."profiles"
  WHERE (("profiles"."id" = "auth"."uid"()) AND ("profiles"."role" = 'superadmin'::"public"."app_role") AND ("profiles"."status" = 'active'::"text")))));



CREATE POLICY "Superadmin can delete customers (no orders)" ON "public"."customers" FOR DELETE TO "authenticated" USING (((EXISTS ( SELECT 1
   FROM "public"."profiles" "p"
  WHERE (("p"."id" = "auth"."uid"()) AND ("p"."role" = 'superadmin'::"public"."app_role") AND (COALESCE("p"."status", 'active'::"text") = 'active'::"text")))) AND (NOT (EXISTS ( SELECT 1
   FROM "public"."orders" "o"
  WHERE ("o"."customer_id" = "customers"."id"))))));



CREATE POLICY "Superadmin can delete order items" ON "public"."order_items" FOR DELETE USING ((EXISTS ( SELECT 1
   FROM "public"."profiles"
  WHERE (("profiles"."id" = "auth"."uid"()) AND ("profiles"."role" = 'superadmin'::"public"."app_role") AND ("profiles"."status" = 'active'::"text")))));



CREATE POLICY "Superadmin can delete orders" ON "public"."orders" FOR DELETE USING ((EXISTS ( SELECT 1
   FROM "public"."profiles"
  WHERE (("profiles"."id" = "auth"."uid"()) AND ("profiles"."role" = 'superadmin'::"public"."app_role") AND ("profiles"."status" = 'active'::"text")))));



CREATE POLICY "Superadmin can insert order items" ON "public"."order_items" FOR INSERT WITH CHECK ((EXISTS ( SELECT 1
   FROM "public"."profiles"
  WHERE (("profiles"."id" = "auth"."uid"()) AND ("profiles"."role" = 'superadmin'::"public"."app_role") AND ("profiles"."status" = 'active'::"text")))));



CREATE POLICY "Superadmin can read all inventory items" ON "public"."inventory_items" FOR SELECT USING ((EXISTS ( SELECT 1
   FROM "public"."profiles"
  WHERE (("profiles"."id" = "auth"."uid"()) AND ("profiles"."role" = 'superadmin'::"public"."app_role") AND ("profiles"."status" = 'active'::"text")))));



CREATE POLICY "Superadmin can read all inventory transactions" ON "public"."inventory_transactions" FOR SELECT USING ((EXISTS ( SELECT 1
   FROM "public"."profiles"
  WHERE (("profiles"."id" = "auth"."uid"()) AND ("profiles"."role" = 'superadmin'::"public"."app_role") AND ("profiles"."status" = 'active'::"text")))));



CREATE POLICY "Superadmin can read all order items" ON "public"."order_items" FOR SELECT USING ((EXISTS ( SELECT 1
   FROM "public"."profiles"
  WHERE (("profiles"."id" = "auth"."uid"()) AND ("profiles"."role" = 'superadmin'::"public"."app_role") AND ("profiles"."status" = 'active'::"text")))));



CREATE POLICY "Superadmin can read all orders" ON "public"."orders" FOR SELECT USING ((EXISTS ( SELECT 1
   FROM "public"."profiles"
  WHERE (("profiles"."id" = "auth"."uid"()) AND ("profiles"."role" = 'superadmin'::"public"."app_role") AND ("profiles"."status" = 'active'::"text")))));



CREATE POLICY "Superadmin can update order items" ON "public"."order_items" FOR UPDATE USING ((EXISTS ( SELECT 1
   FROM "public"."profiles"
  WHERE (("profiles"."id" = "auth"."uid"()) AND ("profiles"."role" = 'superadmin'::"public"."app_role") AND ("profiles"."status" = 'active'::"text"))))) WITH CHECK ((EXISTS ( SELECT 1
   FROM "public"."profiles"
  WHERE (("profiles"."id" = "auth"."uid"()) AND ("profiles"."role" = 'superadmin'::"public"."app_role") AND ("profiles"."status" = 'active'::"text")))));



CREATE POLICY "Superadmin can update orders" ON "public"."orders" FOR UPDATE USING ((EXISTS ( SELECT 1
   FROM "public"."profiles"
  WHERE (("profiles"."id" = "auth"."uid"()) AND ("profiles"."role" = 'superadmin'::"public"."app_role") AND ("profiles"."status" = 'active'::"text"))))) WITH CHECK ((EXISTS ( SELECT 1
   FROM "public"."profiles"
  WHERE (("profiles"."id" = "auth"."uid"()) AND ("profiles"."role" = 'superadmin'::"public"."app_role") AND ("profiles"."status" = 'active'::"text")))));



CREATE POLICY "Superadmin full access inventory items" ON "public"."inventory_items" USING ((EXISTS ( SELECT 1
   FROM "public"."profiles"
  WHERE (("profiles"."id" = "auth"."uid"()) AND ("profiles"."role" = 'superadmin'::"public"."app_role") AND ("profiles"."status" = 'active'::"text"))))) WITH CHECK ((EXISTS ( SELECT 1
   FROM "public"."profiles"
  WHERE (("profiles"."id" = "auth"."uid"()) AND ("profiles"."role" = 'superadmin'::"public"."app_role") AND ("profiles"."status" = 'active'::"text")))));



CREATE POLICY "Superadmin full access inventory transactions" ON "public"."inventory_transactions" USING ((EXISTS ( SELECT 1
   FROM "public"."profiles"
  WHERE (("profiles"."id" = "auth"."uid"()) AND ("profiles"."role" = 'superadmin'::"public"."app_role") AND ("profiles"."status" = 'active'::"text"))))) WITH CHECK ((EXISTS ( SELECT 1
   FROM "public"."profiles"
  WHERE (("profiles"."id" = "auth"."uid"()) AND ("profiles"."role" = 'superadmin'::"public"."app_role") AND ("profiles"."status" = 'active'::"text")))));



CREATE POLICY "Superadmin full payment access" ON "public"."order_payments" USING ((EXISTS ( SELECT 1
   FROM "public"."profiles"
  WHERE (("profiles"."id" = "auth"."uid"()) AND ("profiles"."role" = 'superadmin'::"public"."app_role") AND ("profiles"."status" = 'active'::"text"))))) WITH CHECK ((EXISTS ( SELECT 1
   FROM "public"."profiles"
  WHERE (("profiles"."id" = "auth"."uid"()) AND ("profiles"."role" = 'superadmin'::"public"."app_role") AND ("profiles"."status" = 'active'::"text")))));



CREATE POLICY "categories_select" ON "public"."product_categories" FOR SELECT TO "authenticated" USING (true);



CREATE POLICY "categories_write" ON "public"."product_categories" TO "authenticated" USING ("public"."is_admin_role"()) WITH CHECK ("public"."is_admin_role"());



ALTER TABLE "public"."cfs" ENABLE ROW LEVEL SECURITY;


CREATE POLICY "cfs_superadmin_all" ON "public"."cfs" TO "authenticated" USING ("public"."is_superadmin"("auth"."uid"())) WITH CHECK ("public"."is_superadmin"("auth"."uid"()));



CREATE POLICY "conversions_select" ON "public"."product_uom_conversions" FOR SELECT TO "authenticated" USING (true);



CREATE POLICY "conversions_write" ON "public"."product_uom_conversions" TO "authenticated" USING ("public"."is_admin_role"()) WITH CHECK ("public"."is_admin_role"());



ALTER TABLE "public"."customers" ENABLE ROW LEVEL SECURITY;


CREATE POLICY "customers_insert_ops_superadmin" ON "public"."customers" FOR INSERT TO "authenticated" WITH CHECK ((EXISTS ( SELECT 1
   FROM "public"."profiles" "p"
  WHERE (("p"."id" = "auth"."uid"()) AND ("p"."role" = ANY (ARRAY['superadmin'::"public"."app_role", 'operations_admin'::"public"."app_role"])) AND (COALESCE("p"."status", 'active'::"text") = 'active'::"text")))));



CREATE POLICY "customers_select_authenticated" ON "public"."customers" FOR SELECT TO "authenticated" USING (true);



CREATE POLICY "customers_update_ops_superadmin" ON "public"."customers" FOR UPDATE TO "authenticated" USING ((EXISTS ( SELECT 1
   FROM "public"."profiles" "p"
  WHERE (("p"."id" = "auth"."uid"()) AND ("p"."role" = ANY (ARRAY['superadmin'::"public"."app_role", 'operations_admin'::"public"."app_role"])) AND (COALESCE("p"."status", 'active'::"text") = 'active'::"text"))))) WITH CHECK ((EXISTS ( SELECT 1
   FROM "public"."profiles" "p"
  WHERE (("p"."id" = "auth"."uid"()) AND ("p"."role" = ANY (ARRAY['superadmin'::"public"."app_role", 'operations_admin'::"public"."app_role"])) AND (COALESCE("p"."status", 'active'::"text") = 'active'::"text")))));



ALTER TABLE "public"."distributors" ENABLE ROW LEVEL SECURITY;


CREATE POLICY "distributors_superadmin_all" ON "public"."distributors" TO "authenticated" USING ("public"."is_superadmin"("auth"."uid"())) WITH CHECK ("public"."is_superadmin"("auth"."uid"()));



ALTER TABLE "public"."inventory_items" ENABLE ROW LEVEL SECURITY;


ALTER TABLE "public"."inventory_transactions" ENABLE ROW LEVEL SECURITY;


ALTER TABLE "public"."order_items" ENABLE ROW LEVEL SECURITY;


ALTER TABLE "public"."order_payments" ENABLE ROW LEVEL SECURITY;


ALTER TABLE "public"."orders" ENABLE ROW LEVEL SECURITY;


CREATE POLICY "price_levels_select" ON "public"."price_list_item_levels" FOR SELECT TO "authenticated" USING (true);



CREATE POLICY "price_levels_write" ON "public"."price_list_item_levels" TO "authenticated" USING ("public"."is_admin_role"()) WITH CHECK ("public"."is_admin_role"());



ALTER TABLE "public"."price_list_item_levels" ENABLE ROW LEVEL SECURITY;


ALTER TABLE "public"."price_list_items" ENABLE ROW LEVEL SECURITY;


CREATE POLICY "price_list_items_select" ON "public"."price_list_items" FOR SELECT TO "authenticated" USING (true);



CREATE POLICY "price_list_items_write" ON "public"."price_list_items" TO "authenticated" USING ("public"."is_admin_role"()) WITH CHECK ("public"."is_admin_role"());



ALTER TABLE "public"."price_lists" ENABLE ROW LEVEL SECURITY;


CREATE POLICY "price_lists_select" ON "public"."price_lists" FOR SELECT TO "authenticated" USING (true);



CREATE POLICY "price_lists_write" ON "public"."price_lists" TO "authenticated" USING ("public"."is_admin_role"()) WITH CHECK ("public"."is_admin_role"());



ALTER TABLE "public"."product_categories" ENABLE ROW LEVEL SECURITY;


ALTER TABLE "public"."product_uom_conversions" ENABLE ROW LEVEL SECURITY;


ALTER TABLE "public"."products" ENABLE ROW LEVEL SECURITY;


CREATE POLICY "products_select" ON "public"."products" FOR SELECT TO "authenticated" USING (true);



CREATE POLICY "products_write" ON "public"."products" TO "authenticated" USING ("public"."is_admin_role"()) WITH CHECK ("public"."is_admin_role"());



ALTER TABLE "public"."profiles" ENABLE ROW LEVEL SECURITY;


CREATE POLICY "profiles_read_all_superadmin" ON "public"."profiles" FOR SELECT TO "authenticated" USING ("public"."is_superadmin"("auth"."uid"()));



CREATE POLICY "profiles_read_own" ON "public"."profiles" FOR SELECT TO "authenticated" USING (("id" = "auth"."uid"()));



CREATE POLICY "profiles_update_any_superadmin" ON "public"."profiles" FOR UPDATE TO "authenticated" USING ("public"."is_superadmin"("auth"."uid"())) WITH CHECK ("public"."is_superadmin"("auth"."uid"()));



CREATE POLICY "profiles_update_own_basic" ON "public"."profiles" FOR UPDATE TO "authenticated" USING (("id" = "auth"."uid"())) WITH CHECK (("id" = "auth"."uid"()));



ALTER TABLE "public"."srs" ENABLE ROW LEVEL SECURITY;


CREATE POLICY "srs_superadmin_all" ON "public"."srs" TO "authenticated" USING ("public"."is_superadmin"("auth"."uid"())) WITH CHECK ("public"."is_superadmin"("auth"."uid"()));



ALTER TABLE "public"."states" ENABLE ROW LEVEL SECURITY;


CREATE POLICY "states_superadmin_all" ON "public"."states" TO "authenticated" USING ("public"."is_superadmin"("auth"."uid"())) WITH CHECK ("public"."is_superadmin"("auth"."uid"()));



ALTER TABLE "public"."super_stockists" ENABLE ROW LEVEL SECURITY;


CREATE POLICY "super_stockists_superadmin_all" ON "public"."super_stockists" TO "authenticated" USING ("public"."is_superadmin"("auth"."uid"())) WITH CHECK ("public"."is_superadmin"("auth"."uid"()));



ALTER TABLE "public"."uoms" ENABLE ROW LEVEL SECURITY;


CREATE POLICY "uoms_select" ON "public"."uoms" FOR SELECT TO "authenticated" USING (true);



CREATE POLICY "uoms_write" ON "public"."uoms" TO "authenticated" USING ("public"."is_admin_role"()) WITH CHECK ("public"."is_admin_role"());





ALTER PUBLICATION "supabase_realtime" OWNER TO "postgres";


GRANT USAGE ON SCHEMA "public" TO "postgres";
GRANT USAGE ON SCHEMA "public" TO "anon";
GRANT USAGE ON SCHEMA "public" TO "authenticated";
GRANT USAGE ON SCHEMA "public" TO "service_role";

























































































































































GRANT ALL ON FUNCTION "public"."add_order_item_priced"("p_order_id" "uuid", "p_inventory_item_id" "uuid", "p_quantity" integer) TO "anon";
GRANT ALL ON FUNCTION "public"."add_order_item_priced"("p_order_id" "uuid", "p_inventory_item_id" "uuid", "p_quantity" integer) TO "authenticated";
GRANT ALL ON FUNCTION "public"."add_order_item_priced"("p_order_id" "uuid", "p_inventory_item_id" "uuid", "p_quantity" integer) TO "service_role";



GRANT ALL ON FUNCTION "public"."add_order_item_priced_v2"("p_order_id" "uuid", "p_product_sku" "text", "p_order_uom_code" "text", "p_order_qty" numeric) TO "anon";
GRANT ALL ON FUNCTION "public"."add_order_item_priced_v2"("p_order_id" "uuid", "p_product_sku" "text", "p_order_uom_code" "text", "p_order_qty" numeric) TO "authenticated";
GRANT ALL ON FUNCTION "public"."add_order_item_priced_v2"("p_order_id" "uuid", "p_product_sku" "text", "p_order_uom_code" "text", "p_order_qty" numeric) TO "service_role";



GRANT ALL ON FUNCTION "public"."add_payment"("p_order_id" "uuid", "p_invoice_id" "uuid", "p_amount" numeric, "p_payment_mode" "text", "p_reference_no" "text", "p_notes" "text") TO "anon";
GRANT ALL ON FUNCTION "public"."add_payment"("p_order_id" "uuid", "p_invoice_id" "uuid", "p_amount" numeric, "p_payment_mode" "text", "p_reference_no" "text", "p_notes" "text") TO "authenticated";
GRANT ALL ON FUNCTION "public"."add_payment"("p_order_id" "uuid", "p_invoice_id" "uuid", "p_amount" numeric, "p_payment_mode" "text", "p_reference_no" "text", "p_notes" "text") TO "service_role";



GRANT ALL ON FUNCTION "public"."add_payment"("p_order_id" "uuid", "p_invoice_id" "uuid", "p_amount" numeric, "p_payment_mode" "text", "p_reference_no" "text", "p_notes" "text", "p_created_by" "uuid") TO "anon";
GRANT ALL ON FUNCTION "public"."add_payment"("p_order_id" "uuid", "p_invoice_id" "uuid", "p_amount" numeric, "p_payment_mode" "text", "p_reference_no" "text", "p_notes" "text", "p_created_by" "uuid") TO "authenticated";
GRANT ALL ON FUNCTION "public"."add_payment"("p_order_id" "uuid", "p_invoice_id" "uuid", "p_amount" numeric, "p_payment_mode" "text", "p_reference_no" "text", "p_notes" "text", "p_created_by" "uuid") TO "service_role";



REVOKE ALL ON FUNCTION "public"."cancel_order"("p_order_id" "uuid", "p_reason" "text") FROM PUBLIC;
GRANT ALL ON FUNCTION "public"."cancel_order"("p_order_id" "uuid", "p_reason" "text") TO "anon";
GRANT ALL ON FUNCTION "public"."cancel_order"("p_order_id" "uuid", "p_reason" "text") TO "authenticated";
GRANT ALL ON FUNCTION "public"."cancel_order"("p_order_id" "uuid", "p_reason" "text") TO "service_role";



GRANT ALL ON FUNCTION "public"."generate_invoice_for_order"("p_order_id" "uuid") TO "anon";
GRANT ALL ON FUNCTION "public"."generate_invoice_for_order"("p_order_id" "uuid") TO "authenticated";
GRANT ALL ON FUNCTION "public"."generate_invoice_for_order"("p_order_id" "uuid") TO "service_role";



GRANT ALL ON FUNCTION "public"."generate_invoices_by_category"("p_order_id" "uuid") TO "anon";
GRANT ALL ON FUNCTION "public"."generate_invoices_by_category"("p_order_id" "uuid") TO "authenticated";
GRANT ALL ON FUNCTION "public"."generate_invoices_by_category"("p_order_id" "uuid") TO "service_role";



GRANT ALL ON FUNCTION "public"."generate_order_number"() TO "anon";
GRANT ALL ON FUNCTION "public"."generate_order_number"() TO "authenticated";
GRANT ALL ON FUNCTION "public"."generate_order_number"() TO "service_role";



GRANT ALL ON FUNCTION "public"."generate_receipt_number"() TO "anon";
GRANT ALL ON FUNCTION "public"."generate_receipt_number"() TO "authenticated";
GRANT ALL ON FUNCTION "public"."generate_receipt_number"() TO "service_role";



GRANT ALL ON FUNCTION "public"."get_customer_outstanding"("p_customer_id" "uuid") TO "anon";
GRANT ALL ON FUNCTION "public"."get_customer_outstanding"("p_customer_id" "uuid") TO "authenticated";
GRANT ALL ON FUNCTION "public"."get_customer_outstanding"("p_customer_id" "uuid") TO "service_role";



GRANT ALL ON FUNCTION "public"."get_gst_rate_for_category"("p_category_name" "text") TO "anon";
GRANT ALL ON FUNCTION "public"."get_gst_rate_for_category"("p_category_name" "text") TO "authenticated";
GRANT ALL ON FUNCTION "public"."get_gst_rate_for_category"("p_category_name" "text") TO "service_role";



GRANT ALL ON FUNCTION "public"."get_pack_size_for_uom"("p_product_id" "uuid", "p_uom_code" "text") TO "anon";
GRANT ALL ON FUNCTION "public"."get_pack_size_for_uom"("p_product_id" "uuid", "p_uom_code" "text") TO "authenticated";
GRANT ALL ON FUNCTION "public"."get_pack_size_for_uom"("p_product_id" "uuid", "p_uom_code" "text") TO "service_role";



GRANT ALL ON FUNCTION "public"."handle_inventory_on_dispatch"() TO "anon";
GRANT ALL ON FUNCTION "public"."handle_inventory_on_dispatch"() TO "authenticated";
GRANT ALL ON FUNCTION "public"."handle_inventory_on_dispatch"() TO "service_role";



GRANT ALL ON FUNCTION "public"."handle_new_user"() TO "anon";
GRANT ALL ON FUNCTION "public"."handle_new_user"() TO "authenticated";
GRANT ALL ON FUNCTION "public"."handle_new_user"() TO "service_role";



GRANT ALL ON FUNCTION "public"."is_admin_role"() TO "anon";
GRANT ALL ON FUNCTION "public"."is_admin_role"() TO "authenticated";
GRANT ALL ON FUNCTION "public"."is_admin_role"() TO "service_role";



GRANT ALL ON FUNCTION "public"."is_superadmin"("uid" "uuid") TO "anon";
GRANT ALL ON FUNCTION "public"."is_superadmin"("uid" "uuid") TO "authenticated";
GRANT ALL ON FUNCTION "public"."is_superadmin"("uid" "uuid") TO "service_role";



GRANT ALL ON FUNCTION "public"."make_sku"("prefix" "text", "product_name" "text") TO "anon";
GRANT ALL ON FUNCTION "public"."make_sku"("prefix" "text", "product_name" "text") TO "authenticated";
GRANT ALL ON FUNCTION "public"."make_sku"("prefix" "text", "product_name" "text") TO "service_role";



GRANT ALL ON FUNCTION "public"."next_invoice_number"() TO "anon";
GRANT ALL ON FUNCTION "public"."next_invoice_number"() TO "authenticated";
GRANT ALL ON FUNCTION "public"."next_invoice_number"() TO "service_role";



GRANT ALL ON FUNCTION "public"."normalize_gstin"() TO "anon";
GRANT ALL ON FUNCTION "public"."normalize_gstin"() TO "authenticated";
GRANT ALL ON FUNCTION "public"."normalize_gstin"() TO "service_role";



GRANT ALL ON FUNCTION "public"."orders_before_insert_fill_defaults"() TO "anon";
GRANT ALL ON FUNCTION "public"."orders_before_insert_fill_defaults"() TO "authenticated";
GRANT ALL ON FUNCTION "public"."orders_before_insert_fill_defaults"() TO "service_role";



GRANT ALL ON FUNCTION "public"."recalc_invoice_payment"("p_invoice_id" "uuid") TO "anon";
GRANT ALL ON FUNCTION "public"."recalc_invoice_payment"("p_invoice_id" "uuid") TO "authenticated";
GRANT ALL ON FUNCTION "public"."recalc_invoice_payment"("p_invoice_id" "uuid") TO "service_role";



GRANT ALL ON FUNCTION "public"."recalc_invoice_totals"("p_invoice_id" "uuid") TO "anon";
GRANT ALL ON FUNCTION "public"."recalc_invoice_totals"("p_invoice_id" "uuid") TO "authenticated";
GRANT ALL ON FUNCTION "public"."recalc_invoice_totals"("p_invoice_id" "uuid") TO "service_role";



GRANT ALL ON FUNCTION "public"."recalc_invoice_totals"("p_invoice_id" "uuid", "p_discount_type" "text", "p_discount_value" numeric) TO "anon";
GRANT ALL ON FUNCTION "public"."recalc_invoice_totals"("p_invoice_id" "uuid", "p_discount_type" "text", "p_discount_value" numeric) TO "authenticated";
GRANT ALL ON FUNCTION "public"."recalc_invoice_totals"("p_invoice_id" "uuid", "p_discount_type" "text", "p_discount_value" numeric) TO "service_role";



GRANT ALL ON FUNCTION "public"."recalc_order_payment"("p_order_id" "uuid") TO "anon";
GRANT ALL ON FUNCTION "public"."recalc_order_payment"("p_order_id" "uuid") TO "authenticated";
GRANT ALL ON FUNCTION "public"."recalc_order_payment"("p_order_id" "uuid") TO "service_role";



GRANT ALL ON FUNCTION "public"."recalc_order_payment_from_payments"("p_order_id" "uuid") TO "anon";
GRANT ALL ON FUNCTION "public"."recalc_order_payment_from_payments"("p_order_id" "uuid") TO "authenticated";
GRANT ALL ON FUNCTION "public"."recalc_order_payment_from_payments"("p_order_id" "uuid") TO "service_role";



GRANT ALL ON FUNCTION "public"."recalc_order_totals"("p_order_id" "uuid") TO "anon";
GRANT ALL ON FUNCTION "public"."recalc_order_totals"("p_order_id" "uuid") TO "authenticated";
GRANT ALL ON FUNCTION "public"."recalc_order_totals"("p_order_id" "uuid") TO "service_role";



GRANT ALL ON FUNCTION "public"."recalculate_order_paid_amount"() TO "anon";
GRANT ALL ON FUNCTION "public"."recalculate_order_paid_amount"() TO "authenticated";
GRANT ALL ON FUNCTION "public"."recalculate_order_paid_amount"() TO "service_role";



GRANT ALL ON FUNCTION "public"."record_payment_with_receipt"("p_order_id" "uuid", "p_amount" numeric, "p_payment_mode" "text", "p_reference_note" "text", "p_remarks" "text", "p_payment_date" "date") TO "anon";
GRANT ALL ON FUNCTION "public"."record_payment_with_receipt"("p_order_id" "uuid", "p_amount" numeric, "p_payment_mode" "text", "p_reference_note" "text", "p_remarks" "text", "p_payment_date" "date") TO "authenticated";
GRANT ALL ON FUNCTION "public"."record_payment_with_receipt"("p_order_id" "uuid", "p_amount" numeric, "p_payment_mode" "text", "p_reference_note" "text", "p_remarks" "text", "p_payment_date" "date") TO "service_role";



REVOKE ALL ON FUNCTION "public"."reverse_dispatch"("p_dispatch_id" "uuid", "p_reason" "text") FROM PUBLIC;
GRANT ALL ON FUNCTION "public"."reverse_dispatch"("p_dispatch_id" "uuid", "p_reason" "text") TO "anon";
GRANT ALL ON FUNCTION "public"."reverse_dispatch"("p_dispatch_id" "uuid", "p_reason" "text") TO "authenticated";
GRANT ALL ON FUNCTION "public"."reverse_dispatch"("p_dispatch_id" "uuid", "p_reason" "text") TO "service_role";



GRANT ALL ON FUNCTION "public"."set_order_created_by"() TO "anon";
GRANT ALL ON FUNCTION "public"."set_order_created_by"() TO "authenticated";
GRANT ALL ON FUNCTION "public"."set_order_created_by"() TO "service_role";



GRANT ALL ON FUNCTION "public"."set_order_number"() TO "anon";
GRANT ALL ON FUNCTION "public"."set_order_number"() TO "authenticated";
GRANT ALL ON FUNCTION "public"."set_order_number"() TO "service_role";



GRANT ALL ON FUNCTION "public"."set_order_universal_margin"("p_order_id" "uuid", "p_margin_percent" numeric) TO "anon";
GRANT ALL ON FUNCTION "public"."set_order_universal_margin"("p_order_id" "uuid", "p_margin_percent" numeric) TO "authenticated";
GRANT ALL ON FUNCTION "public"."set_order_universal_margin"("p_order_id" "uuid", "p_margin_percent" numeric) TO "service_role";



GRANT ALL ON FUNCTION "public"."set_payment_created_by"() TO "anon";
GRANT ALL ON FUNCTION "public"."set_payment_created_by"() TO "authenticated";
GRANT ALL ON FUNCTION "public"."set_payment_created_by"() TO "service_role";



GRANT ALL ON FUNCTION "public"."set_updated_at"() TO "anon";
GRANT ALL ON FUNCTION "public"."set_updated_at"() TO "authenticated";
GRANT ALL ON FUNCTION "public"."set_updated_at"() TO "service_role";



GRANT ALL ON FUNCTION "public"."trg_generate_receipt_no"() TO "anon";
GRANT ALL ON FUNCTION "public"."trg_generate_receipt_no"() TO "authenticated";
GRANT ALL ON FUNCTION "public"."trg_generate_receipt_no"() TO "service_role";



GRANT ALL ON FUNCTION "public"."trg_payments_recalc_invoice"() TO "anon";
GRANT ALL ON FUNCTION "public"."trg_payments_recalc_invoice"() TO "authenticated";
GRANT ALL ON FUNCTION "public"."trg_payments_recalc_invoice"() TO "service_role";



GRANT ALL ON FUNCTION "public"."trg_recalc_order_payment"() TO "anon";
GRANT ALL ON FUNCTION "public"."trg_recalc_order_payment"() TO "authenticated";
GRANT ALL ON FUNCTION "public"."trg_recalc_order_payment"() TO "service_role";



GRANT ALL ON FUNCTION "public"."trg_recalc_order_payment_from_payments"() TO "anon";
GRANT ALL ON FUNCTION "public"."trg_recalc_order_payment_from_payments"() TO "authenticated";
GRANT ALL ON FUNCTION "public"."trg_recalc_order_payment_from_payments"() TO "service_role";



GRANT ALL ON FUNCTION "public"."trg_recalc_order_totals"() TO "anon";
GRANT ALL ON FUNCTION "public"."trg_recalc_order_totals"() TO "authenticated";
GRANT ALL ON FUNCTION "public"."trg_recalc_order_totals"() TO "service_role";



GRANT ALL ON FUNCTION "public"."update_dispatch_status"() TO "anon";
GRANT ALL ON FUNCTION "public"."update_dispatch_status"() TO "authenticated";
GRANT ALL ON FUNCTION "public"."update_dispatch_status"() TO "service_role";



GRANT ALL ON FUNCTION "public"."update_payment_status"() TO "anon";
GRANT ALL ON FUNCTION "public"."update_payment_status"() TO "authenticated";
GRANT ALL ON FUNCTION "public"."update_payment_status"() TO "service_role";



GRANT ALL ON FUNCTION "public"."validate_inventory_before_dispatch"() TO "anon";
GRANT ALL ON FUNCTION "public"."validate_inventory_before_dispatch"() TO "authenticated";
GRANT ALL ON FUNCTION "public"."validate_inventory_before_dispatch"() TO "service_role";



GRANT ALL ON FUNCTION "public"."void_receipt"("p_payment_id" "uuid", "p_void_reason" "text") TO "anon";
GRANT ALL ON FUNCTION "public"."void_receipt"("p_payment_id" "uuid", "p_void_reason" "text") TO "authenticated";
GRANT ALL ON FUNCTION "public"."void_receipt"("p_payment_id" "uuid", "p_void_reason" "text") TO "service_role";


















GRANT ALL ON TABLE "public"."cfs" TO "anon";
GRANT ALL ON TABLE "public"."cfs" TO "authenticated";
GRANT ALL ON TABLE "public"."cfs" TO "service_role";



GRANT ALL ON TABLE "public"."customer_state_price_lists" TO "anon";
GRANT ALL ON TABLE "public"."customer_state_price_lists" TO "authenticated";
GRANT ALL ON TABLE "public"."customer_state_price_lists" TO "service_role";



GRANT ALL ON TABLE "public"."customers" TO "anon";
GRANT ALL ON TABLE "public"."customers" TO "authenticated";
GRANT ALL ON TABLE "public"."customers" TO "service_role";



GRANT ALL ON TABLE "public"."distributors" TO "anon";
GRANT ALL ON TABLE "public"."distributors" TO "authenticated";
GRANT ALL ON TABLE "public"."distributors" TO "service_role";



GRANT ALL ON TABLE "public"."inventory_items" TO "anon";
GRANT ALL ON TABLE "public"."inventory_items" TO "authenticated";
GRANT ALL ON TABLE "public"."inventory_items" TO "service_role";



GRANT ALL ON TABLE "public"."inventory_transactions" TO "anon";
GRANT ALL ON TABLE "public"."inventory_transactions" TO "authenticated";
GRANT ALL ON TABLE "public"."inventory_transactions" TO "service_role";



GRANT ALL ON TABLE "public"."invoice_items" TO "anon";
GRANT ALL ON TABLE "public"."invoice_items" TO "authenticated";
GRANT ALL ON TABLE "public"."invoice_items" TO "service_role";



GRANT ALL ON SEQUENCE "public"."invoice_number_seq" TO "anon";
GRANT ALL ON SEQUENCE "public"."invoice_number_seq" TO "authenticated";
GRANT ALL ON SEQUENCE "public"."invoice_number_seq" TO "service_role";



GRANT ALL ON TABLE "public"."invoices" TO "anon";
GRANT ALL ON TABLE "public"."invoices" TO "authenticated";
GRANT ALL ON TABLE "public"."invoices" TO "service_role";



GRANT ALL ON TABLE "public"."order_dispatches" TO "anon";
GRANT ALL ON TABLE "public"."order_dispatches" TO "authenticated";
GRANT ALL ON TABLE "public"."order_dispatches" TO "service_role";



GRANT ALL ON TABLE "public"."order_items" TO "anon";
GRANT ALL ON TABLE "public"."order_items" TO "authenticated";
GRANT ALL ON TABLE "public"."order_items" TO "service_role";



GRANT ALL ON SEQUENCE "public"."order_number_seq" TO "anon";
GRANT ALL ON SEQUENCE "public"."order_number_seq" TO "authenticated";
GRANT ALL ON SEQUENCE "public"."order_number_seq" TO "service_role";



GRANT ALL ON TABLE "public"."order_payments" TO "anon";
GRANT ALL ON TABLE "public"."order_payments" TO "authenticated";
GRANT ALL ON TABLE "public"."order_payments" TO "service_role";



GRANT ALL ON TABLE "public"."orders" TO "anon";
GRANT ALL ON TABLE "public"."orders" TO "authenticated";
GRANT ALL ON TABLE "public"."orders" TO "service_role";



GRANT ALL ON TABLE "public"."orders_with_customer" TO "anon";
GRANT ALL ON TABLE "public"."orders_with_customer" TO "authenticated";
GRANT ALL ON TABLE "public"."orders_with_customer" TO "service_role";



GRANT ALL ON TABLE "public"."org_memberships" TO "anon";
GRANT ALL ON TABLE "public"."org_memberships" TO "authenticated";
GRANT ALL ON TABLE "public"."org_memberships" TO "service_role";



GRANT ALL ON TABLE "public"."payment_allocations" TO "anon";
GRANT ALL ON TABLE "public"."payment_allocations" TO "authenticated";
GRANT ALL ON TABLE "public"."payment_allocations" TO "service_role";



GRANT ALL ON TABLE "public"."payments" TO "anon";
GRANT ALL ON TABLE "public"."payments" TO "authenticated";
GRANT ALL ON TABLE "public"."payments" TO "service_role";



GRANT ALL ON TABLE "public"."price_list_item_levels" TO "anon";
GRANT ALL ON TABLE "public"."price_list_item_levels" TO "authenticated";
GRANT ALL ON TABLE "public"."price_list_item_levels" TO "service_role";



GRANT ALL ON TABLE "public"."price_list_items" TO "anon";
GRANT ALL ON TABLE "public"."price_list_items" TO "authenticated";
GRANT ALL ON TABLE "public"."price_list_items" TO "service_role";



GRANT ALL ON TABLE "public"."price_lists" TO "anon";
GRANT ALL ON TABLE "public"."price_lists" TO "authenticated";
GRANT ALL ON TABLE "public"."price_lists" TO "service_role";



GRANT ALL ON TABLE "public"."product_categories" TO "anon";
GRANT ALL ON TABLE "public"."product_categories" TO "authenticated";
GRANT ALL ON TABLE "public"."product_categories" TO "service_role";



GRANT ALL ON TABLE "public"."product_uom_conversions" TO "anon";
GRANT ALL ON TABLE "public"."product_uom_conversions" TO "authenticated";
GRANT ALL ON TABLE "public"."product_uom_conversions" TO "service_role";



GRANT ALL ON TABLE "public"."products" TO "anon";
GRANT ALL ON TABLE "public"."products" TO "authenticated";
GRANT ALL ON TABLE "public"."products" TO "service_role";



GRANT ALL ON TABLE "public"."profiles" TO "anon";
GRANT ALL ON TABLE "public"."profiles" TO "authenticated";
GRANT ALL ON TABLE "public"."profiles" TO "service_role";



GRANT ALL ON SEQUENCE "public"."receipt_no_seq" TO "anon";
GRANT ALL ON SEQUENCE "public"."receipt_no_seq" TO "authenticated";
GRANT ALL ON SEQUENCE "public"."receipt_no_seq" TO "service_role";



GRANT ALL ON TABLE "public"."srs" TO "anon";
GRANT ALL ON TABLE "public"."srs" TO "authenticated";
GRANT ALL ON TABLE "public"."srs" TO "service_role";



GRANT ALL ON TABLE "public"."states" TO "anon";
GRANT ALL ON TABLE "public"."states" TO "authenticated";
GRANT ALL ON TABLE "public"."states" TO "service_role";



GRANT ALL ON TABLE "public"."stg_banat_prices" TO "anon";
GRANT ALL ON TABLE "public"."stg_banat_prices" TO "authenticated";
GRANT ALL ON TABLE "public"."stg_banat_prices" TO "service_role";



GRANT ALL ON TABLE "public"."stg_banat_prices_v2" TO "anon";
GRANT ALL ON TABLE "public"."stg_banat_prices_v2" TO "authenticated";
GRANT ALL ON TABLE "public"."stg_banat_prices_v2" TO "service_role";



GRANT ALL ON TABLE "public"."stg_confectionery_5_margin" TO "anon";
GRANT ALL ON TABLE "public"."stg_confectionery_5_margin" TO "authenticated";
GRANT ALL ON TABLE "public"."stg_confectionery_5_margin" TO "service_role";



GRANT ALL ON TABLE "public"."stg_confectionery_7_margin" TO "anon";
GRANT ALL ON TABLE "public"."stg_confectionery_7_margin" TO "authenticated";
GRANT ALL ON TABLE "public"."stg_confectionery_7_margin" TO "service_role";



GRANT ALL ON TABLE "public"."stg_confectionery_7_margin_raw" TO "anon";
GRANT ALL ON TABLE "public"."stg_confectionery_7_margin_raw" TO "authenticated";
GRANT ALL ON TABLE "public"."stg_confectionery_7_margin_raw" TO "service_role";



GRANT ALL ON TABLE "public"."stg_confectionery_8_margin" TO "anon";
GRANT ALL ON TABLE "public"."stg_confectionery_8_margin" TO "authenticated";
GRANT ALL ON TABLE "public"."stg_confectionery_8_margin" TO "service_role";



GRANT ALL ON TABLE "public"."stg_confectionery_8_margin_raw" TO "anon";
GRANT ALL ON TABLE "public"."stg_confectionery_8_margin_raw" TO "authenticated";
GRANT ALL ON TABLE "public"."stg_confectionery_8_margin_raw" TO "service_role";



GRANT ALL ON TABLE "public"."super_stockists" TO "anon";
GRANT ALL ON TABLE "public"."super_stockists" TO "authenticated";
GRANT ALL ON TABLE "public"."super_stockists" TO "service_role";



GRANT ALL ON TABLE "public"."uoms" TO "anon";
GRANT ALL ON TABLE "public"."uoms" TO "authenticated";
GRANT ALL ON TABLE "public"."uoms" TO "service_role";



GRANT ALL ON TABLE "public"."v_ageing_buckets_summary" TO "anon";
GRANT ALL ON TABLE "public"."v_ageing_buckets_summary" TO "authenticated";
GRANT ALL ON TABLE "public"."v_ageing_buckets_summary" TO "service_role";



GRANT ALL ON TABLE "public"."v_customer_ledger" TO "anon";
GRANT ALL ON TABLE "public"."v_customer_ledger" TO "authenticated";
GRANT ALL ON TABLE "public"."v_customer_ledger" TO "service_role";



GRANT ALL ON TABLE "public"."v_dispatch_register" TO "anon";
GRANT ALL ON TABLE "public"."v_dispatch_register" TO "authenticated";
GRANT ALL ON TABLE "public"."v_dispatch_register" TO "service_role";



GRANT ALL ON TABLE "public"."v_invoice_register" TO "anon";
GRANT ALL ON TABLE "public"."v_invoice_register" TO "authenticated";
GRANT ALL ON TABLE "public"."v_invoice_register" TO "service_role";



GRANT ALL ON TABLE "public"."v_my_memberships" TO "anon";
GRANT ALL ON TABLE "public"."v_my_memberships" TO "authenticated";
GRANT ALL ON TABLE "public"."v_my_memberships" TO "service_role";



GRANT ALL ON TABLE "public"."v_order_invoices" TO "anon";
GRANT ALL ON TABLE "public"."v_order_invoices" TO "authenticated";
GRANT ALL ON TABLE "public"."v_order_invoices" TO "service_role";



GRANT ALL ON TABLE "public"."v_order_priceable_products" TO "anon";
GRANT ALL ON TABLE "public"."v_order_priceable_products" TO "authenticated";
GRANT ALL ON TABLE "public"."v_order_priceable_products" TO "service_role";



GRANT ALL ON TABLE "public"."v_outstanding_invoices" TO "anon";
GRANT ALL ON TABLE "public"."v_outstanding_invoices" TO "authenticated";
GRANT ALL ON TABLE "public"."v_outstanding_invoices" TO "service_role";



GRANT ALL ON TABLE "public"."v_payment_register" TO "anon";
GRANT ALL ON TABLE "public"."v_payment_register" TO "authenticated";
GRANT ALL ON TABLE "public"."v_payment_register" TO "service_role";



GRANT ALL ON TABLE "public"."v_product_sales" TO "anon";
GRANT ALL ON TABLE "public"."v_product_sales" TO "authenticated";
GRANT ALL ON TABLE "public"."v_product_sales" TO "service_role";



GRANT ALL ON TABLE "public"."v_receivables_kpis" TO "anon";
GRANT ALL ON TABLE "public"."v_receivables_kpis" TO "authenticated";
GRANT ALL ON TABLE "public"."v_receivables_kpis" TO "service_role";



GRANT ALL ON TABLE "public"."v_sales_summary_daily" TO "anon";
GRANT ALL ON TABLE "public"."v_sales_summary_daily" TO "authenticated";
GRANT ALL ON TABLE "public"."v_sales_summary_daily" TO "service_role";



GRANT ALL ON TABLE "public"."v_sales_summary_monthly" TO "anon";
GRANT ALL ON TABLE "public"."v_sales_summary_monthly" TO "authenticated";
GRANT ALL ON TABLE "public"."v_sales_summary_monthly" TO "service_role";









ALTER DEFAULT PRIVILEGES FOR ROLE "postgres" IN SCHEMA "public" GRANT ALL ON SEQUENCES TO "postgres";
ALTER DEFAULT PRIVILEGES FOR ROLE "postgres" IN SCHEMA "public" GRANT ALL ON SEQUENCES TO "anon";
ALTER DEFAULT PRIVILEGES FOR ROLE "postgres" IN SCHEMA "public" GRANT ALL ON SEQUENCES TO "authenticated";
ALTER DEFAULT PRIVILEGES FOR ROLE "postgres" IN SCHEMA "public" GRANT ALL ON SEQUENCES TO "service_role";






ALTER DEFAULT PRIVILEGES FOR ROLE "postgres" IN SCHEMA "public" GRANT ALL ON FUNCTIONS TO "postgres";
ALTER DEFAULT PRIVILEGES FOR ROLE "postgres" IN SCHEMA "public" GRANT ALL ON FUNCTIONS TO "anon";
ALTER DEFAULT PRIVILEGES FOR ROLE "postgres" IN SCHEMA "public" GRANT ALL ON FUNCTIONS TO "authenticated";
ALTER DEFAULT PRIVILEGES FOR ROLE "postgres" IN SCHEMA "public" GRANT ALL ON FUNCTIONS TO "service_role";






ALTER DEFAULT PRIVILEGES FOR ROLE "postgres" IN SCHEMA "public" GRANT ALL ON TABLES TO "postgres";
ALTER DEFAULT PRIVILEGES FOR ROLE "postgres" IN SCHEMA "public" GRANT ALL ON TABLES TO "anon";
ALTER DEFAULT PRIVILEGES FOR ROLE "postgres" IN SCHEMA "public" GRANT ALL ON TABLES TO "authenticated";
ALTER DEFAULT PRIVILEGES FOR ROLE "postgres" IN SCHEMA "public" GRANT ALL ON TABLES TO "service_role";






























\unrestrict 1JaL3eV0nGwNta75qqL55HdlyVmnIm4dKYqmgqg6tyCBFQceSuGEEnII2G1BvBj

RESET ALL;
