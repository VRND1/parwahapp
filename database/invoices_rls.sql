-- Enable RLS on Invoices and Invoice Items
ALTER TABLE public.invoices ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.invoice_items ENABLE ROW LEVEL SECURITY;

-- Drop existing policies if they exist (to avoid conflicts)
DROP POLICY IF EXISTS "Enable read access for authenticated users to invoices" ON public.invoices;
DROP POLICY IF EXISTS "Enable insert access for authenticated users to invoices" ON public.invoices;
DROP POLICY IF EXISTS "Enable update access for authenticated users to invoices" ON public.invoices;
DROP POLICY IF EXISTS "Enable delete access for authenticated users to invoices" ON public.invoices;

DROP POLICY IF EXISTS "Enable read access for authenticated users to invoice_items" ON public.invoice_items;
DROP POLICY IF EXISTS "Enable insert access for authenticated users to invoice_items" ON public.invoice_items;
DROP POLICY IF EXISTS "Enable update access for authenticated users to invoice_items" ON public.invoice_items;
DROP POLICY IF EXISTS "Enable delete access for authenticated users to invoice_items" ON public.invoice_items;

-- Create full access policies for authenticated users on invoices
CREATE POLICY "Enable ALL access for authenticated users to invoices" 
ON public.invoices 
AS PERMISSIVE FOR ALL
TO authenticated
USING (true)
WITH CHECK (true);

-- Create full access policies for authenticated users on invoice_items
CREATE POLICY "Enable ALL access for authenticated users to invoice_items" 
ON public.invoice_items 
AS PERMISSIVE FOR ALL
TO authenticated
USING (true)
WITH CHECK (true);
