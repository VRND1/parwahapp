'use client'

/**
 * Reports → Invoice Register Page
 * Route: /reports/invoices
 * 
 * QUERIES: v_invoice_register view ONLY
 * Confirmed columns: invoice_id, invoice_number, invoice_date, order_id, customer_id, 
 *                    customer_name, customer_level_snapshot, price_list_id, price_list_name,
 *                    subtotal_taxable, discount_type, discount_value, discount_amount,
 *                    taxable_after_discount, gst_amount, grand_total, paid_amount, balance_due,
 *                    payment_status, invoice_status, dispatch_status
 */

import { useEffect, useState, useCallback, useRef, useMemo } from 'react'
import { useRouter } from 'next/navigation'
import { useAuth, isSupabaseConfigured } from '@/lib/auth'
import { supabase } from '@/lib/supabase'
import { ReportPageLayout, ReportLoadingState, ReportAccessDenied } from '@/app/components/reports/ReportPageLayout'
import { KPICard, KPIGrid } from '@/app/components/reports/KPICard'
import { DataTable, Column } from '@/app/components/reports/DataTable'
import {
    FileText,
    DollarSign,
    AlertTriangle,
    RefreshCw,
    Download,
    Search,
    CreditCard,
    Truck,
    CheckCircle,
    Trash2,
    X
} from 'lucide-react'

// View row type - EXACT match to v_invoice_register
interface InvoiceRow {
    invoice_id: string
    invoice_number: string
    invoice_date: string
    order_id: string
    customer_id: string
    customer_name: string
    customer_level_snapshot: string | null
    price_list_id: string | null
    price_list_name: string | null
    subtotal_taxable: number
    discount_type: string | null
    discount_value: number
    discount_amount: number
    taxable_after_discount: number
    gst_amount: number
    grand_total: number
    paid_amount: number
    balance_due: number
    payment_status: string
    invoice_status: string
    dispatch_status: string
}

export default function InvoiceRegisterPage() {
    const { user, profile, loading: authLoading } = useAuth()
    const router = useRouter()

    // State
    const [data, setData] = useState<InvoiceRow[]>([])
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState<string | null>(null)
    const [isPermissionError, setIsPermissionError] = useState(false)

    // Filters
    const [dateFrom, setDateFrom] = useState<string>('')
    const [dateTo, setDateTo] = useState<string>('')
    const [search, setSearch] = useState('')
    const [paymentStatus, setPaymentStatus] = useState('')

    // Delete state
    const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null)
    const [deleteConfirmInvoice, setDeleteConfirmInvoice] = useState<string | null>(null)
    const [deleteConfirmOrderId, setDeleteConfirmOrderId] = useState<string | null>(null)
    const [deleting, setDeleting] = useState(false)
    const [deleteError, setDeleteError] = useState<string | null>(null)
    const [successMessage, setSuccessMessage] = useState<string | null>(null)

    // Refs
    const fetchingRef = useRef(false)
    const mountedRef = useRef(true)

    // Role checks
    const canAccessReports = useMemo(() =>
        ['superadmin', 'mis_admin', 'admin', 'finance_admin'].includes(profile?.role || ''),
        [profile?.role]
    )

    // Only superadmin can delete invoices
    const canDeleteInvoices = useMemo(() => profile?.role === 'superadmin', [profile?.role])

    // Format currency
    const formatCurrency = (amount: number) => {
        return new Intl.NumberFormat('en-IN', {
            style: 'currency',
            currency: 'INR',
            minimumFractionDigits: 0,
            maximumFractionDigits: 0
        }).format(amount || 0)
    }

    // Format date
    const formatDate = (dateString: string) => {
        if (!dateString) return '-'
        return new Date(dateString).toLocaleDateString('en-IN', {
            day: '2-digit',
            month: 'short',
            year: 'numeric'
        })
    }

    // Status badge
    const getStatusBadge = (status: string, type: 'payment' | 'invoice' | 'dispatch') => {
        const configs = {
            payment: {
                paid: 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400',
                partial: 'bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-400',
                unpaid: 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400',
                pending: 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400'
            },
            invoice: {
                confirmed: 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400',
                pending: 'bg-gray-100 text-gray-600 dark:bg-gray-700 dark:text-gray-400',
                cancelled: 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400'
            },
            dispatch: {
                dispatched: 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400',
                pending: 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400',
                not_dispatched: 'bg-gray-100 text-gray-600 dark:bg-gray-700 dark:text-gray-400'
            }
        }

        const colorClass = configs[type][status as keyof typeof configs[typeof type]] ||
            'bg-gray-100 text-gray-600 dark:bg-gray-700 dark:text-gray-400'

        return (
            <span className={`px-2 py-1 rounded-full text-xs font-medium capitalize ${colorClass}`}>
                {status?.replace(/_/g, ' ') || 'Unknown'}
            </span>
        )
    }

    // KPI Cards - computed from returned rows ONLY
    const kpis = useMemo(() => ({
        total_invoices: data.length,
        total_sales: data.reduce((sum, r) => sum + (r.grand_total || 0), 0),
        total_paid: data.reduce((sum, r) => sum + (r.paid_amount || 0), 0),
        total_balance: data.reduce((sum, r) => sum + (r.balance_due || 0), 0),
        paid_count: data.filter(r => r.payment_status === 'paid').length,
        pending_count: data.filter(r => r.payment_status !== 'paid').length
    }), [data])

    // Fetch from v_invoice_register view ONLY
    const fetchData = useCallback(async () => {
        if (!supabase || !mountedRef.current || fetchingRef.current) return

        fetchingRef.current = true
        setLoading(true)
        setError(null)
        setIsPermissionError(false)

        try {
            // DEBUG: Log current user
            const { data: userData } = await supabase.auth.getUser()
            console.log('[Invoice Register] User ID:', userData?.user?.id)
            console.log('[Invoice Register] Querying view: v_invoice_register')

            // Query view ONLY - NO joins, NO embeds
            let query = supabase
                .from('v_invoice_register')
                .select('*')
                .order('invoice_date', { ascending: false })

            // Apply filters
            if (dateFrom) {
                query = query.gte('invoice_date', dateFrom)
            }
            if (dateTo) {
                query = query.lte('invoice_date', dateTo)
            }
            if (paymentStatus) {
                query = query.eq('payment_status', paymentStatus)
            }
            if (search.trim()) {
                const q = search.trim()
                query = query.or(`customer_name.ilike.%${q}%,invoice_number.ilike.%${q}%`)
            }

            const { data: rows, error: fetchError } = await query.limit(500)

            // DEBUG: Log results
            console.log('[Invoice Register] Error:', fetchError?.message, fetchError?.details, fetchError?.code)
            console.log('[Invoice Register] Rows:', rows?.length)
            if (rows && rows.length > 0) {
                console.log('[Invoice Register] Sample row keys:', Object.keys(rows[0]))
            }

            if (fetchError) {
                const msg = (fetchError.message || '').toLowerCase()
                const isPermErr = msg.includes('permission denied') ||
                    msg.includes('row level security') ||
                    msg.includes('rls') ||
                    fetchError.code === '42501'
                setIsPermissionError(isPermErr)
                throw fetchError
            }

            if (mountedRef.current) {
                setData(rows || [])
            }
        } catch (err: any) {
            console.error('[Invoice Register] Error:', err)
            if (mountedRef.current) {
                setError(err.message || 'Failed to fetch data')
            }
        } finally {
            if (mountedRef.current) {
                setLoading(false)
            }
            fetchingRef.current = false
        }
    }, [dateFrom, dateTo, paymentStatus, search])

    // Export to CSV
    const exportCSV = () => {
        if (data.length === 0) return

        const headers = ['Invoice No', 'Date', 'Customer', 'Price List', 'Subtotal', 'Discount', 'Taxable After Discount', 'GST', 'Total', 'Paid', 'Balance', 'Payment Status', 'Dispatch Status']
        const rows = data.map(r => [
            r.invoice_number,
            r.invoice_date,
            `"${r.customer_name}"`,
            r.price_list_name || '',
            r.subtotal_taxable,
            r.discount_amount || 0,
            r.taxable_after_discount || r.subtotal_taxable,
            r.gst_amount,
            r.grand_total,
            r.paid_amount,
            r.balance_due,
            r.payment_status,
            r.dispatch_status
        ])

        const csv = [headers.join(','), ...rows.map(r => r.join(','))].join('\n')
        const blob = new Blob([csv], { type: 'text/csv' })
        const url = URL.createObjectURL(blob)
        const a = document.createElement('a')
        a.href = url
        a.download = `invoice-register-${new Date().toISOString().split('T')[0]}.csv`
        a.click()
    }

    // Delete invoice handler - CASCADE DELETE (payments, reset dispatch, clear invoice reference)
    const handleDeleteInvoice = async (invoiceId: string, orderId?: string) => {
        if (!supabase || !canDeleteInvoices) {
            setDeleteError('You do not have permission to delete invoices')
            return
        }

        setDeleting(true)
        setDeleteError(null)

        try {
            console.log('[Invoice Delete] Starting cascade delete for invoice:', invoiceId, 'order:', orderId)

            // Step 1: Delete all payments linked to this invoice
            const { error: paymentsError } = await supabase
                .from('payments')
                .delete()
                .eq('invoice_id', invoiceId)

            if (paymentsError) {
                console.warn('[Invoice Delete] Warning deleting payments:', paymentsError.message)
                // Continue even if no payments exist or there's a non-critical error
            } else {
                console.log('[Invoice Delete] Payments deleted successfully')
            }

            // Step 2: Clear invoice_id, reset invoice_status and dispatch status on the order
            // This is REQUIRED because orders.invoice_id has a foreign key to invoices.id
            // Also reset invoice_status so the Orders page shows "Generate Invoice" button again
            if (orderId) {
                const { error: orderUpdateError } = await supabase
                    .from('orders')
                    .update({
                        invoice_id: null,
                        invoice_status: 'pending',  // Reset so "Generate Invoice" button shows
                        dispatch_status: 'not_dispatched'
                    })
                    .eq('id', orderId)

                if (orderUpdateError) {
                    console.error('[Invoice Delete] Error clearing invoice reference on order:', orderUpdateError.message)
                    setDeleteError(`Failed to unlink invoice from order: ${orderUpdateError.message}`)
                    return
                } else {
                    console.log('[Invoice Delete] Order invoice_id, invoice_status, and dispatch_status reset successfully')
                }
            }

            // Step 3: Delete the invoice (now safe because order no longer references it)
            const { error: deleteError } = await supabase
                .from('invoices')
                .delete()
                .eq('id', invoiceId)

            if (deleteError) {
                console.error('Error deleting invoice:', deleteError)
                if (deleteError.message.includes('foreign key') || deleteError.message.includes('violates') || deleteError.code === '23503') {
                    setDeleteError('Cannot delete this invoice. There may be other records still linked to it.')
                } else if (deleteError.message.includes('permission') || deleteError.message.includes('policy')) {
                    setDeleteError('Permission denied. Database policies may be blocking this delete.')
                } else {
                    setDeleteError(`Failed to delete invoice: ${deleteError.message}`)
                }
                return
            }

            // Success - refresh data
            setSuccessMessage('Invoice and all related records deleted successfully. You can now delete the order.')
            setDeleteConfirmId(null)
            setDeleteConfirmInvoice(null)
            setDeleteConfirmOrderId(null)
            await fetchData()

            // Clear success message after 5 seconds
            setTimeout(() => setSuccessMessage(null), 5000)
        } catch (err: any) {
            console.error('Error in handleDeleteInvoice:', err)
            setDeleteError(err.message || 'Failed to delete invoice')
        } finally {
            setDeleting(false)
        }
    }

    // Initial load
    useEffect(() => {
        mountedRef.current = true

        if (!authLoading && !user) {
            router.push('/login')
            return
        }

        if (!authLoading && profile && !canAccessReports) {
            return
        }

        if (!authLoading && user && profile && canAccessReports) {
            fetchData()
        }

        return () => { mountedRef.current = false }
    }, [user, profile, authLoading, canAccessReports, router, fetchData])

    // Table columns - render view fields directly
    const columns: Column<InvoiceRow>[] = useMemo(() => [
        {
            key: 'invoice_number',
            header: 'Invoice No',
            sortable: true,
            render: (row) => (
                <span className="text-gray-900 dark:text-white font-medium font-mono">
                    {row.invoice_number}
                </span>
            )
        },
        {
            key: 'invoice_date',
            header: 'Date',
            sortable: true,
            render: (row) => (
                <span className="text-gray-600 dark:text-gray-400">
                    {formatDate(row.invoice_date)}
                </span>
            )
        },
        {
            key: 'customer_name',
            header: 'Customer',
            sortable: true,
            render: (row) => (
                <div>
                    <span className="text-gray-700 dark:text-gray-300">{row.customer_name}</span>
                    {row.customer_level_snapshot && (
                        <span className="ml-2 px-1.5 py-0.5 text-xs bg-gray-100 dark:bg-gray-700 rounded">
                            {row.customer_level_snapshot}
                        </span>
                    )}
                </div>
            )
        },
        {
            key: 'price_list_name',
            header: 'Price List',
            render: (row) => (
                <span className="text-gray-500 dark:text-gray-400 text-sm">
                    {row.price_list_name || '-'}
                </span>
            )
        },
        {
            key: 'subtotal_taxable',
            header: 'Subtotal',
            align: 'right',
            render: (row) => (
                <span className="text-gray-600 dark:text-gray-400">
                    {formatCurrency(row.subtotal_taxable)}
                </span>
            )
        },
        {
            key: 'discount_amount',
            header: 'Discount',
            align: 'right',
            render: (row) => (
                <span className={row.discount_amount > 0 ? 'text-amber-600 dark:text-amber-400 font-medium' : 'text-gray-400 dark:text-gray-500'}>
                    {row.discount_amount > 0 ? (
                        <span title={row.discount_type === 'PERCENT' ? `${row.discount_value}%` : 'Fixed'}>
                            {formatCurrency(row.discount_amount)}
                        </span>
                    ) : '—'}
                </span>
            )
        },
        {
            key: 'taxable_after_discount',
            header: 'Taxable',
            align: 'right',
            render: (row) => (
                <span className="text-gray-600 dark:text-gray-400">
                    {formatCurrency(row.taxable_after_discount || row.subtotal_taxable)}
                </span>
            )
        },
        {
            key: 'gst_amount',
            header: 'GST',
            align: 'right',
            render: (row) => (
                <span className="text-gray-500 dark:text-gray-500">
                    {formatCurrency(row.gst_amount)}
                </span>
            )
        },
        {
            key: 'grand_total',
            header: 'Total',
            align: 'right',
            sortable: true,
            render: (row) => (
                <span className="font-bold text-gray-900 dark:text-white">
                    {formatCurrency(row.grand_total)}
                </span>
            )
        },
        {
            key: 'paid_amount',
            header: 'Paid',
            align: 'right',
            render: (row) => (
                <span className="text-green-600 dark:text-green-400">
                    {formatCurrency(row.paid_amount)}
                </span>
            )
        },
        {
            key: 'balance_due',
            header: 'Balance',
            align: 'right',
            render: (row) => (
                <span className={row.balance_due > 0 ? 'text-red-600 dark:text-red-400 font-medium' : 'text-gray-500'}>
                    {formatCurrency(row.balance_due)}
                </span>
            )
        },
        {
            key: 'payment_status',
            header: 'Payment',
            render: (row) => getStatusBadge(row.payment_status, 'payment')
        },
        {
            key: 'dispatch_status',
            header: 'Dispatch',
            render: (row) => getStatusBadge(row.dispatch_status, 'dispatch')
        },
        // Actions column - only for superadmin
        ...(canDeleteInvoices ? [{
            key: 'actions' as keyof InvoiceRow,
            header: 'Actions',
            align: 'center' as const,
            render: (row: InvoiceRow) => (
                <button
                    onClick={(e) => {
                        e.stopPropagation()
                        setDeleteConfirmId(row.invoice_id)
                        setDeleteConfirmInvoice(row.invoice_number)
                        setDeleteConfirmOrderId(row.order_id)
                        setDeleteError(null)
                    }}
                    className="p-2 text-gray-400 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-colors"
                    title="Delete Invoice (will also delete payments and reset dispatch)"
                >
                    <Trash2 size={16} />
                </button>
            )
        }] : [])
    ], [canDeleteInvoices])

    // Loading state
    if (!isSupabaseConfigured() || authLoading) {
        return <ReportLoadingState />
    }

    // Access check
    if (!user || !canAccessReports) {
        return <ReportAccessDenied />
    }

    return (
        <ReportPageLayout
            user={user}
            profile={profile}
            title="Invoice Register"
            subtitle="All invoices from v_invoice_register view"
            icon={<FileText className="text-primary-600" size={24} />}
            breadcrumb={[{ label: 'Invoices' }]}
            error={null}
        >
            {/* Permission Error */}
            {isPermissionError && (
                <div className="mb-6 p-4 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-xl">
                    <div className="flex items-start gap-3">
                        <AlertTriangle className="text-red-600 shrink-0 mt-0.5" size={20} />
                        <div>
                            <p className="text-red-800 dark:text-red-200 font-semibold">
                                Backend Permission Issue
                            </p>
                            <p className="text-red-600 dark:text-red-300 text-sm mt-1">{error}</p>
                            <p className="text-red-500 text-xs mt-2">
                                Run: <code className="bg-red-100 px-1 rounded">GRANT SELECT ON v_invoice_register TO authenticated;</code>
                            </p>
                        </div>
                    </div>
                </div>
            )}

            {/* Generic Error */}
            {error && !isPermissionError && (
                <div className="mb-6 p-4 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-xl">
                    <div className="flex items-start gap-3">
                        <AlertTriangle className="text-red-600 shrink-0 mt-0.5" size={20} />
                        <div>
                            <p className="text-red-800 dark:text-red-200 font-medium">Error loading data</p>
                            <p className="text-red-600 dark:text-red-300 text-sm mt-1">{error}</p>
                        </div>
                    </div>
                </div>
            )}

            {/* Success Message */}
            {successMessage && (
                <div className="mb-6 p-4 bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-xl">
                    <div className="flex items-start gap-3">
                        <CheckCircle className="text-green-600 shrink-0 mt-0.5" size={20} />
                        <div>
                            <p className="text-green-800 dark:text-green-200 font-medium">{successMessage}</p>
                        </div>
                        <button onClick={() => setSuccessMessage(null)} className="ml-auto text-green-400 hover:text-green-600">
                            <X size={18} />
                        </button>
                    </div>
                </div>
            )}

            {/* Delete Confirmation Modal */}
            {deleteConfirmId && (
                <div className="fixed inset-0 bg-gray-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4 animate-in fade-in duration-200">
                    <div className="bg-white dark:bg-slate-800 rounded-xl shadow-2xl w-full max-w-md overflow-hidden animate-in zoom-in-95 duration-200">
                        <div className="px-6 py-4 border-b border-gray-100 dark:border-slate-700 flex justify-between items-center bg-red-50 dark:bg-red-900/20">
                            <h3 className="text-lg font-semibold text-red-800 dark:text-red-200">Confirm Delete Invoice</h3>
                            <button
                                onClick={() => {
                                    setDeleteConfirmId(null)
                                    setDeleteConfirmInvoice(null)
                                    setDeleteConfirmOrderId(null)
                                    setDeleteError(null)
                                }}
                                className="text-red-400 hover:text-red-600 transition-colors"
                            >
                                <X size={20} />
                            </button>
                        </div>
                        <div className="p-6">
                            <p className="text-gray-700 dark:text-gray-300 mb-2">
                                Are you sure you want to delete invoice <strong className="text-gray-900 dark:text-white">{deleteConfirmInvoice}</strong>?
                            </p>
                            <div className="text-sm text-gray-500 dark:text-gray-400 mb-4 space-y-1">
                                <p className="font-medium text-gray-600 dark:text-gray-300">This will automatically:</p>
                                <ul className="list-disc list-inside pl-2 space-y-0.5">
                                    <li>Delete all payments linked to this invoice</li>
                                    <li>Reset the order's dispatch status</li>
                                    <li>Permanently remove the invoice</li>
                                </ul>
                                <p className="mt-2 text-xs italic">After deletion, you can delete the order from the Orders page.</p>
                            </div>

                            {deleteError && (
                                <div className="mb-4 p-3 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg">
                                    <p className="text-red-600 dark:text-red-400 text-sm">{deleteError}</p>
                                </div>
                            )}

                            <div className="flex gap-3 justify-end">
                                <button
                                    onClick={() => {
                                        setDeleteConfirmId(null)
                                        setDeleteConfirmInvoice(null)
                                        setDeleteConfirmOrderId(null)
                                        setDeleteError(null)
                                    }}
                                    className="px-4 py-2 text-sm font-medium text-gray-700 dark:text-gray-300 bg-white dark:bg-slate-700 border border-gray-300 dark:border-slate-600 rounded-lg hover:bg-gray-50 dark:hover:bg-slate-600 transition-colors"
                                    disabled={deleting}
                                >
                                    Cancel
                                </button>
                                <button
                                    onClick={() => handleDeleteInvoice(deleteConfirmId, deleteConfirmOrderId || undefined)}
                                    className="px-4 py-2 text-sm font-medium text-white bg-red-600 rounded-lg hover:bg-red-700 transition-colors flex items-center gap-2 disabled:opacity-50"
                                    disabled={deleting}
                                >
                                    {deleting ? (
                                        <>
                                            <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                                            Deleting...
                                        </>
                                    ) : (
                                        <>
                                            <Trash2 size={16} />
                                            Delete Invoice
                                        </>
                                    )}
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* KPI Cards */}
            <KPIGrid>
                <KPICard
                    label="Total Invoices"
                    value={kpis.total_invoices}
                    icon={<FileText size={24} />}
                    iconBgColor="bg-primary-100 dark:bg-primary-900/30"
                    iconColor="text-primary-600"
                    loading={loading}
                />
                <KPICard
                    label="Total Sales"
                    value={formatCurrency(kpis.total_sales)}
                    icon={<DollarSign size={24} />}
                    iconBgColor="bg-green-100 dark:bg-green-900/30"
                    iconColor="text-green-600"
                    loading={loading}
                />
                <KPICard
                    label="Total Collected"
                    value={formatCurrency(kpis.total_paid)}
                    icon={<CreditCard size={24} />}
                    iconBgColor="bg-blue-100 dark:bg-blue-900/30"
                    iconColor="text-blue-600"
                    subtitle={`${kpis.paid_count} paid invoices`}
                    loading={loading}
                />
                <KPICard
                    label="Outstanding"
                    value={formatCurrency(kpis.total_balance)}
                    icon={<CheckCircle size={24} />}
                    iconBgColor="bg-orange-100 dark:bg-orange-900/30"
                    iconColor="text-orange-600"
                    subtitle={`${kpis.pending_count} pending`}
                    loading={loading}
                />
            </KPIGrid>

            {/* Filters */}
            <div className="mb-6 p-4 bg-white dark:bg-slate-800 rounded-xl border border-gray-200 dark:border-slate-700">
                <div className="flex flex-wrap items-center gap-4">
                    <div className="relative flex-1 min-w-[180px] max-w-xs">
                        <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                        <input
                            type="text"
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            placeholder="Search customer, invoice..."
                            className="w-full pl-10 pr-4 py-2 border border-gray-300 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-700 text-gray-900 dark:text-white text-sm"
                        />
                    </div>
                    <div className="flex items-center gap-2">
                        <label className="text-sm text-gray-600 dark:text-gray-400">From:</label>
                        <input
                            type="date"
                            value={dateFrom}
                            onChange={(e) => setDateFrom(e.target.value)}
                            className="px-3 py-2 border border-gray-300 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-700 text-gray-900 dark:text-white text-sm"
                        />
                    </div>
                    <div className="flex items-center gap-2">
                        <label className="text-sm text-gray-600 dark:text-gray-400">To:</label>
                        <input
                            type="date"
                            value={dateTo}
                            onChange={(e) => setDateTo(e.target.value)}
                            className="px-3 py-2 border border-gray-300 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-700 text-gray-900 dark:text-white text-sm"
                        />
                    </div>
                    <select
                        value={paymentStatus}
                        onChange={(e) => setPaymentStatus(e.target.value)}
                        className="px-3 py-2 border border-gray-300 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-700 text-gray-900 dark:text-white text-sm"
                    >
                        <option value="">All Payment Status</option>
                        <option value="paid">Paid</option>
                        <option value="partial">Partial</option>
                        <option value="unpaid">Unpaid</option>
                    </select>
                    <button
                        onClick={fetchData}
                        disabled={loading}
                        className="flex items-center gap-2 px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 disabled:opacity-50 transition-colors"
                    >
                        <RefreshCw size={16} className={loading ? 'animate-spin' : ''} />
                        Refresh
                    </button>
                    <button
                        onClick={exportCSV}
                        disabled={data.length === 0}
                        className="flex items-center gap-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 disabled:opacity-50 transition-colors ml-auto"
                    >
                        <Download size={16} />
                        Export
                    </button>
                </div>
            </div>

            {/* Table */}
            <div className="mb-4">
                <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
                    Invoice Register ({data.length})
                </h2>
            </div>

            <DataTable
                columns={columns}
                data={data}
                loading={loading}
                rowKey={(row) => row.invoice_id}
                emptyMessage={error ? "Unable to load data" : "No invoices found"}
                emptyIcon={<FileText size={48} />}
                stickyHeader={true}
                maxHeight="600px"
            />
        </ReportPageLayout>
    )
}
