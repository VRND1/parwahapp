-- ═══════════════════════════════════════════════════════════════════════
-- FIX: ORDER TOTAL SHOULD INCLUDE GST
-- ═══════════════════════════════════════════════════════════════════════
-- Currently recalc_order_totals() computes total_amount = SUM(quantity * unit_price)
-- which is the subtotal WITHOUT GST. This causes confusion because the invoice
-- total (which includes GST) is different from the order total.
--
-- Fix: Include GST in the order total by joining order_items -> inventory_items -> products
-- to get each product's gst_percent, then adding it to the line total.

CREATE OR REPLACE FUNCTION public.recalc_order_totals(p_order_id uuid) RETURNS void
LANGUAGE plpgsql
AS $$
BEGIN
  UPDATE public.orders o
  SET total_amount = COALESCE((
        SELECT SUM(
          oi.total_price + ROUND(oi.total_price * COALESCE(p.gst_percent, 0) / 100, 2)
        )
        FROM public.order_items oi
        LEFT JOIN public.inventory_items ii ON ii.id = oi.inventory_item_id
        LEFT JOIN public.products p ON p.sku = ii.sku
        WHERE oi.order_id = p_order_id
      ), 0),
      updated_at = now()
  WHERE o.id = p_order_id;
END;
$$;

-- Also fix the add_order_item_priced function that directly adds to total_amount
-- (line 149-152 in schema.sql). This function sets total_amount += unit_price * quantity
-- but should also include GST. However, since recalc_order_totals runs via the trigger
-- trg_order_items_recalc_totals AFTER INSERT, it will override it correctly.
-- So no change needed there — the trigger ensures the final value is correct.

-- ═══════════════════════════════════════════════════════════════════════
-- BACKFILL: Recalculate totals for ALL existing orders to include GST
-- ═══════════════════════════════════════════════════════════════════════
-- This updates every non-cancelled order's total_amount to include GST
UPDATE public.orders o
SET total_amount = COALESCE((
      SELECT SUM(
        oi.total_price + ROUND(oi.total_price * COALESCE(p.gst_percent, 0) / 100, 2)
      )
      FROM public.order_items oi
      LEFT JOIN public.inventory_items ii ON ii.id = oi.inventory_item_id
      LEFT JOIN public.products p ON p.sku = ii.sku
      WHERE oi.order_id = o.id
    ), 0),
    updated_at = now()
WHERE o.status != 'cancelled';
