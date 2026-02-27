'use client'

/**
 * Invoice View Page - Professional Indian Tax Invoice (ERP Grade)
 * 
 * DESIGN SPECIFICATIONS:
 * - Layout: A4 Standard (210mm x 297mm)
 * - Typography: Inter/Arial, crisp and readable (10px - 14px)
 * - Grid: Strict borders for Compliance (#000)
 * - Alignment: Right-aligned numbers, Left-aligned text
 */

import { useEffect, useState, useRef, Suspense } from 'react'
import { useRouter, useParams, useSearchParams } from 'next/navigation'
import { useAuth, isSupabaseConfigured } from '@/lib/auth'
import { supabase } from '@/lib/supabase'

// --- Interfaces ---

interface Invoice {
  id: string
  invoice_number: string
  order_id: string
  category_id?: string
  category_name?: string
  gst_rate?: number // 5 for confectionery, 18 for batteries/hair dye
  subtotal: number
  discount_type: 'PERCENT' | 'AMOUNT' | null
  discount_value: number
  discount_amount: number
  gst_amount: number
  total_amount: number
  status: string
  created_at: string
}

interface InvoiceItem {
  id: string
  invoice_id: string
  sku: string
  product_name: string
  cartons: number
  jar_per_carton: number // Pack size
  pcs_per_jar: number
  qty_pcs: number
  jar_price: number
  carton_price: number
  line_subtotal: number
  gst_percent: number
  gst_line_amount: number
  line_total: number
  uom_code?: string // UOM from order_items
}

interface ProductInfo {
  hsn_sac?: string | null
  mrp?: number | null
}

interface Order {
  id: string
  order_number?: string
  customer_name?: string
  customer_id?: string
}

// --- Constants ---

const COMPANY_DETAILS = {
  name: 'ParWah Industries',
  address: 'FIRST FLOOR, 3-601/2, PEDDA GOLCONDA, Shamshabad',
  city: 'Hyderabad',
  state: 'Telangana',
  pincode: '501218',
  gstin: '36CEEPK9677P2ZF',
  stateCode: '36',
  contact: '+91-7207149900',
  email: 'info@parwahindustries.com'
}

const BANK_DETAILS = {
  accountName: 'PARWAH INDUSTRIES',
  bankName: 'Bank Of Baroda',
  accountNumber: '80980200001486',
  ifsc: 'BARBOVJBUND',
  branch: 'Bandlaguda, Hyd.'
}

// --- Helpers ---

/**
 * Converts a number to Indian Rupees in words
 * Example: 1250 -> One Thousand Two Hundred Fifty Only
 */
function numberToWords(num: number): string {
  if (num === 0) return 'Zero Only';

  const a = ['', 'One ', 'Two ', 'Three ', 'Four ', 'Five ', 'Six ', 'Seven ', 'Eight ', 'Nine ', 'Ten ', 'Eleven ', 'Twelve ', 'Thirteen ', 'Fourteen ', 'Fifteen ', 'Sixteen ', 'Seventeen ', 'Eighteen ', 'Nineteen '];
  const b = ['', '', 'Twenty', 'Thirty', 'Forty', 'Fifty', 'Sixty', 'Seventy', 'Eighty', 'Ninety'];

  const n = String(num).split(".");
  let mainPart = Number(n[0]);
  const paise = n[1] ? Number(n[1].padEnd(2, '0').slice(0, 2)) : 0;

  const toWords = (amount: number): string => {
    if ((amount = amount.toString() as any).length > 9) return 'Overflow';
    const n = ('000000000' + amount).substr(-9).match(/^(\d{2})(\d{2})(\d{2})(\d{1})(\d{2})$/);
    if (!n) return '';
    let str = '';
    str += (Number(n[1]) !== 0) ? (a[Number(n[1])] || b[n[1][0] as any] + ' ' + a[n[1][1] as any]) + 'Crore ' : '';
    str += (Number(n[2]) !== 0) ? (a[Number(n[2])] || b[n[2][0] as any] + ' ' + a[n[2][1] as any]) + 'Lakh ' : '';
    str += (Number(n[3]) !== 0) ? (a[Number(n[3])] || b[n[3][0] as any] + ' ' + a[n[3][1] as any]) + 'Thousand ' : '';
    str += (Number(n[4]) !== 0) ? (a[Number(n[4])] || b[n[4][0] as any] + ' ' + a[n[4][1] as any]) + 'Hundred ' : '';
    str += (Number(n[5]) !== 0) ? ((str !== '') ? 'and ' : '') + (a[Number(n[5])] || b[n[5][0] as any] + ' ' + a[n[5][1] as any]) : '';
    return str;
  }

  let words = toWords(mainPart).trim() + ' Rupees';
  if (paise > 0) {
    words += ' and ' + toWords(paise).trim() + ' Paise';
  }

  return words + ' Only';
}

// --- Components ---

function InvoiceHeader({ invoice, order }: { invoice: Invoice; order: Order | null }) {
  const invoiceDate = new Date(invoice.created_at).toLocaleDateString('en-GB', {
    day: '2-digit', month: 'short', year: 'numeric'
  })

  return (
    <div style={{ borderBottom: '1px solid #000' }}>
      {/* Title */}
      <div style={{ textAlign: 'center', fontWeight: '800', fontSize: '18px', padding: '10px 0', borderBottom: '1px solid #000', textTransform: 'uppercase', letterSpacing: '2px', backgroundColor: '#f8f9fa' }}>
        Tax Invoice
      </div>

      <div style={{ display: 'flex' }}>
        {/* Company Details (Seller) */}
        <div style={{ width: '50%', padding: '12px', borderRight: '1px solid #000', fontSize: '11px', lineHeight: '1.5' }}>
          <div style={{ fontWeight: 'bold', fontSize: '15px', marginBottom: '6px', color: '#000' }}>{COMPANY_DETAILS.name}</div>
          <div style={{ marginBottom: '4px' }}>{COMPANY_DETAILS.address}</div>
          <div style={{ marginBottom: '8px' }}>{COMPANY_DETAILS.city}, {COMPANY_DETAILS.state} - {COMPANY_DETAILS.pincode}</div>

          <div style={{ display: 'grid', gridTemplateColumns: '80px 1fr', gap: '2px' }}>
            <span style={{ fontWeight: 'bold' }}>GSTIN/UIN:</span>
            <span>{COMPANY_DETAILS.gstin}</span>
            <span style={{ fontWeight: 'bold' }}>State:</span>
            <span>{COMPANY_DETAILS.state} (Code: {COMPANY_DETAILS.stateCode})</span>
            <span style={{ fontWeight: 'bold' }}>Contact:</span>
            <span>{COMPANY_DETAILS.contact}</span>
            <span style={{ fontWeight: 'bold' }}>Email:</span>
            <span>{COMPANY_DETAILS.email}</span>
          </div>
        </div>

        {/* Invoice Meta Data */}
        <div style={{ width: '50%', fontSize: '11px' }}>
          <div style={{ display: 'flex', borderBottom: '1px solid #e0e0e0' }}>
            <div style={{ flex: 1, padding: '8px', borderRight: '1px solid #e0e0e0', backgroundColor: '#fbfbfb', fontWeight: 'bold' }}>Invoice No.</div>
            <div style={{ flex: 1, padding: '8px', fontWeight: 'bold' }}>{invoice.invoice_number}</div>
          </div>
          <div style={{ display: 'flex', borderBottom: '1px solid #e0e0e0' }}>
            <div style={{ flex: 1, padding: '8px', borderRight: '1px solid #e0e0e0', backgroundColor: '#fbfbfb', fontWeight: 'bold' }}>Date</div>
            <div style={{ flex: 1, padding: '8px' }}>{invoiceDate}</div>
          </div>
          <div style={{ display: 'flex', borderBottom: '1px solid #e0e0e0' }}>
            <div style={{ flex: 1, padding: '8px', borderRight: '1px solid #e0e0e0', backgroundColor: '#fbfbfb', fontWeight: 'bold' }}>Buyer Order No.</div>
            <div style={{ flex: 1, padding: '8px' }}>{order?.order_number || '-'}</div>
          </div>
          <div style={{ display: 'flex' }}>
            <div style={{ flex: 1, padding: '8px', borderRight: '1px solid #e0e0e0', backgroundColor: '#fbfbfb', fontWeight: 'bold' }}>Other References</div>
            <div style={{ flex: 1, padding: '8px' }}>-</div>
          </div>
        </div>
      </div>
    </div>
  )
}

function CustomerSection({ order }: { order: Order | null }) {
  return (
    <div style={{ borderBottom: '1px solid #000', display: 'flex', fontSize: '11px' }}>
      {/* Bill To */}
      <div style={{ width: '50%', padding: '12px', borderRight: '1px solid #000' }}>
        <div style={{ fontSize: '10px', color: '#666', textTransform: 'uppercase', letterSpacing: '0.5px', marginBottom: '4px' }}>Bill To (Buyer)</div>
        <div style={{ fontWeight: 'bold', fontSize: '14px', marginBottom: '4px' }}>{order?.customer_name || 'Guest Customer'}</div>
        {/* Placeholder for Address if available in future */}
        <div style={{ color: '#999', fontStyle: 'italic', fontSize: '10px' }}>[Address not provided]</div>
      </div>

      {/* Ship To (Currently same as Bill To) */}
      <div style={{ width: '50%', padding: '12px' }}>
        <div style={{ fontSize: '10px', color: '#666', textTransform: 'uppercase', letterSpacing: '0.5px', marginBottom: '4px' }}>Ship To (Consignee)</div>
        <div style={{ fontWeight: 'bold', fontSize: '14px', marginBottom: '4px' }}>{order?.customer_name || 'Guest Customer'}</div>
        <div style={{ color: '#999', fontStyle: 'italic', fontSize: '10px' }}>[Same as Billing Address]</div>
      </div>
    </div>
  )
}

/**
 * Get the correct pack size text based on product category and UOM
 * Different categories have different UOM hierarchies:
 * - Batteries: CARTON → BOX → SHEET → PCS
 * - Hair Dye: CARTON → BOX → PCS  
 * - Toothbrush (Banat): CARTON → BOX → PCS
 * - Confectionery: CARTON → JAR → PCS
 */
function getPackSizeText(categoryName: string | undefined, uomCode: string, packSize: number): string {
  const category = (categoryName || '').toLowerCase()
  const uom = uomCode.toUpperCase()

  // Batteries: CARTON → BOX → SHEET → PCS
  if (category.includes('batter')) {
    switch (uom) {
      case 'CARTON': return `${packSize} BOX/CARTON`
      case 'BOX': return `${packSize} SHEETS/BOX`
      case 'SHEET': return `${packSize} Pcs/SHEET`
      default: return `${packSize} Pcs/${uom}`
    }
  }

  // Hair Dye: CARTON → BOX → PCS
  if (category.includes('hair') || category.includes('dye')) {
    switch (uom) {
      case 'CARTON': return `${packSize} BOX/CARTON`
      case 'BOX': return `${packSize} Pcs/BOX`
      default: return `${packSize} Pcs/${uom}`
    }
  }

  // Toothbrush / Banat / Oral Care: CARTON → BOX → PCS
  if (category.includes('toothbrush') || category.includes('banat') || category.includes('oral')) {
    switch (uom) {
      case 'CARTON': return `${packSize} BOX/CARTON`
      case 'BOX': return `${packSize} Pcs/BOX`
      default: return `${packSize} Pcs/${uom}`
    }
  }

  // Confectionery (default): CARTON → JAR → PCS
  switch (uom) {
    case 'CARTON': return `${packSize} JAR/CARTON`
    case 'JAR': return `${packSize} Pcs/JAR`
    default: return `${packSize} Pcs/${uom}`
  }
}

function InvoiceTable({ items, productInfoMap, categoryName }: { items: InvoiceItem[], productInfoMap: Record<string, ProductInfo>, categoryName?: string }) {
  const tableHeaderStyle = {
    padding: '8px 4px',
    borderRight: '1px solid #000',
    borderBottom: '1px solid #000',
    textAlign: 'center' as const,
    fontWeight: 'bold' as const,
    fontSize: '10px',
    backgroundColor: '#f0f0f0',
    whiteSpace: 'nowrap' as const
  }

  const tableCellStyle = {
    padding: '8px 4px',
    borderRight: '1px solid #000',
    borderBottom: '1px solid #e0e0e0',
    textAlign: 'center' as const,
    fontSize: '11px',
    verticalAlign: 'top' as const
  }

  return (
    <div style={{ borderBottom: '1px solid #000' }}>
      <table style={{ width: '100%', borderCollapse: 'collapse' }}>
        <thead>
          <tr>
            <th style={{ ...tableHeaderStyle, width: '40px' }}>SI No.</th>
            <th style={{ ...tableHeaderStyle, textAlign: 'left', paddingLeft: '8px' }}>Description of Goods</th>
            <th style={{ ...tableHeaderStyle, width: '80px' }}>HSN/SAC</th>
            <th style={{ ...tableHeaderStyle, width: '80px' }}>MRP</th>
            <th style={{ ...tableHeaderStyle, width: '50px' }}>Qty</th>
            <th style={{ ...tableHeaderStyle, width: '60px' }}>UOM</th>
            <th style={{ ...tableHeaderStyle, width: '90px' }}>Rate/Unit</th>
            <th style={{ ...tableHeaderStyle, width: '100px', borderRight: 'none' }}>Amount</th>
          </tr>
        </thead>
        <tbody>
          {items.map((item, index) => {
            const productInfo = productInfoMap[item.sku] || {}
            const uomCode = item.uom_code || 'CARTON'
            return (
              <tr key={item.id} style={{}}>
                <td style={{ ...tableCellStyle }}>{index + 1}</td>
                <td style={{ ...tableCellStyle, textAlign: 'left', paddingLeft: '8px' }}>
                  <div style={{ fontWeight: '500' }}>{item.product_name}</div>
                  <div style={{ fontSize: '9px', color: '#666', marginTop: '2px' }}>
                    (Pack Size: {getPackSizeText(categoryName, uomCode, item.jar_per_carton)})
                  </div>
                </td>
                <td style={{ ...tableCellStyle }}>{productInfo.hsn_sac || '-'}</td>
                <td style={{ ...tableCellStyle, textAlign: 'right', paddingRight: '8px' }}>
                  {productInfo.mrp ? `₹${productInfo.mrp.toFixed(2)}` : '-'}
                </td>
                <td style={{ ...tableCellStyle, textAlign: 'center', fontWeight: 'bold' }}>
                  {item.cartons}
                </td>
                <td style={{ ...tableCellStyle, textAlign: 'center', fontSize: '10px' }}>
                  {uomCode}
                </td>
                <td style={{ ...tableCellStyle, textAlign: 'right', paddingRight: '8px' }}>
                  ₹{item.carton_price.toFixed(2)}
                </td>
                <td style={{ ...tableCellStyle, borderRight: 'none', textAlign: 'right', paddingRight: '8px', fontWeight: 'bold' }}>
                  ₹{item.line_subtotal.toFixed(2)}
                </td>
              </tr>
            )
          })}
          {/* Add blank rows to fill space if needed, or min-height logic */}
        </tbody>
      </table>
    </div>
  )
}

function InvoiceFooter({ invoice }: { invoice: Invoice }) {
  const amountInWords = numberToWords(Math.round(invoice.total_amount));

  return (
    <div style={{ display: 'flex', fontSize: '11px' }}>
      {/* Left Column: Bank & Words */}
      <div style={{ width: '60%', borderRight: '1px solid #000' }}>
        <div style={{ padding: '12px', borderBottom: '1px solid #000' }}>
          <div style={{ fontSize: '10px', color: '#666', textTransform: 'uppercase', marginBottom: '4px' }}>Amount Chargeable (in words)</div>
          <div style={{ fontWeight: 'bold', fontSize: '12px', fontStyle: 'italic' }}>{amountInWords}</div>
        </div>

        <div style={{ padding: '12px', display: 'flex', gap: '20px' }}>
          <div style={{ flex: 1 }}>
            <div style={{ fontWeight: 'bold', borderBottom: '1px solid #eee', paddingBottom: '4px', marginBottom: '6px' }}>Bank Details</div>
            <div style={{ display: 'grid', gridTemplateColumns: '90px 1fr', gap: '2px', lineHeight: '1.4' }}>
              <span style={{ color: '#555' }}>Bank Name:</span>
              <span style={{ fontWeight: '500' }}>{BANK_DETAILS.bankName}</span>
              <span style={{ color: '#555' }}>A/c No.:</span>
              <span style={{ fontWeight: '500' }}>{BANK_DETAILS.accountNumber}</span>
              <span style={{ color: '#555' }}>Branch:</span>
              <span style={{ fontWeight: '500' }}>{BANK_DETAILS.branch}</span>
              <span style={{ color: '#555' }}>IFSC Code:</span>
              <span style={{ fontWeight: '500' }}>{BANK_DETAILS.ifsc}</span>
            </div>
          </div>

          <div style={{ flex: 1 }}>
            <div style={{ fontWeight: 'bold', borderBottom: '1px solid #eee', paddingBottom: '4px', marginBottom: '6px' }}>Terms & Conditions</div>
            <ul style={{ paddingLeft: '15px', margin: 0, fontSize: '10px', color: '#555', lineHeight: '1.4' }}>
              <li>Goods once sold will not be taken back.</li>
              <li>Interest @ 18% p.a. will be charged if payment is not made within due date.</li>
              <li>Subject to Hyderabad Jurisdiction.</li>
            </ul>
          </div>
        </div>
      </div>

      {/* Right Column: Totals & Signature */}
      <div style={{ width: '40%' }}>
        <div style={{ display: 'flex', borderBottom: '1px solid #e0e0e0' }}>
          <div style={{ flex: 1, padding: '8px', textAlign: 'right', fontWeight: 'bold' }}>Sub Total</div>
          <div style={{ flex: 1, padding: '8px', textAlign: 'right' }}>₹{invoice.subtotal.toFixed(2)}</div>
        </div>
        {/* Discount Row - Only show if discount is applied */}
        {invoice.discount_amount > 0 && (
          <div style={{ display: 'flex', borderBottom: '1px solid #e0e0e0', backgroundColor: '#fff8e6' }}>
            <div style={{ flex: 1, padding: '8px', textAlign: 'right', fontWeight: 'bold', color: '#c77a00' }}>
              Discount {invoice.discount_type === 'PERCENT' ? `(${invoice.discount_value}%)` : ''}
            </div>
            <div style={{ flex: 1, padding: '8px', textAlign: 'right', color: '#c77a00' }}>
              - ₹{invoice.discount_amount.toFixed(2)}
            </div>
          </div>
        )}
        <div style={{ display: 'flex', borderBottom: '1px solid #e0e0e0' }}>
          <div style={{ flex: 1, padding: '8px', textAlign: 'right', fontWeight: 'bold' }}>IGST ({invoice.gst_rate || 5}%)</div>
          <div style={{ flex: 1, padding: '8px', textAlign: 'right' }}>₹{invoice.gst_amount.toFixed(2)}</div>
        </div>
        {/* <div style={{ display: 'flex', borderBottom: '1px solid #e0e0e0' }}>
            <div style={{ flex: 1, padding: '8px', textAlign: 'right', fontWeight: 'bold' }}>Round Off</div>
            <div style={{ flex: 1, padding: '8px', textAlign: 'right' }}>₹0.00</div>
         </div> */}
        <div style={{ display: 'flex', borderBottom: '1px solid #000', backgroundColor: '#e7f3ff' }}>
          <div style={{ flex: 1, padding: '10px', textAlign: 'right', fontWeight: 'bold', fontSize: '14px' }}>Grand Total</div>
          <div style={{ flex: 1, padding: '10px', textAlign: 'right', fontWeight: 'bold', fontSize: '14px' }}>₹{invoice.total_amount.toFixed(2)}</div>
        </div>

        <div style={{ padding: '12px', textAlign: 'center', minHeight: '120px', display: 'flex', flexDirection: 'column', justifyContent: 'flex-end', alignItems: 'flex-end' }}>
          <div style={{ marginBottom: '40px', fontSize: '10px', fontStyle: 'italic', width: '100%', textAlign: 'right', paddingRight: '10px' }}>For {COMPANY_DETAILS.name}</div>
          <div style={{ borderTop: '1px solid #000', width: '80%', margin: '0 10px', textAlign: 'center', paddingTop: '4px', fontSize: '10px', fontWeight: 'bold' }}>
            Authorized Signatory
          </div>
        </div>
      </div>
    </div>
  )
}

// --- Main Page Component ---

function InvoiceContent() {
  const { user, loading: authLoading } = useAuth()
  const router = useRouter()
  const params = useParams()
  const searchParams = useSearchParams()
  const orderId = (params?.orderId as string) || ''
  const invoiceIdParam = searchParams.get('invoiceId') // Get specific invoice ID from URL

  const [invoice, setInvoice] = useState<Invoice | null>(null)
  const [allInvoices, setAllInvoices] = useState<Invoice[]>([]) // All invoices for this order
  const [invoiceItems, setInvoiceItems] = useState<InvoiceItem[]>([])
  const [order, setOrder] = useState<Order | null>(null)
  const [productInfoMap, setProductInfoMap] = useState<Record<string, ProductInfo>>({})
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  // Discount state
  const [discountType, setDiscountType] = useState<'PERCENT' | 'AMOUNT'>('PERCENT')
  const [discountValue, setDiscountValue] = useState<string>('')
  const [isApplyingDiscount, setIsApplyingDiscount] = useState(false)
  const [discountError, setDiscountError] = useState<string | null>(null)

  // Refs
  const fetchedOrderIdRef = useRef<string | null>(null)
  const mountedRef = useRef(true)

  // Refresh invoice from database (single source of truth)
  const refreshInvoice = async () => {
    if (!supabase || !invoice) return

    try {
      const { data: invoiceData, error: invoiceError } = await supabase
        .from('invoices')
        .select('*')
        .eq('id', invoice.id)
        .single()

      if (invoiceError) throw invoiceError
      if (invoiceData && mountedRef.current) {
        setInvoice(invoiceData)

        // Update this invoice in the allInvoices list too
        setAllInvoices(prev => prev.map(inv => inv.id === invoiceData.id ? invoiceData : inv))

        // Initialize discount form with current values
        if (invoiceData.discount_type) {
          setDiscountType(invoiceData.discount_type)
          setDiscountValue(invoiceData.discount_value?.toString() || '')
        }
      }
    } catch (err: any) {
      console.error('Failed to refresh invoice:', err)
    }
  }

  useEffect(() => {
    mountedRef.current = true
    if (authLoading) return
    if (!user) { router.push('/login'); return }
    if (!orderId) return;
    if (fetchedOrderIdRef.current === orderId) return;

    fetchedOrderIdRef.current = orderId
    setLoading(true)

    const fetchData = async () => {
      if (!supabase) {
        setError('Supabase is not configured')
        setLoading(false)
        return
      }
      try {
        // Fetch order
        const { data: orderData } = await supabase.from('orders').select('id, order_number, customer_name, customer_id, invoice_status').eq('id', orderId).single()
        if (orderData) setOrder(orderData)

        // Fetch ALL invoices for this order (may have multiple per category)
        const { data: invoicesData, error: invoicesError } = await supabase
          .from('invoices')
          .select('*')
          .eq('order_id', orderId)
          .order('created_at', { ascending: true })

        if (invoicesError) {
          throw invoicesError
        }

        if (!invoicesData || invoicesData.length === 0) {
          // No invoices exist
          if (orderData && (orderData as any).invoice_status === 'invoiced') {
            if (process.env.NODE_ENV !== 'production') console.log('[Invoice Page] Detected orphaned order, fixing invoice_status...')
            await supabase
              .from('orders')
              .update({
                invoice_id: null,
                invoice_status: 'pending',
                dispatch_status: 'not_dispatched'
              })
              .eq('id', orderId)
          }

          setError('Invoice not found. It may have been deleted. Please go back and generate a new invoice.')
          setLoading(false)
          return
        }

        // Store all invoices for navigation
        setAllInvoices(invoicesData)

        // Select the specific invoice if ID provided, otherwise use first one
        let selectedInvoice = invoicesData[0]
        if (invoiceIdParam) {
          const found = invoicesData.find((inv: any) => inv.id === invoiceIdParam)
          if (found) {
            selectedInvoice = found
          }
        }

        setInvoice(selectedInvoice as Invoice)

        // Fetch Items
        const { data: itemsData } = await supabase
          .from('invoice_items')
          .select('*')
          .eq('invoice_id', selectedInvoice.id)
          .order('created_at', { ascending: true })

        if (itemsData) {
          // Fetch order_items to get order_uom_id for each invoice_item
          const orderItemIds = itemsData.map((i: any) => i.order_item_id).filter(Boolean)

          let uomCodeMap: Record<string, string> = {}
          if (orderItemIds.length > 0) {
            // First get order_items with their order_uom_id
            const { data: orderItemsData } = await supabase
              .from('order_items')
              .select('id, order_uom_id')
              .in('id', orderItemIds)

            if (orderItemsData) {
              // Get unique UOM IDs
              const uomIds = Array.from(new Set(orderItemsData.map((oi: any) => oi.order_uom_id).filter(Boolean)))

              if (uomIds.length > 0) {
                // Fetch UOM codes
                const { data: uomsData } = await supabase
                  .from('uoms')
                  .select('id, code')
                  .in('id', uomIds)

                const uomIdToCode: Record<string, string> = {}
                if (uomsData) {
                  uomsData.forEach((u: any) => { uomIdToCode[u.id] = u.code })
                }

                // Create map from order_item_id to UOM code
                orderItemsData.forEach((oi: any) => {
                  if (oi.order_uom_id && uomIdToCode[oi.order_uom_id]) {
                    uomCodeMap[oi.id] = uomIdToCode[oi.order_uom_id]
                  }
                })
              }
            }
          }

          // Add UOM code to each invoice item
          const itemsWithUom = itemsData.map((item: any) => ({
            ...item,
            uom_code: uomCodeMap[item.order_item_id] || 'CARTON'
          }))
          setInvoiceItems(itemsWithUom)
          // Fetch Products Info
          const skus = itemsData.map((i: any) => i.sku).filter(Boolean)
          if (skus.length > 0 && supabase) {
            const { data: pData } = await supabase.from('products').select('sku, hsn_sac, mrp').in('sku', skus)
            if (pData) {
              const map: any = {}
              pData.forEach((p: any) => { if (p.sku) map[p.sku] = p })
              setProductInfoMap(map)
            }
          }
        }
      } catch (err: any) {
        console.error(err)
        setError(err.message || 'Failed to load invoice')
      } finally {
        if (mountedRef.current) setLoading(false)
      }
    }

    fetchData()
    return () => { mountedRef.current = false }
  }, [orderId, authLoading, user, router])

  // Effect to switch between invoices when invoiceIdParam changes (without full re-fetch)
  useEffect(() => {
    if (!invoiceIdParam || allInvoices.length === 0) return

    const selectedInvoice = allInvoices.find((inv: Invoice) => inv.id === invoiceIdParam)
    if (selectedInvoice && invoice?.id !== invoiceIdParam) {
      setInvoice(selectedInvoice)

      // Fetch invoice items AND product info for the selected invoice
      const fetchItemsAndProducts = async () => {
        if (!supabase) return

        // 1. Fetch invoice items
        const { data: itemsData } = await supabase
          .from('invoice_items')
          .select('*')
          .eq('invoice_id', invoiceIdParam)
          .order('created_at', { ascending: true })

        if (itemsData) {
          // 2. Fetch order_items to get UOM for each invoice item
          const orderItemIds = itemsData.map((i: any) => i.order_item_id).filter(Boolean)
          let uomCodeMap: Record<string, string> = {}

          if (orderItemIds.length > 0) {
            const { data: orderItemsData } = await supabase
              .from('order_items')
              .select('id, order_uom_id')
              .in('id', orderItemIds)

            if (orderItemsData) {
              const uomIds = Array.from(new Set(orderItemsData.map((oi: any) => oi.order_uom_id).filter(Boolean)))

              if (uomIds.length > 0) {
                const { data: uomsData } = await supabase
                  .from('uoms')
                  .select('id, code')
                  .in('id', uomIds)

                const uomIdToCode: Record<string, string> = {}
                if (uomsData) {
                  uomsData.forEach((u: any) => { uomIdToCode[u.id] = u.code })
                }

                orderItemsData.forEach((oi: any) => {
                  if (oi.order_uom_id && uomIdToCode[oi.order_uom_id]) {
                    uomCodeMap[oi.id] = uomIdToCode[oi.order_uom_id]
                  }
                })
              }
            }
          }

          // Add UOM code to each invoice item
          const itemsWithUom = itemsData.map((item: any) => ({
            ...item,
            uom_code: uomCodeMap[item.order_item_id] || 'CARTON'
          }))
          setInvoiceItems(itemsWithUom)

          // 3. Fetch product info (HSN/SAC, MRP) for these items' SKUs
          const skus = itemsData.map((i: any) => i.sku).filter(Boolean)
          if (skus.length > 0) {
            const { data: pData } = await supabase
              .from('products')
              .select('sku, hsn_sac, mrp')
              .in('sku', skus)

            if (pData) {
              const map: Record<string, ProductInfo> = {}
              pData.forEach((p: any) => {
                if (p.sku) map[p.sku] = { hsn_sac: p.hsn_sac, mrp: p.mrp }
              })
              setProductInfoMap(map)
            }
          }
        }
      }
      fetchItemsAndProducts()
    }
  }, [invoiceIdParam, allInvoices])

  if (loading) return <div className="p-8 text-center text-gray-500">Generating Invoice Preview...</div>
  if (error) return <div className="p-8 text-center text-red-500">Error: {error}</div>
  if (!invoice) return <div className="p-8 text-center text-gray-500">No invoice found.</div>

  // Validate and apply discount
  const handleApplyDiscount = async () => {
    if (!supabase || !invoice) return

    setDiscountError(null)

    const value = parseFloat(discountValue)

    // Frontend validation
    if (isNaN(value) || value < 0) {
      setDiscountError('Please enter a valid positive number')
      return
    }

    if (discountType === 'PERCENT' && value > 100) {
      setDiscountError('Percentage must be between 0 and 100')
      return
    }

    if (discountType === 'AMOUNT' && value > invoice.subtotal) {
      setDiscountError(`Amount must not exceed subtotal (₹${invoice.subtotal.toFixed(2)})`)
      return
    }

    setIsApplyingDiscount(true)

    try {
      // Call Supabase RPC to recalculate invoice totals
      const { data, error: rpcError } = await supabase.rpc('recalc_invoice_totals', {
        p_invoice_id: invoice.id,
        p_discount_type: discountType,
        p_discount_value: value
      })

      if (rpcError) throw rpcError

      // Refresh invoice from database (single source of truth)
      await refreshInvoice()

    } catch (err: any) {
      console.error('Failed to apply discount:', err)
      setDiscountError(err.message || 'Failed to apply discount')
    } finally {
      setIsApplyingDiscount(false)
    }
  }

  const handlePrint = () => window.print()

  return (
    <div className="min-h-screen bg-gray-100 p-4 sm:p-8 print:p-0 print:bg-white overflow-x-hidden">
      {/* Controls */}
      <div className="w-full max-w-[210mm] mx-auto mb-6 flex justify-end gap-3 print:hidden">
        <button onClick={() => router.push('/orders')} className="px-4 py-2 bg-white border border-gray-300 rounded shadow-sm text-sm font-medium hover:bg-gray-50">Back</button>
        <button onClick={handlePrint} className="px-4 py-2 bg-blue-600 text-white rounded shadow-sm text-sm font-medium hover:bg-blue-700">Print Invoice</button>
      </div>

      {/* Invoice Navigation - Show when multiple invoices exist */}
      {allInvoices.length > 1 && (
        <div className="w-full max-w-[210mm] mx-auto mb-4 print:hidden">
          <div className="bg-gradient-to-r from-blue-50 to-indigo-50 border border-blue-200 rounded-lg p-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-blue-600 shrink-0" viewBox="0 0 20 20" fill="currentColor">
                  <path d="M7 3a1 1 0 000 2h6a1 1 0 100-2H7zM4 7a1 1 0 011-1h10a1 1 0 110 2H5a1 1 0 01-1-1zM2 11a2 2 0 012-2h12a2 2 0 012 2v4a2 2 0 01-2 2H4a2 2 0 01-2-2v-4z" />
                </svg>
                <span className="font-semibold text-blue-800 text-sm">
                  This order has {allInvoices.length} invoices (by category)
                </span>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-sm text-blue-600 w-full sm:w-auto">Select invoice:</span>
                {allInvoices.map((inv: Invoice, idx: number) => (
                  <button
                    key={inv.id}
                    onClick={() => router.push(`/orders/${orderId}/invoice?invoiceId=${inv.id}`)}
                    className={`px-3 py-1.5 text-sm rounded-md transition-colors ${invoice?.id === inv.id
                      ? 'bg-blue-600 text-white font-semibold'
                      : 'bg-white text-blue-700 border border-blue-300 hover:bg-blue-100'
                      }`}
                    title={inv.category_name ? `${inv.category_name} - GST ${inv.gst_rate || 5}%` : ''}
                  >
                    {inv.invoice_number}
                    {inv.gst_rate && inv.gst_rate !== 5 && (
                      <span className="ml-1 text-[10px] bg-orange-200 text-orange-800 px-1 rounded">{inv.gst_rate}%</span>
                    )}
                  </button>
                ))}
              </div>
            </div>
            {invoice?.category_name && (
              <div className="mt-3 text-sm text-blue-700">
                Current: <span className="font-medium">{invoice.category_name}</span> |
                GST Rate: <span className="font-medium">{invoice.gst_rate || 5}%</span>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Invoice Sheet */}
      <div className="w-full overflow-x-auto pb-4 print:pb-0 print:overflow-visible">
        <div className="w-[210mm] min-w-[210mm] mx-auto bg-white border border-gray-300 shadow-lg print:shadow-none print:border-none print:w-[210mm] overflow-hidden">
          <div style={{ border: '1px solid #000', margin: '15mm' }}>
            <InvoiceHeader invoice={invoice} order={order} />
            <CustomerSection order={order} />
            <InvoiceTable items={invoiceItems} productInfoMap={productInfoMap} categoryName={invoice?.category_name} />
            <InvoiceFooter invoice={invoice} />
          </div>
        </div>
      </div>

      {/* Discount Section - Hidden during print */}
      <div className="w-full max-w-[210mm] mx-auto mt-6 print:hidden">
        <div className="bg-white border border-gray-300 rounded-lg shadow-sm p-4 sm:p-6">
          <h3 className="text-lg font-semibold text-gray-800 mb-4 flex items-center gap-2">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-amber-500" viewBox="0 0 20 20" fill="currentColor">
              <path fillRule="evenodd" d="M5 2a2 2 0 00-2 2v14l3.5-2 3.5 2 3.5-2 3.5 2V4a2 2 0 00-2-2H5zm2.5 3a1.5 1.5 0 100 3 1.5 1.5 0 000-3zm6.207.293a1 1 0 00-1.414 0l-6 6a1 1 0 101.414 1.414l6-6a1 1 0 000-1.414zM12.5 10a1.5 1.5 0 100 3 1.5 1.5 0 000-3z" clipRule="evenodd" />
            </svg>
            Apply Discount
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-end">
            {/* Discount Type */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Discount Type
              </label>
              <select
                value={discountType}
                onChange={(e) => setDiscountType(e.target.value as 'PERCENT' | 'AMOUNT')}
                className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              >
                <option value="PERCENT">Percentage (%)</option>
                <option value="AMOUNT">Fixed Amount (₹)</option>
              </select>
            </div>

            {/* Discount Value */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Discount Value {discountType === 'PERCENT' ? '(0-100)' : `(Max: ₹${invoice.subtotal.toFixed(2)})`}
              </label>
              <div className="relative">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500">
                  {discountType === 'PERCENT' ? '%' : '₹'}
                </span>
                <input
                  type="number"
                  step="0.01"
                  min="0"
                  max={discountType === 'PERCENT' ? 100 : invoice.subtotal}
                  value={discountValue}
                  onChange={(e) => {
                    setDiscountValue(e.target.value)
                    setDiscountError(null)
                  }}
                  placeholder="Enter value"
                  className="w-full pl-8 pr-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                />
              </div>
            </div>

            {/* Apply Button */}
            <div>
              <button
                onClick={handleApplyDiscount}
                disabled={isApplyingDiscount || !discountValue}
                className="w-full px-4 py-2 bg-amber-500 text-white rounded-md shadow-sm font-medium hover:bg-amber-600 focus:outline-none focus:ring-2 focus:ring-amber-500 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              >
                {isApplyingDiscount ? (
                  <span className="flex items-center justify-center gap-2">
                    <svg className="animate-spin h-4 w-4" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                    Applying...
                  </span>
                ) : 'Apply Discount'}
              </button>
            </div>
          </div>

          {/* Error Message */}
          {discountError && (
            <div className="mt-3 p-3 bg-red-50 border border-red-200 rounded-md text-red-700 text-sm">
              {discountError}
            </div>
          )}

          {/* Current Discount Info */}
          {invoice.discount_amount > 0 && (
            <div className="mt-4 p-4 bg-amber-50 border border-amber-200 rounded-md">
              <div className="flex items-center justify-between text-sm">
                <span className="font-medium text-amber-800">Current Discount Applied:</span>
                <span className="text-amber-700">
                  {invoice.discount_type === 'PERCENT'
                    ? `${invoice.discount_value}% = ₹${invoice.discount_amount.toFixed(2)}`
                    : `₹${invoice.discount_amount.toFixed(2)}`
                  }
                </span>
              </div>
              <div className="mt-2 text-xs text-amber-600">
                GST (5%) is calculated on the discounted subtotal of ₹{(invoice.subtotal - invoice.discount_amount).toFixed(2)}
              </div>
            </div>
          )}

          {/* Summary */}
          <div className="mt-4 pt-4 border-t border-gray-200">
            <div className="grid grid-cols-2 gap-2 text-sm">
              <div className="text-gray-600">Subtotal (before discount):</div>
              <div className="text-right font-medium">₹{invoice.subtotal.toFixed(2)}</div>

              <div className="text-gray-600">Discount:</div>
              <div className="text-right font-medium text-amber-600">
                {invoice.discount_amount > 0 ? `- ₹${invoice.discount_amount.toFixed(2)}` : '₹0.00'}
              </div>

              <div className="text-gray-600">GST (5%):</div>
              <div className="text-right font-medium">₹{invoice.gst_amount.toFixed(2)}</div>

              <div className="text-gray-800 font-semibold pt-2 border-t border-gray-100">Final Total:</div>
              <div className="text-right font-bold text-lg text-gray-800 pt-2 border-t border-gray-100">
                ₹{invoice.total_amount.toFixed(2)}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Print Styles */}
      <style jsx global>{`
        @media print {
          @page { margin: 0; size: A4; }
          body { -webkit-print-color-adjust: exact; margin: 0; padding: 0; background: white; }
        }
      `}</style>
    </div>
  )
}

export default function InvoicePage() {
  return (
    <Suspense fallback={<div className="p-8 text-center text-gray-500">Loading invoice...</div>}>
      <InvoiceContent />
    </Suspense>
  )
}
