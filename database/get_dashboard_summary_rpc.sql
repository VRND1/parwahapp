-- Dashoard Summary RPC

CREATE OR REPLACE FUNCTION public.get_dashboard_summary(range_days integer DEFAULT 30)
 RETURNS json
 LANGUAGE plpgsql
 SECURITY DEFINER
AS $function$
DECLARE
  now_time timestamp with time zone := now();
  range_start timestamp with time zone;
  prev_range_start timestamp with time zone;
  prev_range_end timestamp with time zone;
  
  -- KPIs
  v_total_orders integer;
  v_prev_orders integer;
  v_orders_change_pct numeric;
  
  v_total_revenue numeric;
  v_prev_revenue numeric;
  v_revenue_change_pct numeric;
  
  v_pending_orders integer;
  
  -- Result JSON fragments
  v_kpis json;
  v_sales_series json;
  v_top_products json;
  v_recent_orders json;
BEGIN
  -- 1. Calculate Date Ranges
  IF range_days = 7 THEN
    range_start := now_time - interval '7 days';
    prev_range_end := range_start - interval '1 millisecond';
    prev_range_start := prev_range_end - interval '7 days';
  ELSIF range_days = 365 THEN
    range_start := date_trunc('year', now_time);
    prev_range_end := range_start - interval '1 millisecond';
    prev_range_start := date_trunc('year', prev_range_end);
  ELSE
    -- Default 30d
    range_start := now_time - interval '30 days';
    prev_range_end := range_start - interval '1 millisecond';
    prev_range_start := prev_range_end - interval '30 days';
  END IF;

  -- 2. Aggregate Orders Count
  SELECT count(*) INTO v_total_orders
  FROM public.orders
  WHERE created_at >= range_start AND created_at <= now_time
    AND status != 'cancelled';

  SELECT count(*) INTO v_prev_orders
  FROM public.orders
  WHERE created_at >= prev_range_start AND created_at <= prev_range_end
    AND status != 'cancelled';

  IF v_prev_orders > 0 THEN
    v_orders_change_pct := round(((v_total_orders - v_prev_orders)::numeric / v_prev_orders) * 100);
  ELSE
    IF v_total_orders > 0 THEN v_orders_change_pct := 100; ELSE v_orders_change_pct := 0; END IF;
  END IF;

  -- 3. Aggregate Revenue (Sum of invoices)
  SELECT COALESCE(sum(total_amount), 0) INTO v_total_revenue
  FROM public.invoices
  WHERE created_at >= range_start AND created_at <= now_time;

  SELECT COALESCE(sum(total_amount), 0) INTO v_prev_revenue
  FROM public.invoices
  WHERE created_at >= prev_range_start AND created_at <= prev_range_end;

  IF v_prev_revenue > 0 THEN
    v_revenue_change_pct := round(((v_total_revenue - v_prev_revenue) / v_prev_revenue) * 100);
  ELSE
    IF v_total_revenue > 0 THEN v_revenue_change_pct := 100; ELSE v_revenue_change_pct := 0; END IF;
  END IF;

  -- 4. Pending Orders (All time)
  SELECT count(*) INTO v_pending_orders
  FROM public.orders
  WHERE status != 'cancelled' AND status != 'completed' AND dispatch_status != 'dispatched';

  -- 5. KPI JSON
  v_kpis := json_build_object(
    'totalOrders', v_total_orders,
    'ordersChangePct', v_orders_change_pct,
    'totalRevenue', round(v_total_revenue, 2),
    'revenueChangePct', v_revenue_change_pct,
    'pendingOrders', v_pending_orders,
    'stockValue', 0 -- Will be calculated in JS since logic is highly complex based on category name matching
  );

  -- 6. Sales Series
  IF range_days = 365 THEN
    SELECT json_agg(t) INTO v_sales_series FROM (
      SELECT 
        to_char(month_start, 'Mon YY') as "period",
        COALESCE(sum(i.total_amount), 0) as "revenue",
        count(DISTINCT o.id) as "orders"
      FROM generate_series(
        date_trunc('month', now_time) - interval '11 months', 
        date_trunc('month', now_time), 
        interval '1 month'
      ) as gs(month_start)
      LEFT JOIN public.invoices i ON i.created_at >= month_start AND i.created_at < (month_start + interval '1 month')
      LEFT JOIN public.orders o ON o.created_at >= month_start AND o.created_at < (month_start + interval '1 month') AND o.status != 'cancelled'
      GROUP BY month_start
      ORDER BY month_start ASC
    ) t;
  ELSE
    WITH days_series AS (
      SELECT generate_series(
        date_trunc('day', range_start), 
        date_trunc('day', now_time), 
        interval '1 day'
      ) AS day_date
    )
    SELECT json_agg(t) INTO v_sales_series FROM (
      SELECT 
        to_char(ds.day_date, 'Mon DD') as "period",
        COALESCE(sum(i.total_amount), 0) as "revenue",
        count(DISTINCT o.id) as "orders"
      FROM days_series ds
      LEFT JOIN public.invoices i ON i.created_at >= ds.day_date AND i.created_at < (ds.day_date + interval '1 day')
      LEFT JOIN public.orders o ON o.created_at >= ds.day_date AND o.created_at < (ds.day_date + interval '1 day') AND o.status != 'cancelled'
      GROUP BY ds.day_date
      ORDER BY ds.day_date ASC
    ) t;
  END IF;

  -- 7. Top 5 Products by Revenue
  SELECT json_agg(t) INTO v_top_products FROM (
    SELECT 
      COALESCE(ii.sku, ii.product_name) as "product_id",
      ii.sku as "sku",
      MIN(ii.product_name) as "product_name",
      SUM(ii.cartons) as "qty_sold",
      SUM(ii.line_subtotal) as "revenue"
    FROM public.invoices i
    JOIN public.invoice_items ii ON ii.invoice_id = i.id
    WHERE i.created_at >= range_start AND i.created_at <= now_time
    GROUP BY COALESCE(ii.sku, ii.product_name), ii.sku
    ORDER BY SUM(ii.line_subtotal) DESC NULLS LAST
    LIMIT 5
  ) t;

  -- 8. Recent Orders (limit 10)
  SELECT json_agg(t) INTO v_recent_orders FROM (
    SELECT 
      COALESCE(order_number, left(id::text, 8)) as "order_number",
      COALESCE(customer_name, 'Guest') as "customer_name",
      created_at as "created_at",
      status as "status",
      dispatch_status as "dispatch_status",
      COALESCE(total_amount, 0) as "total_amount"
    FROM public.orders
    ORDER BY created_at DESC
    LIMIT 10
  ) t;

  -- Return final assembled JSON
  RETURN json_build_object(
    'kpis', v_kpis,
    'salesSeries', COALESCE(v_sales_series, '[]'::json),
    'topProducts', COALESCE(v_top_products, '[]'::json),
    'recentOrders', COALESCE(v_recent_orders, '[]'::json)
  );
END;
$function$;
