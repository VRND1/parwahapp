'use client'

/**
 * Reports → Payment Register (ERP Receipt Module)
 * Route: /reports/payments
 * 
 * Industry-Standard Receipt Workflow (Tally/Busy Style)
 * - Receipt numbers (RCPT-0001)
 * - POSTED / VOID status
 * - No delete - only void
 * - Balance tracking
 * - Receipt view drawer
 */

import { useEffect, useState, useCallback, useRef, useMemo } from 'react'
import { useRouter } from 'next/navigation'
import { useAuth, isSupabaseConfigured } from '@/lib/auth'
import { supabase } from '@/lib/supabase'
import { ReportPageLayout, ReportLoadingState, ReportAccessDenied } from '@/app/components/reports/ReportPageLayout'
import { KPICard, KPIGrid } from '@/app/components/reports/KPICard'
import { DataTable, Column } from '@/app/components/reports/DataTable'
import {
    Receipt,
    CreditCard,
    DollarSign,
    Calendar,
    AlertTriangle,
    RefreshCw,
    Download,
    Search,
    Banknote,
    Smartphone,
    Building,
    Ban,
    X,
    CheckCircle,
    Eye,
    FileText,
    Users,
    TrendingDown
} from 'lucide-react'

// View row type - EXACT match to v_payment_register
interface PaymentRow {
    payment_id: string
    receipt_no: string | null
    payment_date: string
    customer_id: string | null
    customer_name: string
    order_id: string
    order_number: string | null
    invoice_numbers: string | null
    invoice_count: number | null
    amount_received: number
    payment_mode: string
    entered_by_id: string | null
    entered_by_name: string | null
    reference_note: string | null
    remarks: string | null
    status: 'POSTED' | 'VOID'
    voided_at: string | null
    voided_by: string | null
    voided_by_name: string | null
    void_reason: string | null
    balance_after_receipt: number | null
    created_at: string
}

export default function PaymentsReportPage() {
    const { user, profile, loading: authLoading } = useAuth()
    const router = useRouter()

    // State
    const [data, setData] = useState<PaymentRow[]>([])
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState<string | null>(null)
    const [isPermissionError, setIsPermissionError] = useState(false)

    // Void state (replacing delete)
    const [voidConfirmId, setVoidConfirmId] = useState<string | null>(null)
    const [voidReason, setVoidReason] = useState('')
    const [voiding, setVoiding] = useState(false)
    const [voidError, setVoidError] = useState<string | null>(null)
    const [successMessage, setSuccessMessage] = useState<string | null>(null)

    // Receipt drawer state
    const [selectedReceipt, setSelectedReceipt] = useState<PaymentRow | null>(null)

    // Filters
    const [dateFrom, setDateFrom] = useState<string>('')
    const [dateTo, setDateTo] = useState<string>('')
    const [search, setSearch] = useState('')
    const [paymentMode, setPaymentMode] = useState('')
    const [statusFilter, setStatusFilter] = useState<string>('')

    // Refs
    const fetchingRef = useRef(false)
    const mountedRef = useRef(true)

    // Role checks
    const canAccessReports = useMemo(() =>
        ['superadmin', 'mis_admin', 'admin', 'finance_admin'].includes(profile?.role || ''),
        [profile?.role]
    )

    // Only superadmin can void receipts
    const canVoidReceipts = useMemo(() => profile?.role === 'superadmin', [profile?.role])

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

    // KPI Cards - computed from returned rows ONLY
    const kpis = useMemo(() => {
        const today = new Date().toISOString().split('T')[0]
        const postedPayments = data.filter(r => r.status === 'POSTED')
        const todayPayments = postedPayments.filter(r => r.payment_date?.startsWith(today))
        const voidedPayments = data.filter(r => r.status === 'VOID')

        // Group by mode (only POSTED)
        const modeBreakdown = postedPayments.reduce((acc, r) => {
            const mode = (r.payment_mode || 'cash').toLowerCase()
            acc[mode] = (acc[mode] || 0) + (r.amount_received || 0)
            return acc
        }, {} as Record<string, number>)

        return {
            total_receipts: data.length,
            total_posted: postedPayments.length,
            total_voided: voidedPayments.length,
            total_collected: postedPayments.reduce((sum, r) => sum + (r.amount_received || 0), 0),
            today_collected: todayPayments.reduce((sum, r) => sum + (r.amount_received || 0), 0),
            today_count: todayPayments.length,
            mode_breakdown: modeBreakdown
        }
    }, [data])

    // Get payment mode icon and color
    const getPaymentModeDisplay = (mode: string) => {
        const modeLC = (mode || '').toLowerCase()
        switch (modeLC) {
            case 'upi':
                return { icon: <Smartphone size={14} className="text-purple-500" />, label: 'UPI', color: 'purple' }
            case 'bank_transfer':
            case 'bank':
            case 'neft':
            case 'rtgs':
                return { icon: <Building size={14} className="text-blue-500" />, label: 'Bank', color: 'blue' }
            case 'card':
                return { icon: <CreditCard size={14} className="text-indigo-500" />, label: 'Card', color: 'indigo' }
            case 'cheque':
                return { icon: <FileText size={14} className="text-amber-500" />, label: 'Cheque', color: 'amber' }
            case 'cash':
            default:
                return { icon: <Banknote size={14} className="text-green-500" />, label: 'Cash', color: 'green' }
        }
    }

    // Fetch from v_payment_register view ONLY
    const fetchData = useCallback(async () => {
        if (!supabase || !mountedRef.current || fetchingRef.current) return

        fetchingRef.current = true
        setLoading(true)
        setError(null)
        setIsPermissionError(false)

        try {
            let query = supabase
                .from('v_payment_register')
                .select('*')
                .order('payment_date', { ascending: false })

            // Apply filters
            if (dateFrom) {
                query = query.gte('payment_date', dateFrom)
            }
            if (dateTo) {
                query = query.lte('payment_date', dateTo)
            }
            if (paymentMode) {
                query = query.eq('payment_mode', paymentMode)
            }
            if (statusFilter) {
                query = query.eq('status', statusFilter)
            }
            if (search.trim()) {
                const q = search.trim()
                query = query.or(`customer_name.ilike.%${q}%,invoice_numbers.ilike.%${q}%,receipt_no.ilike.%${q}%,order_number.ilike.%${q}%`)
            }

            const { data: rows, error: fetchError } = await query.limit(500)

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
            console.error('[Payments] Error:', err)
            if (mountedRef.current) {
                setError(err.message || 'Failed to fetch data')
            }
        } finally {
            if (mountedRef.current) {
                setLoading(false)
            }
            fetchingRef.current = false
        }
    }, [dateFrom, dateTo, paymentMode, statusFilter, search])

    // Export to CSV
    const exportCSV = () => {
        if (data.length === 0) return

        const headers = ['Receipt No', 'Date', 'Customer', 'Order', 'Invoices', 'Amount', 'Mode', 'Entered By', 'Status', 'Balance After']
        const rows = data.map(r => [
            r.receipt_no || '',
            formatDate(r.payment_date),
            `"${r.customer_name}"`,
            r.order_number || '',
            `"${r.invoice_numbers || ''}"`,
            r.amount_received,
            r.payment_mode,
            r.entered_by_name || 'System',
            r.status,
            r.balance_after_receipt || ''
        ])

        const csv = [headers.join(','), ...rows.map(r => r.join(','))].join('\n')
        const blob = new Blob([csv], { type: 'text/csv' })
        const url = URL.createObjectURL(blob)
        const a = document.createElement('a')
        a.href = url
        a.download = `payment-register-${new Date().toISOString().split('T')[0]}.csv`
        a.click()
    }

    // Void receipt handler
    const handleVoidReceipt = async () => {
        if (!supabase || !canVoidReceipts || !voidConfirmId) return

        if (!voidReason.trim()) {
            setVoidError('Please provide a reason for voiding this receipt')
            return
        }

        setVoiding(true)
        setVoidError(null)

        try {
            const { data: result, error: voidErr } = await supabase.rpc('void_receipt', {
                p_payment_id: voidConfirmId,
                p_void_reason: voidReason.trim()
            })

            if (voidErr) {
                console.error('Error voiding receipt:', voidErr)
                setVoidError(`Failed to void receipt: ${voidErr.message}`)
                return
            }

            setSuccessMessage(`Receipt ${result?.receipt_no || ''} voided successfully`)
            setVoidConfirmId(null)
            setVoidReason('')
            await fetchData()

            setTimeout(() => setSuccessMessage(null), 3000)
        } catch (err: any) {
            console.error('Error in handleVoidReceipt:', err)
            setVoidError(err.message || 'Failed to void receipt')
        } finally {
            setVoiding(false)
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

    // Table columns
    const columns: Column<PaymentRow>[] = useMemo(() => [
        {
            key: 'receipt_no',
            header: 'Receipt No',
            sortable: true,
            render: (row) => (
                <button
                    onClick={() => setSelectedReceipt(row)}
                    className="font-mono text-primary-600 dark:text-primary-400 hover:underline font-medium"
                >
                    {row.receipt_no || '-'}
                </button>
            )
        },
        {
            key: 'payment_date',
            header: 'Date',
            sortable: true,
            render: (row) => (
                <span className="text-gray-900 dark:text-white">
                    {formatDate(row.payment_date)}
                </span>
            )
        },
        {
            key: 'customer_name',
            header: 'Customer',
            sortable: true,
            render: (row) => (
                <span className="text-gray-700 dark:text-gray-300 font-medium">
                    {row.customer_name || 'Unknown'}
                </span>
            )
        },
        {
            key: 'order_number',
            header: 'Order',
            sortable: true,
            render: (row) => (
                <span className="text-gray-900 dark:text-white font-medium">
                    {row.order_number || '-'}
                </span>
            )
        },
        {
            key: 'invoice_numbers',
            header: 'Invoices',
            render: (row) => {
                const invoices = row.invoice_numbers || '-'
                const count = row.invoice_count || 0
                if (count > 0 && invoices !== '-') {
                    const invoiceList = invoices.split(', ')
                    return (
                        <div className="flex flex-wrap gap-1">
                            {invoiceList.slice(0, 2).map((inv, idx) => (
                                <span key={idx} className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800 dark:bg-blue-900/40 dark:text-blue-300">
                                    {inv.trim()}
                                </span>
                            ))}
                            {invoiceList.length > 2 && (
                                <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-gray-100 text-gray-600 dark:bg-gray-700 dark:text-gray-300" title={invoices}>
                                    +{invoiceList.length - 2}
                                </span>
                            )}
                        </div>
                    )
                }
                return <span className="text-gray-400 text-sm">-</span>
            }
        },
        {
            key: 'amount_received',
            header: 'Amount',
            align: 'right',
            sortable: true,
            render: (row) => (
                <span className={`font-bold ${row.status === 'VOID' ? 'text-gray-400 line-through' : 'text-green-600 dark:text-green-400'}`}>
                    {formatCurrency(row.amount_received)}
                </span>
            )
        },
        {
            key: 'payment_mode',
            header: 'Mode',
            render: (row) => {
                const { icon, label } = getPaymentModeDisplay(row.payment_mode)
                return (
                    <div className="flex items-center gap-2">
                        {icon}
                        <span className="text-gray-600 dark:text-gray-400 text-sm">{label}</span>
                    </div>
                )
            }
        },
        {
            key: 'entered_by_name',
            header: 'Entered By',
            render: (row) => (
                <span className="text-gray-600 dark:text-gray-400 text-sm">
                    {row.entered_by_name || 'System'}
                </span>
            )
        },
        {
            key: 'status',
            header: 'Status',
            render: (row) => (
                <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-bold uppercase ${row.status === 'POSTED'
                        ? 'bg-green-100 text-green-800 dark:bg-green-900/40 dark:text-green-300'
                        : 'bg-red-100 text-red-800 dark:bg-red-900/40 dark:text-red-300'
                    }`}>
                    {row.status}
                </span>
            )
        },
        {
            key: 'balance_after_receipt',
            header: 'Balance After',
            align: 'right',
            render: (row) => (
                <span className="text-gray-600 dark:text-gray-400">
                    {row.balance_after_receipt !== null ? formatCurrency(row.balance_after_receipt) : '-'}
                </span>
            )
        },
        // Actions column
        {
            key: 'actions' as keyof PaymentRow,
            header: 'Actions',
            align: 'center' as const,
            render: (row: PaymentRow) => (
                <div className="flex items-center justify-center gap-1">
                    <button
                        onClick={() => setSelectedReceipt(row)}
                        className="p-2 text-gray-400 hover:text-primary-600 hover:bg-primary-50 dark:hover:bg-primary-900/20 rounded-lg transition-colors"
                        title="View Receipt"
                    >
                        <Eye size={16} />
                    </button>
                    {canVoidReceipts && row.status === 'POSTED' && (
                        <button
                            onClick={(e) => {
                                e.stopPropagation()
                                setVoidConfirmId(row.payment_id)
                                setVoidError(null)
                                setVoidReason('')
                            }}
                            className="p-2 text-gray-400 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-colors"
                            title="Void Receipt"
                        >
                            <Ban size={16} />
                        </button>
                    )}
                </div>
            )
        }
    ], [canVoidReceipts])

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
            title="Payment Register"
            subtitle="ERP Receipt Module - Industry Standard"
            icon={<Receipt className="text-primary-600" size={24} />}
            breadcrumb={[{ label: 'Payments' }]}
            error={null}
        >
            {/* Error Messages */}
            {isPermissionError && (
                <div className="mb-6 p-4 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-xl">
                    <div className="flex items-start gap-3">
                        <AlertTriangle className="text-red-600 shrink-0 mt-0.5" size={20} />
                        <div>
                            <p className="text-red-800 dark:text-red-200 font-semibold">Backend Permission Issue</p>
                            <p className="text-red-600 dark:text-red-300 text-sm mt-1">{error}</p>
                        </div>
                    </div>
                </div>
            )}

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
                        <p className="text-green-800 dark:text-green-200 font-medium">{successMessage}</p>
                        <button onClick={() => setSuccessMessage(null)} className="ml-auto text-green-400 hover:text-green-600">
                            <X size={18} />
                        </button>
                    </div>
                </div>
            )}

            {/* Void Confirmation Modal */}
            {voidConfirmId && (
                <div className="fixed inset-0 bg-gray-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4 animate-in fade-in duration-200">
                    <div className="bg-white dark:bg-slate-800 rounded-xl shadow-2xl w-full max-w-md overflow-hidden animate-in zoom-in-95 duration-200">
                        <div className="px-6 py-4 border-b border-gray-100 dark:border-slate-700 flex justify-between items-center bg-red-50 dark:bg-red-900/20">
                            <h3 className="text-lg font-semibold text-red-800 dark:text-red-200 flex items-center gap-2">
                                <Ban size={20} />
                                Void Receipt
                            </h3>
                            <button
                                onClick={() => {
                                    setVoidConfirmId(null)
                                    setVoidError(null)
                                    setVoidReason('')
                                }}
                                className="text-red-400 hover:text-red-600 transition-colors"
                            >
                                <X size={20} />
                            </button>
                        </div>
                        <div className="p-6">
                            <p className="text-gray-700 dark:text-gray-300 mb-2">
                                Are you sure you want to void this receipt?
                            </p>
                            <p className="text-sm text-gray-500 dark:text-gray-400 mb-4">
                                This will reverse all payment allocations and update invoice balances. The receipt will remain in records but marked as VOID.
                            </p>

                            <div className="mb-4">
                                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                    Reason for Voiding <span className="text-red-500">*</span>
                                </label>
                                <textarea
                                    value={voidReason}
                                    onChange={(e) => setVoidReason(e.target.value)}
                                    placeholder="Enter reason for voiding this receipt..."
                                    className="w-full px-3 py-2 border border-gray-300 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-700 text-gray-900 dark:text-white text-sm"
                                    rows={3}
                                />
                            </div>

                            {voidError && (
                                <div className="mb-4 p-3 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg">
                                    <p className="text-red-600 dark:text-red-400 text-sm">{voidError}</p>
                                </div>
                            )}

                            <div className="flex gap-3 justify-end">
                                <button
                                    onClick={() => {
                                        setVoidConfirmId(null)
                                        setVoidError(null)
                                        setVoidReason('')
                                    }}
                                    className="px-4 py-2 text-sm font-medium text-gray-700 dark:text-gray-300 bg-white dark:bg-slate-700 border border-gray-300 dark:border-slate-600 rounded-lg hover:bg-gray-50 dark:hover:bg-slate-600 transition-colors"
                                    disabled={voiding}
                                >
                                    Cancel
                                </button>
                                <button
                                    onClick={handleVoidReceipt}
                                    className="px-4 py-2 text-sm font-medium text-white bg-red-600 rounded-lg hover:bg-red-700 transition-colors flex items-center gap-2 disabled:opacity-50"
                                    disabled={voiding}
                                >
                                    {voiding ? (
                                        <>
                                            <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                                            Voiding...
                                        </>
                                    ) : (
                                        <>
                                            <Ban size={16} />
                                            Void Receipt
                                        </>
                                    )}
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* Receipt View Drawer */}
            {selectedReceipt && (
                <div className="fixed inset-0 bg-gray-900/60 backdrop-blur-sm z-50 flex justify-end animate-in fade-in duration-200">
                    <div className="bg-white dark:bg-slate-800 w-full max-w-lg h-full overflow-y-auto shadow-2xl animate-in slide-in-from-right duration-300">
                        <div className="sticky top-0 px-6 py-4 border-b border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-800 flex justify-between items-center">
                            <h3 className="text-lg font-semibold text-gray-900 dark:text-white flex items-center gap-2">
                                <Receipt size={20} className="text-primary-600" />
                                Receipt Details
                            </h3>
                            <button
                                onClick={() => setSelectedReceipt(null)}
                                className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 transition-colors"
                            >
                                <X size={24} />
                            </button>
                        </div>
                        <div className="p-6 space-y-6">
                            {/* Receipt Header */}
                            <div className="text-center pb-4 border-b border-gray-200 dark:border-slate-700">
                                <p className="text-3xl font-bold text-primary-600 dark:text-primary-400 font-mono">
                                    {selectedReceipt.receipt_no}
                                </p>
                                <p className="text-sm text-gray-500 mt-1">
                                    {formatDate(selectedReceipt.payment_date)}
                                </p>
                                <span className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-bold uppercase mt-2 ${selectedReceipt.status === 'POSTED'
                                        ? 'bg-green-100 text-green-800 dark:bg-green-900/40 dark:text-green-300'
                                        : 'bg-red-100 text-red-800 dark:bg-red-900/40 dark:text-red-300'
                                    }`}>
                                    {selectedReceipt.status}
                                </span>
                            </div>

                            {/* Amount */}
                            <div className="text-center py-4 bg-gradient-to-r from-green-50 to-emerald-50 dark:from-green-900/20 dark:to-emerald-900/20 rounded-xl">
                                <p className="text-sm text-gray-600 dark:text-gray-400">Amount Received</p>
                                <p className={`text-3xl font-bold ${selectedReceipt.status === 'VOID' ? 'text-gray-400 line-through' : 'text-green-600 dark:text-green-400'}`}>
                                    {formatCurrency(selectedReceipt.amount_received)}
                                </p>
                            </div>

                            {/* Details Grid */}
                            <div className="grid grid-cols-2 gap-4">
                                <div className="p-3 bg-gray-50 dark:bg-slate-700/50 rounded-lg">
                                    <p className="text-xs text-gray-500 dark:text-gray-400 uppercase font-medium">Customer</p>
                                    <p className="text-sm font-semibold text-gray-900 dark:text-white mt-1">{selectedReceipt.customer_name}</p>
                                </div>
                                <div className="p-3 bg-gray-50 dark:bg-slate-700/50 rounded-lg">
                                    <p className="text-xs text-gray-500 dark:text-gray-400 uppercase font-medium">Order</p>
                                    <p className="text-sm font-semibold text-gray-900 dark:text-white mt-1">{selectedReceipt.order_number || '-'}</p>
                                </div>
                                <div className="p-3 bg-gray-50 dark:bg-slate-700/50 rounded-lg">
                                    <p className="text-xs text-gray-500 dark:text-gray-400 uppercase font-medium">Payment Mode</p>
                                    <div className="flex items-center gap-2 mt-1">
                                        {getPaymentModeDisplay(selectedReceipt.payment_mode).icon}
                                        <span className="text-sm font-semibold text-gray-900 dark:text-white">
                                            {getPaymentModeDisplay(selectedReceipt.payment_mode).label}
                                        </span>
                                    </div>
                                </div>
                                <div className="p-3 bg-gray-50 dark:bg-slate-700/50 rounded-lg">
                                    <p className="text-xs text-gray-500 dark:text-gray-400 uppercase font-medium">Entered By</p>
                                    <p className="text-sm font-semibold text-gray-900 dark:text-white mt-1">{selectedReceipt.entered_by_name || 'System'}</p>
                                </div>
                            </div>

                            {/* Invoices */}
                            {selectedReceipt.invoice_numbers && (
                                <div className="p-4 bg-blue-50 dark:bg-blue-900/20 rounded-xl">
                                    <p className="text-xs text-blue-600 dark:text-blue-400 uppercase font-medium mb-2">Allocated to Invoices</p>
                                    <div className="flex flex-wrap gap-2">
                                        {selectedReceipt.invoice_numbers.split(', ').map((inv, idx) => (
                                            <span key={idx} className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-blue-100 text-blue-800 dark:bg-blue-800/40 dark:text-blue-200">
                                                {inv.trim()}
                                            </span>
                                        ))}
                                    </div>
                                </div>
                            )}

                            {/* Balance After */}
                            {selectedReceipt.balance_after_receipt !== null && (
                                <div className="p-4 bg-amber-50 dark:bg-amber-900/20 rounded-xl">
                                    <p className="text-xs text-amber-600 dark:text-amber-400 uppercase font-medium">Balance After Receipt</p>
                                    <p className="text-xl font-bold text-amber-700 dark:text-amber-300 mt-1">
                                        {formatCurrency(selectedReceipt.balance_after_receipt)}
                                    </p>
                                </div>
                            )}

                            {/* Reference & Remarks */}
                            {(selectedReceipt.reference_note || selectedReceipt.remarks) && (
                                <div className="p-4 bg-gray-50 dark:bg-slate-700/50 rounded-xl space-y-3">
                                    {selectedReceipt.reference_note && (
                                        <div>
                                            <p className="text-xs text-gray-500 dark:text-gray-400 uppercase font-medium">Reference</p>
                                            <p className="text-sm text-gray-700 dark:text-gray-300 mt-1">{selectedReceipt.reference_note}</p>
                                        </div>
                                    )}
                                    {selectedReceipt.remarks && (
                                        <div>
                                            <p className="text-xs text-gray-500 dark:text-gray-400 uppercase font-medium">Remarks</p>
                                            <p className="text-sm text-gray-700 dark:text-gray-300 mt-1">{selectedReceipt.remarks}</p>
                                        </div>
                                    )}
                                </div>
                            )}

                            {/* Void Info */}
                            {selectedReceipt.status === 'VOID' && selectedReceipt.void_reason && (
                                <div className="p-4 bg-red-50 dark:bg-red-900/20 rounded-xl border border-red-200 dark:border-red-800">
                                    <p className="text-xs text-red-600 dark:text-red-400 uppercase font-medium">Void Information</p>
                                    <p className="text-sm text-red-700 dark:text-red-300 mt-2">
                                        <strong>Reason:</strong> {selectedReceipt.void_reason}
                                    </p>
                                    {selectedReceipt.voided_at && (
                                        <p className="text-xs text-red-500 mt-2">
                                            Voided on {formatDate(selectedReceipt.voided_at)} by {selectedReceipt.voided_by_name || 'Unknown'}
                                        </p>
                                    )}
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            )}

            {/* KPI Cards */}
            <KPIGrid>
                <KPICard
                    label="Total Receipts"
                    value={kpis.total_receipts}
                    icon={<Receipt size={24} />}
                    iconBgColor="bg-primary-100 dark:bg-primary-900/30"
                    iconColor="text-primary-600"
                    subtitle={`${kpis.total_posted} posted, ${kpis.total_voided} voided`}
                    loading={loading}
                />
                <KPICard
                    label="Total Collected"
                    value={formatCurrency(kpis.total_collected)}
                    icon={<DollarSign size={24} />}
                    iconBgColor="bg-green-100 dark:bg-green-900/30"
                    iconColor="text-green-600"
                    subtitle="Posted receipts only"
                    loading={loading}
                />
                <KPICard
                    label="Today's Collection"
                    value={formatCurrency(kpis.today_collected)}
                    icon={<Calendar size={24} />}
                    iconBgColor="bg-blue-100 dark:bg-blue-900/30"
                    iconColor="text-blue-600"
                    subtitle={`${kpis.today_count} receipts`}
                    loading={loading}
                />
            </KPIGrid>

            {/* Payment Mode Breakdown */}
            {Object.keys(kpis.mode_breakdown).length > 0 && (
                <div className="mb-6 p-4 bg-white dark:bg-slate-800 rounded-xl border border-gray-200 dark:border-slate-700">
                    <h3 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-3">Collection by Mode</h3>
                    <div className="flex flex-wrap gap-4">
                        {Object.entries(kpis.mode_breakdown).map(([mode, amount]) => {
                            const { icon, label } = getPaymentModeDisplay(mode)
                            return (
                                <div key={mode} className="flex items-center gap-2 px-4 py-2 bg-gray-50 dark:bg-slate-700 rounded-lg">
                                    {icon}
                                    <span className="text-sm text-gray-600 dark:text-gray-400">{label}:</span>
                                    <span className="text-sm font-bold text-gray-900 dark:text-white">{formatCurrency(amount)}</span>
                                </div>
                            )
                        })}
                    </div>
                </div>
            )}

            {/* Filters */}
            <div className="mb-6 p-4 bg-white dark:bg-slate-800 rounded-xl border border-gray-200 dark:border-slate-700">
                <div className="flex flex-wrap items-center gap-4">
                    <div className="relative flex-1 min-w-[180px] max-w-xs">
                        <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                        <input
                            type="text"
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            placeholder="Search receipt, customer, order..."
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
                        value={paymentMode}
                        onChange={(e) => setPaymentMode(e.target.value)}
                        className="px-3 py-2 border border-gray-300 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-700 text-gray-900 dark:text-white text-sm"
                    >
                        <option value="">All Modes</option>
                        <option value="cash">Cash</option>
                        <option value="upi">UPI</option>
                        <option value="bank_transfer">Bank</option>
                        <option value="card">Card</option>
                        <option value="cheque">Cheque</option>
                    </select>
                    <select
                        value={statusFilter}
                        onChange={(e) => setStatusFilter(e.target.value)}
                        className="px-3 py-2 border border-gray-300 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-700 text-gray-900 dark:text-white text-sm"
                    >
                        <option value="">All Status</option>
                        <option value="POSTED">Posted</option>
                        <option value="VOID">Void</option>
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
                        Export CSV
                    </button>
                </div>
            </div>

            {/* Table Header */}
            <div className="mb-4">
                <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
                    Payment Register ({data.length})
                </h2>
            </div>

            {/* Table */}
            <DataTable
                columns={columns}
                data={data}
                loading={loading}
                rowKey={(row) => row.payment_id}
                emptyMessage={error ? "Unable to load data" : "No receipts found"}
                emptyIcon={<Receipt size={48} />}
                stickyHeader={true}
                maxHeight="600px"
            />
        </ReportPageLayout>
    )
}
