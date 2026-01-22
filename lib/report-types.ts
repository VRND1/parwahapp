/**
 * Type definitions for ERP Reports Module
 * These types match the database views defined in reports_views.sql
 * All business logic is computed in DB - frontend only renders
 */

// =============================================================================
// Invoice Register Types
// =============================================================================

export interface InvoiceRegisterRow {
    invoice_id: string
    invoice_number: string
    invoice_date: string
    order_id: string | null
    order_number: string | null
    customer_id: string | null
    customer_name: string | null
    customer_level_snapshot: string | null
    price_list_id: string | null
    price_list_name: string | null
    subtotal_taxable: number
    gst_amount: number
    grand_total: number
    invoice_status: 'pending' | 'paid' | 'cancelled'
    payment_status: 'pending' | 'partial' | 'paid'
    dispatch_status: 'pending' | 'dispatched' | 'delivered'
    created_at: string
}

export interface InvoiceKPIs {
    total_invoices: number
    total_value: number
    today_invoices: number
    today_value: number
    pending_count: number
    paid_count: number
}

// =============================================================================
// Payment Register Types
// =============================================================================

export interface PaymentRegisterRow {
    payment_id: string
    payment_date: string
    customer_id: string | null
    customer_name: string | null
    invoice_id: string | null
    order_id: string | null
    payment_mode: string
    amount: number
    created_by: string | null
    created_at: string
}

// =============================================================================
// Outstanding / Receivables Types
// =============================================================================

export interface OutstandingInvoiceRow {
    invoice_id: string
    invoice_number: string
    invoice_date: string
    customer_id: string | null
    customer_name: string | null
    grand_total: number
    paid_amount: number
    balance_due: number
    ageing_days: number
    ageing_bucket: '0-7' | '8-15' | '16-30' | '31-60' | '60+'
    payment_status: 'unpaid' | 'partial' | 'paid'
}

export interface ReceivablesKPIs {
    total_outstanding: number
    unpaid_count: number
    partial_count: number
    avg_ageing_days: number
}

export interface AgeingBucket {
    bucket: '0-7' | '8-15' | '16-30' | '31-60' | '60+'
    invoice_count: number
    total_amount: number
}

// =============================================================================
// Customer Ledger Types
// =============================================================================

export interface CustomerLedgerRow {
    customer_id: string
    customer_name: string
    txn_date: string
    txn_type: 'invoice' | 'payment'
    ref_no: string
    debit_amount: number
    credit_amount: number
    running_balance?: number // Computed per customer if needed
}

// =============================================================================
// Dispatch Register Types
// =============================================================================

export interface DispatchRegisterRow {
    dispatch_id: string
    dispatch_date: string
    order_id: string | null
    order_number: string | null
    invoice_id: string | null
    invoice_number: string | null
    customer_name: string | null
    dispatch_status: 'dispatched' | 'reversed'
    invoice_status: 'pending' | 'paid' | 'cancelled'
    payment_status: 'pending' | 'partial' | 'paid'
    created_by: string | null
    created_at: string
    last_updated: string | null
}

// =============================================================================
// Sales Summary Types
// =============================================================================

export interface SalesSummaryRow {
    date: string
    invoices_count: number
    taxable_total: number
    gst_total: number
    grand_total: number
}

export interface MonthlySalesSummaryRow {
    month: string
    month_key: string
    month_label: string
    invoices_count: number
    taxable_total: number
    gst_total: number
    grand_total: number
}

export interface ProductSalesRow {
    sku: string
    product_name: string
    category_name: string
    qty_carton_total: number | null
    qty_pcs_total: number | null
    sales_taxable_total: number
    gst_total: number
    sales_grand_total: number
    invoices_count: number
}

// =============================================================================
// Data Quality Types (Admin)
// =============================================================================

export interface DataQualityRow {
    price_list_name: string
    missing_price_list_items_count: number
    missing_levels_count: number
    missing_conversions_count: number
    last_checked_at: string
}

// =============================================================================
// Filter Types
// =============================================================================

export interface ReportFilters {
    dateFrom?: string
    dateTo?: string
    customerId?: string
    invoiceStatus?: string
    paymentStatus?: string
    dispatchStatus?: string
    search?: string
    category?: string
    priceListId?: string
}

// =============================================================================
// Common Report Props
// =============================================================================

export interface ReportPageProps {
    userRole?: string
}

// Customer dropdown option
export interface CustomerOption {
    id: string
    name: string
}

// Category dropdown option
export interface CategoryOption {
    id: string
    name: string
}
