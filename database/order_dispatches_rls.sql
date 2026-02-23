-- ═══════════════════════════════════════════════════════════════════════
-- ORDER DISPATCHES RLS POLICIES
-- ═══════════════════════════════════════════════════════════════════════

-- Ensure RLS is enabled on the table
ALTER TABLE public.order_dispatches ENABLE ROW LEVEL SECURITY;

-- 1. SUPERADMIN POLICIES
-- Superadmins have full read/write access to all dispatches
DROP POLICY IF EXISTS "Superadmin can do all on order_dispatches" ON public.order_dispatches;
CREATE POLICY "Superadmin can do all on order_dispatches" 
ON public.order_dispatches 
FOR ALL 
TO authenticated 
USING (
  EXISTS (
    SELECT 1 FROM public.profiles 
    WHERE profiles.id = auth.uid() AND profiles.role = 'superadmin' AND profiles.status = 'active'
  )
)
WITH CHECK (
  EXISTS (
    SELECT 1 FROM public.profiles 
    WHERE profiles.id = auth.uid() AND profiles.role = 'superadmin' AND profiles.status = 'active'
  )
);

-- 2. OPERATIONS ADMIN POLICIES
-- Operations admins have full read/write access to all dispatches
DROP POLICY IF EXISTS "Ops Admin can do all on order_dispatches" ON public.order_dispatches;
CREATE POLICY "Ops Admin can do all on order_dispatches" 
ON public.order_dispatches 
FOR ALL 
TO authenticated 
USING (
  EXISTS (
    SELECT 1 FROM public.profiles 
    WHERE profiles.id = auth.uid() AND profiles.role = 'operations_admin' AND profiles.status = 'active'
  )
)
WITH CHECK (
  EXISTS (
    SELECT 1 FROM public.profiles 
    WHERE profiles.id = auth.uid() AND profiles.role = 'operations_admin' AND profiles.status = 'active'
  )
);

-- 3. FINANCE & MIS ADMIN POLICIES
-- Finance and MIS can only read dispatches
DROP POLICY IF EXISTS "Readonly admins can read order dispatches" ON public.order_dispatches;
CREATE POLICY "Readonly admins can read order dispatches" 
ON public.order_dispatches 
FOR SELECT 
TO authenticated 
USING (
  EXISTS (
    SELECT 1 FROM public.profiles 
    WHERE profiles.id = auth.uid() AND profiles.role IN ('finance_admin', 'mis_admin', 'readonly_admin') AND profiles.status = 'active'
  )
);

-- 4. CUSTOMER/SELLER POLICIES
-- Sellers and buyers can see dispatches for orders they are involved in
DROP POLICY IF EXISTS "Customers can read their own order dispatches" ON public.order_dispatches;
CREATE POLICY "Customers can read their own order dispatches" 
ON public.order_dispatches 
FOR SELECT 
TO authenticated 
USING (
  EXISTS (
    SELECT 1 FROM public.orders
    WHERE orders.id = order_dispatches.order_id
      AND (
        orders.created_by = auth.uid()
        OR orders.customer_id IN (SELECT customer_id FROM public.profiles WHERE id = auth.uid())
        OR orders.seller_id IN (SELECT customer_id FROM public.profiles WHERE id = auth.uid())
      )
  )
);

-- Sellers can dispatch orders they received; buyers can dispatch their own orders if self-fulfilled
DROP POLICY IF EXISTS "Customers can insert their own order dispatches" ON public.order_dispatches;
CREATE POLICY "Customers can insert their own order dispatches" 
ON public.order_dispatches 
FOR INSERT 
TO authenticated 
WITH CHECK (
  EXISTS (
    SELECT 1 FROM public.orders
    WHERE orders.id = order_dispatches.order_id
      AND (
        orders.created_by = auth.uid()
        OR orders.customer_id IN (SELECT customer_id FROM public.profiles WHERE id = auth.uid())
        OR orders.seller_id IN (SELECT customer_id FROM public.profiles WHERE id = auth.uid())
      )
  )
);

-- Allow updates (e.g. for reversing dispatches)
DROP POLICY IF EXISTS "Customers can update their own order dispatches" ON public.order_dispatches;
CREATE POLICY "Customers can update their own order dispatches" 
ON public.order_dispatches 
FOR UPDATE 
TO authenticated 
USING (
  EXISTS (
    SELECT 1 FROM public.orders
    WHERE orders.id = order_dispatches.order_id
      AND (
        orders.created_by = auth.uid()
        OR orders.customer_id IN (SELECT customer_id FROM public.profiles WHERE id = auth.uid())
        OR orders.seller_id IN (SELECT customer_id FROM public.profiles WHERE id = auth.uid())
      )
  )
);
