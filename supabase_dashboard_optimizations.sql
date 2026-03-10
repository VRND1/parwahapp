-- =========================================================================
-- PARWAHFIN ERP: DASHBOARD OPTIMIZATIONS V2
-- Addresses all production-grade architectural review points
-- =========================================================================

-- 1. CLEAN DATABASE STRUCTURE
-- Add default_price_list_id to product_categories for O(1) direct relational joins
ALTER TABLE public.product_categories 
ADD COLUMN IF NOT EXISTS default_price_list_id UUID REFERENCES public.price_lists(id) ON DELETE SET NULL;

-- Note: We are NO LONGER using risky fuzzy string matching to map categories to price lists.
-- It is strongly recommended to map these cleanly through the ParwahFin Category Management UI.

-- 2. HIGHLY TARGETED INDEXES
-- Better execution plans for filtering by status before sorting by date
CREATE INDEX IF NOT EXISTS idx_orders_status ON public.orders(status);
CREATE INDEX IF NOT EXISTS idx_orders_dispatch_status ON public.orders(dispatch_status);
CREATE INDEX IF NOT EXISTS idx_orders_created_at ON public.orders(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_invoices_created_at ON public.invoices(created_at DESC);

CREATE INDEX IF NOT EXISTS idx_inventory_items_product ON public.inventory_items(product_id);
CREATE INDEX IF NOT EXISTS idx_product_categories_pl ON public.product_categories(default_price_list_id);


-- 3. HEAVY CALCULATIONS MOVED TO POSTGRESQL (VERSION 2)
-- Uses IS DISTINCT FROM, Grouped aggregate joins, and computes the stock value natively
CREATE OR REPLACE FUNCTION public.get_dashboard_summary_v2(range_days INTEGER DEFAULT 30)
RETURNS JSONB AS $$
DECLARE
    range_start TIMESTAMP;
    prev_range_start TIMESTAMP;
    prev_range_end TIMESTAMP;
    now_ts TIMESTAMP := now();
    
    total_orders_cur INT := 0;
    total_orders_prev INT := 0;
    orders_change_pct INT := 0;
    
    total_revenue_cur NUMERIC := 0;
    total_revenue_prev NUMERIC := 0;
    revenue_change_pct INT := 0;
    
    pending_orders_count INT := 0;
    computed_stock_value NUMERIC := 0;
    
    sales_series JSONB := '[]'::JSONB;
    top_products JSONB := '[]'::JSONB;
    recent_orders JSONB := '[]'::JSONB;
BEGIN
    -- [A] Date Ranges
    IF range_days = 7 THEN
        range_start := now_ts - INTERVAL '7 days';
    ELSIF range_days = 365 THEN
        range_start := date_trunc('year', now_ts) - INTERVAL '1 year';
    ELSE
        range_start := now_ts - INTERVAL '30 days';
    END IF;
    
    prev_range_end := range_start - INTERVAL '1 millisecond';
    prev_range_start := prev_range_end - (now_ts - range_start);

    -- [B] KPIs (Orders & Revenue) using safe NULL comparisons
    SELECT count(*) INTO total_orders_cur FROM public.orders 
    WHERE status IS DISTINCT FROM 'cancelled' AND created_at >= range_start AND created_at <= now_ts;
    
    SELECT count(*) INTO total_orders_prev FROM public.orders 
    WHERE status IS DISTINCT FROM 'cancelled' AND created_at >= prev_range_start AND created_at <= prev_range_end;
    
    IF total_orders_prev > 0 THEN orders_change_pct := round(((total_orders_cur - total_orders_prev)::numeric / total_orders_prev) * 100);
    ELSE IF total_orders_cur > 0 THEN orders_change_pct := 100; END IF; END IF;

    SELECT COALESCE(sum(total_amount), 0) INTO total_revenue_cur FROM public.invoices 
    WHERE created_at >= range_start AND created_at <= now_ts;
    
    SELECT COALESCE(sum(total_amount), 0) INTO total_revenue_prev FROM public.invoices 
    WHERE created_at >= prev_range_start AND created_at <= prev_range_end;
    
    IF total_revenue_prev > 0 THEN revenue_change_pct := round(((total_revenue_cur - total_revenue_prev) / total_revenue_prev) * 100);
    ELSE IF total_revenue_cur > 0 THEN revenue_change_pct := 100; END IF; END IF;

    SELECT count(*) INTO pending_orders_count FROM public.orders 
    WHERE status IS DISTINCT FROM 'cancelled' 
      AND status IS DISTINCT FROM 'completed' 
      AND dispatch_status IS DISTINCT FROM 'dispatched';

    -- [C] Sales Series using high-performance LEFT JOIN Aggregate (Fixes N+1 issue)
    WITH date_series AS (
        SELECT generate_series(
            date_trunc(CASE WHEN range_days = 365 THEN 'month' ELSE 'day' END, range_start),
            date_trunc(CASE WHEN range_days = 365 THEN 'month' ELSE 'day' END, now_ts),
            CASE WHEN range_days = 365 THEN '1 month'::interval ELSE '1 day'::interval END
        ) AS d
    ),
    rev_agg AS (
        SELECT date_trunc(CASE WHEN range_days = 365 THEN 'month' ELSE 'day' END, created_at) AS p_date,
               sum(total_amount) as total_rev
        FROM public.invoices
        WHERE created_at >= range_start
        GROUP BY 1
    ),
    ord_agg AS (
        SELECT date_trunc(CASE WHEN range_days = 365 THEN 'month' ELSE 'day' END, created_at) AS p_date,
               count(*) as total_ord
        FROM public.orders
        WHERE status IS DISTINCT FROM 'cancelled' AND created_at >= range_start
        GROUP BY 1
    )
    SELECT COALESCE(jsonb_agg(jsonb_build_object(
        'period', to_char(ds.d, CASE WHEN range_days = 365 THEN 'Mon YY' ELSE 'Mon DD' END),
        'revenue', COALESCE(r.total_rev, 0),
        'orders', COALESCE(o.total_ord, 0)
    )), '[]'::JSONB) INTO sales_series
    FROM date_series ds
    LEFT JOIN rev_agg r ON ds.d = r.p_date
    LEFT JOIN ord_agg o ON ds.d = o.p_date;

    -- [D] Top Products
    SELECT COALESCE(jsonb_agg(t), '[]'::JSONB) INTO top_products FROM (
        SELECT sku, MAX(product_name) as product_name, sum(cartons) as qty_sold, sum(line_subtotal) as revenue 
        FROM public.invoice_items ii
        JOIN public.invoices inv ON ii.invoice_id = inv.id
        WHERE inv.created_at >= range_start
        GROUP BY sku
        ORDER BY revenue DESC LIMIT 5
    ) t;

    -- [E] Recent Orders
    SELECT COALESCE(jsonb_agg(t), '[]'::JSONB) INTO recent_orders FROM (
        SELECT id, COALESCE(order_number, left(id::text, 8)) as order_number, COALESCE(customer_name, 'Guest') as customer_name, created_at, status, dispatch_status, COALESCE(total_amount, 0) as total_amount
        FROM public.orders
        ORDER BY created_at DESC LIMIT 10
    ) t;

    -- [F] Stock Value Engine (Natively resolving UOM and Prices)
    -- This block completely eliminates the need for Node.js fallback loops
    WITH active_inventory AS (
        SELECT inv.product_id, inv.quantity, p.category_id, cat.default_price_list_id
        FROM public.inventory_items inv
        JOIN public.products p ON inv.product_id = p.id
        LEFT JOIN public.product_categories cat ON p.category_id = cat.id
        WHERE inv.quantity > 0
    ),
    best_prices AS (
        -- Extracts the best available value (landed CF vs base) and the UOM
        SELECT pli.product_id, pli.price_list_id, pli.price_uom_id,
               COALESCE(
                   (SELECT landed_price FROM public.price_list_item_levels plil WHERE plil.price_list_item_id = pli.id AND customer_level = 'cf' LIMIT 1),
                   pli.base_price, 
                   0
               ) AS best_price
        FROM public.price_list_items pli
    )
    SELECT COALESCE(sum(
        -- Apply UOM quantity conversion logic directly if there is a mismatch
        CASE WHEN u.code = 'PCS' THEN 
             ai.quantity * bp.best_price
        ELSE 
             -- Fallback approximation if direct conversion isn't found
            (ai.quantity / COALESCE((SELECT conversion_factor FROM public.product_uom_conversions cuc WHERE cuc.product_id = ai.product_id AND cuc.to_uom_id = (SELECT id FROM public.uoms WHERE code = 'PCS') LIMIT 1), 1)) * bp.best_price
        END
    ), 0) INTO computed_stock_value
    FROM active_inventory ai
    -- Attempt to directly match the price list ID to the product category's mapped ID first
    JOIN best_prices bp ON ai.product_id = bp.product_id AND (bp.price_list_id = ai.default_price_list_id OR ai.default_price_list_id IS NULL)
    LEFT JOIN public.uoms u ON bp.price_uom_id = u.id;

    -- RETURN FULL DASHBOARD PAYLOAD
    RETURN jsonb_build_object(
        'kpis', jsonb_build_object(
            'totalOrders', total_orders_cur,
            'ordersChangePct', orders_change_pct,
            'totalRevenue', total_revenue_cur,
            'revenueChangePct', revenue_change_pct,
            'pendingOrders', pending_orders_count,
            'stockValue', computed_stock_value
        ),
        'salesSeries', sales_series,
        'topProducts', top_products,
        'recentOrders', recent_orders
    );
END;
$$ LANGUAGE plpgsql;
