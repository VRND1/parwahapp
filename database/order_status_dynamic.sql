-- ═══════════════════════════════════════════════════════════════════════
-- ORDER STATUS DYNAMIC LIFECYCLE MANAGEMENT (FIXED FOR CASCADING TRIGGERS)
-- ═══════════════════════════════════════════════════════════════════════

CREATE OR REPLACE FUNCTION public.update_order_lifecycle_status()
RETURNS TRIGGER AS $$
BEGIN
    -- DO NOT touch cancelled orders
    IF NEW.status = 'cancelled' THEN
        RETURN NEW;
    END IF;

    -- Note: NEW.dispatch_status could have just been changed by 'trg_update_dispatch_status' 
    -- and NEW.invoice_status could have been changed directly.
    -- We must recalculate the status perfectly every time any update happens!

    IF NEW.dispatch_status = 'dispatched' THEN
        NEW.status := 'completed';
    ELSIF NEW.invoice_status = 'invoiced' THEN
        NEW.status := 'processing';
    ELSE
        -- If it was previously processing/completed, but the invoice/dispatch was removed,
        -- downgrade it back to 'confirmed'
        IF OLD.status IN ('processing', 'completed') THEN
             NEW.status := 'confirmed';
        END IF;
    END IF;

    RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;


-- Clean up all old triggers
DROP TRIGGER IF EXISTS trg_order_status_on_invoice ON public.orders;
DROP TRIGGER IF EXISTS trg_order_status_on_dispatch ON public.orders;
DROP TRIGGER IF EXISTS trg_update_order_lifecycle_status ON public.orders;

-- Notice: We removed the "OF column_name" clause. This ensures it fires on ANY update to orders,
-- guaranteeing it catches values updated internally by other BEFORE triggers.
-- We name it "trg_z_update_order_lifecycle_status" ensuring it runs AFTER "trg_update_dispatch_status"
CREATE TRIGGER trg_z_update_order_lifecycle_status
BEFORE UPDATE ON public.orders
FOR EACH ROW
EXECUTE FUNCTION public.update_order_lifecycle_status();


-- ═══════════════════════════════════════════════════════════════════════
-- RE-EVALUATE CURRENT ORDERS
-- ═══════════════════════════════════════════════════════════════════════

UPDATE public.orders
SET status = 'completed'
WHERE dispatch_status = 'dispatched'
  AND status != 'cancelled';

UPDATE public.orders
SET status = 'processing'
WHERE invoice_status = 'invoiced'
  AND dispatch_status != 'dispatched'
  AND status != 'cancelled';

UPDATE public.orders
SET status = 'confirmed'
WHERE invoice_status != 'invoiced'
  AND dispatch_status != 'dispatched'
  AND status IN ('processing', 'completed');
