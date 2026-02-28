/**
 * Lightweight types for the Orders page.
 * These extend the base lib/types.ts definitions with fields
 * that the DB actually returns but the base types omit.
 *
 * NOTE: These are intentionally loose (optional fields, string unions open-ended)
 * to avoid breakage if the DB schema evolves. They exist solely to replace
 * scattered `as any` casts with known field names.
 */

// ─── Extended Order row ──────────────────────────────────────────────────
// Covers every column the orders table (+ Supabase join) may return.
export interface OrderRow {
  id: string
  user_id?: string
  status: string                          // 'draft' | 'pending' | 'submitted' | 'new' | 'confirmed' | 'processing' | 'dispatched' | 'completed' | 'cancelled'
  total_amount: number | null
  created_at: string
  updated_at?: string

  // Fields present in DB but missing from base Order type
  order_number?: string | null
  customer_name?: string | null
  customer_id?: string | null
  customer_level_snapshot?: string | null
  customer_phone?: string | null
  seller_id?: string | null
  created_by?: string | null
  invoice_id?: string | null
  invoice_status?: string | null          // 'pending' | 'invoiced'
  payment_status?: string | null          // 'unpaid' | 'partial' | 'paid'
  dispatch_status?: string | null         // 'not_dispatched' | 'dispatched'
  dispatched_quantity?: number | null
  deleted_at?: string | null
  deletion_reason?: string | null
  price_list_id?: string | null

  // Joined data (from select('*, order_items(*)'))
  order_items?: OrderItemRow[]
}

// ─── Extended OrderItem row ──────────────────────────────────────────────
export interface OrderItemRow {
  id: string
  order_id: string
  product_name?: string | null
  product_id?: string | null
  inventory_item_id?: string | null
  quantity: number
  unit_price?: number | null
  total_price?: number | null
  status?: string
  created_at?: string
  updated_at?: string
  order_uom_id?: string | null
  product_sku?: string | null
  jar_per_carton_snapshot?: number | null  // Pack size saved at order creation
  pack_size?: number | null               // Alias for jar_per_carton_snapshot

  // Enriched by client (UOM code lookup)
  order_uom?: { code: string } | null
}

// ─── Extended OrderWithItems for UI ──────────────────────────────────────
export interface OrderWithItemsExt extends OrderRow {
  order_items: OrderItemRow[]
  total_quantity: number
}

// ─── Payment row ─────────────────────────────────────────────────────────
// Covers both legacy `payments` and new `order_payments` tables.
export interface PaymentRow {
  id: string
  order_id: string
  amount?: number | null
  amount_received?: number | null         // new ERP field
  payment_method?: string | null
  payment_mode?: string | null            // newer field name
  payment_type?: string | null
  status?: string | null                  // 'POSTED' | 'completed' | null
  payment_date?: string | null
  reference_note?: string | null
  created_at: string
  updated_at?: string
}

// ─── Invoice row (lightweight) ───────────────────────────────────────────
export interface InvoiceRow {
  id: string
  invoice_number?: string | null
  order_id: string
  total_amount?: number | null
  category_name?: string | null
  gst_rate?: number | null
  discount_amount?: number | null
  created_at?: string
}

// ─── Profile extension ──────────────────────────────────────────────────
// The base Profile lacks customer_id; this adds it.
export interface ProfileExt {
  id: string
  email?: string
  name?: string
  full_name?: string
  role: string
  status: string
  must_set_password?: boolean
  created_at?: string
  customer_id?: string | null
}

// ─── Dispatch row ────────────────────────────────────────────────────────
export interface DispatchRow {
  id: string
  inventory_item_id: string
  quantity: number
  created_at: string
  is_reversed: boolean
}
