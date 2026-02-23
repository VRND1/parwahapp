-- ═══════════════════════════════════════════════════════════════════════
-- ORDER STATUS LIFECYCLE MANAGEMENT
-- ═══════════════════════════════════════════════════════════════════════
-- Flow: draft → confirmed → processing → completed (or cancelled)
--
-- draft      = Customer placed the order
-- confirmed  = Seller accepted the order  (manual action)
-- processing = Invoice has been generated  (auto-triggered)
-- completed  = Dispatch is done            (auto-triggered)
-- cancelled  = Order was cancelled         (existing logic)
-- ═══════════════════════════════════════════════════════════════════════


-- 1. Auto-set status to 'processing' when invoice is generated
-- This triggers when invoice_status changes to 'invoiced' on the orders table
CREATE OR REPLACE FUNCTION public.auto_advance_order_status_on_invoice()
RETURNS TRIGGER AS $$
BEGIN
    -- When invoice_status changes to 'invoiced' and order isn't cancelled
    IF NEW.invoice_status = 'invoiced' 
       AND OLD.invoice_status IS DISTINCT FROM 'invoiced'
       AND NEW.status != 'cancelled' THEN
        NEW.status := 'processing';
    END IF;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

DROP TRIGGER IF EXISTS trg_order_status_on_invoice ON public.orders;
CREATE TRIGGER trg_order_status_on_invoice
BEFORE UPDATE OF invoice_status ON public.orders
FOR EACH ROW
EXECUTE FUNCTION public.auto_advance_order_status_on_invoice();


-- 2. Auto-set status to 'completed' when dispatch is done
-- This triggers when dispatch_status changes to 'dispatched'
CREATE OR REPLACE FUNCTION public.auto_advance_order_status_on_dispatch()
RETURNS TRIGGER AS $$
BEGIN
    -- When dispatch_status changes to 'dispatched' and order isn't cancelled
    IF NEW.dispatch_status = 'dispatched' 
       AND OLD.dispatch_status IS DISTINCT FROM 'dispatched'
       AND NEW.status != 'cancelled' THEN
        NEW.status := 'completed';
    END IF;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

DROP TRIGGER IF EXISTS trg_order_status_on_dispatch ON public.orders;
CREATE TRIGGER trg_order_status_on_dispatch
BEFORE UPDATE OF dispatch_status ON public.orders
FOR EACH ROW
EXECUTE FUNCTION public.auto_advance_order_status_on_dispatch();


-- 3. Fix existing orders — backfill correct status based on current state
-- Orders that have been dispatched → 'completed'
UPDATE public.orders
SET status = 'completed'
WHERE dispatch_status = 'dispatched'
  AND status != 'cancelled'
  AND status != 'completed';

-- Orders that have invoices but not dispatched → 'processing'
UPDATE public.orders
SET status = 'processing'
WHERE invoice_status = 'invoiced'
  AND dispatch_status != 'dispatched'
  AND status != 'cancelled'
  AND status != 'processing'
  AND status != 'completed';

-- Orders that are still draft with nothing done, keep as 'draft'
-- (no action needed — they're already 'draft')
