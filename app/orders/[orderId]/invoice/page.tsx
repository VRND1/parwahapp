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

import { useEffect, useState, useRef } from 'react'
import { useRouter, useParams } from 'next/navigation'
import { useAuth, isSupabaseConfigured } from '@/lib/auth'
import { supabase } from '@/lib/supabase'

// --- Interfaces ---

interface Invoice {
  id: string
  invoice_number: string
  order_id: string
  subtotal: number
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

function InvoiceTable({ items, productInfoMap }: { items: InvoiceItem[], productInfoMap: Record<string, ProductInfo> }) {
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
            <th style={{ ...tableHeaderStyle, width: '80px' }}>Qty (Ctns)</th>
            <th style={{ ...tableHeaderStyle, width: '90px' }}>Rate / Ctn</th>
            <th style={{ ...tableHeaderStyle, width: '100px', borderRight: 'none' }}>Amount</th>
          </tr>
        </thead>
        <tbody>
          {items.map((item, index) => {
            const productInfo = productInfoMap[item.sku] || {}
            return (
              <tr key={item.id} style={{}}>
                <td style={{ ...tableCellStyle }}>{index + 1}</td>
                <td style={{ ...tableCellStyle, textAlign: 'left', paddingLeft: '8px' }}>
                  <div style={{ fontWeight: '500' }}>{item.product_name}</div>
                  <div style={{ fontSize: '9px', color: '#666', marginTop: '2px' }}>
                    (Pack Size: {item.jar_per_carton} Pcs/Ctn)
                  </div>
                </td>
                <td style={{ ...tableCellStyle }}>{productInfo.hsn_sac || '-'}</td>
                <td style={{ ...tableCellStyle, textAlign: 'right', paddingRight: '8px' }}>
                  {productInfo.mrp ? `₹${productInfo.mrp.toFixed(2)}` : '-'}
                </td>
                <td style={{ ...tableCellStyle, textAlign: 'right', paddingRight: '8px' }}>
                  <div style={{ fontWeight: 'bold' }}>{item.cartons}</div>
                  {item.qty_pcs > 0 && <span style={{ fontSize: '9px', color: '#666' }}>({item.qty_pcs} Pcs)</span>}
                </td>
                <td style={{ ...tableCellStyle, textAlign: 'right', paddingRight: '8px' }}>
                  ₹{item.carton_price.toFixed(2)}
                </td>
                <td style={{ ...tableCellStyle, borderRight: 'none', textAlign: 'right', paddingRight: '8px', fontWeight: 'bold' }}>
                  ₹{item.line_total.toFixed(2)}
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
        <div style={{ display: 'flex', borderBottom: '1px solid #e0e0e0' }}>
          <div style={{ flex: 1, padding: '8px', textAlign: 'right', fontWeight: 'bold' }}>IGST (5%)</div>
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

export default function InvoicePage() {
  const { user, loading: authLoading } = useAuth()
  const router = useRouter()
  const params = useParams()
  const orderId = (params?.orderId as string) || ''

  const [invoice, setInvoice] = useState<Invoice | null>(null)
  const [invoiceItems, setInvoiceItems] = useState<InvoiceItem[]>([])
  const [order, setOrder] = useState<Order | null>(null)
  const [productInfoMap, setProductInfoMap] = useState<Record<string, ProductInfo>>({})
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  // Refs
  const fetchedOrderIdRef = useRef<string | null>(null)
  const mountedRef = useRef(true)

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

        // Fetch invoice - use maybeSingle to handle case when invoice doesn't exist
        const { data: invoiceData, error: invoiceError } = await supabase
          .from('invoices')
          .select('*')
          .eq('order_id', orderId)
          .maybeSingle()

        if (invoiceError && invoiceError.code !== 'PGRST116') {
          throw invoiceError
        }

        if (!invoiceData) {
          // Invoice doesn't exist - this is an orphaned order
          // Fix the order's invoice_status if it's marked as invoiced
          if (orderData && (orderData as any).invoice_status === 'invoiced') {
            console.log('[Invoice Page] Detected orphaned order, fixing invoice_status...')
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

        setInvoice(invoiceData)

        // Fetch Items
        const { data: itemsData } = await supabase.from('invoice_items').select('*').eq('invoice_id', invoiceData.id).order('created_at', { ascending: true })

        if (itemsData) {
          setInvoiceItems(itemsData)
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

  if (loading) return <div className="p-8 text-center text-gray-500">Generating Invoice Preview...</div>
  if (error) return <div className="p-8 text-center text-red-500">Error: {error}</div>
  if (!invoice) return <div className="p-8 text-center text-gray-500">No invoice found.</div>

  const handlePrint = () => window.print()

  return (
    <div className="min-h-screen bg-gray-100 p-8 print:p-0 print:bg-white">
      {/* Controls */}
      <div className="max-w-[210mm] mx-auto mb-6 flex justify-end gap-3 print:hidden">
        <button onClick={() => router.push('/orders')} className="px-4 py-2 bg-white border border-gray-300 rounded shadow-sm text-sm font-medium hover:bg-gray-50">Back</button>
        <button onClick={handlePrint} className="px-4 py-2 bg-blue-600 text-white rounded shadow-sm text-sm font-medium hover:bg-blue-700">Print Invoice</button>
      </div>

      {/* Invoice Sheet */}
      <div className="max-w-[210mm] mx-auto bg-white border border-gray-300 shadow-lg print:shadow-none print:border-none print:w-[210mm] print:h-auto overflow-hidden">
        <div style={{ border: '1px solid #000', margin: '15mm' }}>
          <InvoiceHeader invoice={invoice} order={order} />
          <CustomerSection order={order} />
          <InvoiceTable items={invoiceItems} productInfoMap={productInfoMap} />
          <InvoiceFooter invoice={invoice} />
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
