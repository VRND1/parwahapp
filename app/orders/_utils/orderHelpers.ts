/**
 * Pure helper functions extracted from Orders page.
 * No state, no side effects, no React hooks.
 */

import type { OrderRow, PaymentRow, InvoiceRow } from '../_types'

// GSTIN validation regex - matches DB constraint
// Format: 2 digits + 5 uppercase letters + 4 digits + 1 uppercase letter + 1 alphanumeric + Z + 1 alphanumeric
export const GSTIN_REGEX = /^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z][0-9A-Z]Z[0-9A-Z]$/

/**
 * Returns Tailwind classes for order/payment/invoice status badges.
 */
export function getStatusColor(status: string): string {
  switch (status) {
    case 'completed': case 'paid': case 'invoiced':
      return 'bg-green-100 text-green-700 border-green-200'
    case 'processing': case 'partial':
      return 'bg-blue-100 text-blue-700 border-blue-200'
    case 'cancelled': case 'unpaid':
      return 'bg-red-100 text-red-700 border-red-200'
    case 'dispatched':
      return 'bg-purple-100 text-purple-700 border-purple-200'
    default:
      return 'bg-gray-100 text-gray-700 border-gray-200'
  }
}

/**
 * Calculates the paid amount for an order from its payments array.
 * Includes POSTED status (ERP), completed, or null status (legacy).
 * Supports both 'amount' (old) and 'amount_received' (new ERP) fields.
 */
export function calculatePaidAmount(orderPayments: PaymentRow[]): number {
  return (orderPayments || [])
    .filter((p) => {
      const status = p.status?.toUpperCase?.() || p.status
      return status === 'POSTED' || status === 'completed' || !status
    })
    .reduce((sum, p) => sum + (p.amount_received ?? p.amount ?? 0), 0)
}

/**
 * Calculates the effective order total.
 * Uses invoice total_amount if available (includes discounts), otherwise uses order total.
 * If multiple invoices exist, sums all their total_amounts.
 */
export function calculateOrderTotal(
  order: Pick<OrderRow, 'total_amount'>,
  invoiceInfo: InvoiceRow | null | undefined,
  allOrderInvoices: InvoiceRow[]
): number {
  const orderSubtotal = order.total_amount ?? 0
  if (allOrderInvoices.length > 0) {
    return allOrderInvoices.reduce((sum, inv) => sum + (inv.total_amount || 0), 0)
  }
  if (invoiceInfo?.total_amount !== undefined && invoiceInfo?.total_amount !== null) {
    return invoiceInfo.total_amount
  }
  return orderSubtotal
}
