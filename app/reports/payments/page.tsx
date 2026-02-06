'use client'

/**
 * Reports → Payments Page
 * Route: /reports/payments
 * 
 * QUERIES: v_payment_register view ONLY
 * Confirmed columns: payment_id, payment_date, invoice_number, customer_name, amount, payment_mode
 */

import { useEffect, useState, useCallback, useRef, useMemo } from 'react'
import { useRouter } from 'next/navigation'
import { useAuth, isSupabaseConfigured } from '@/lib/auth'
import { supabase } from '@/lib/supabase'
import { ReportPageLayout, ReportLoadingState, ReportAccessDenied } from '@/app/components/reports/ReportPageLayout'
import { KPICard, KPIGrid } from '@/app/components/reports/KPICard'
import { DataTable, Column } from '@/app/components/reports/DataTable'
import {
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
    Trash2,
    X,
    CheckCircle
} from 'lucide-react'

// View row type - EXACT match to v_payment_register
interface PaymentRow {
    payment_id: string
    payment_date: string
    customer_id: string | null
    customer_name: string
    order_id: string
    invoice_numbers: string | null  // All invoices: "INV-001, INV-002"
    invoice_count: number | null    // Number of invoices for this order
    payment_mode: string
    amount: number
    created_by: string | null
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

    // Delete state
    const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null)
    const [deleting, setDeleting] = useState(false)
    const [deleteError, setDeleteError] = useState<string | null>(null)
    const [successMessage, setSuccessMessage] = useState<string | null>(null)

    // Filters
    const [dateFrom, setDateFrom] = useState<string>('')
    const [dateTo, setDateTo] = useState<string>('')
    const [search, setSearch] = useState('')
    const [paymentMode, setPaymentMode] = useState('')

    // Refs
    const fetchingRef = useRef(false)
    const mountedRef = useRef(true)

    // Role checks
    const canAccessReports = useMemo(() =>
        ['superadmin', 'mis_admin', 'admin', 'finance_admin'].includes(profile?.role || ''),
        [profile?.role]
    )

    // Only superadmin can delete payments
    const canDeletePayments = useMemo(() => profile?.role === 'superadmin', [profile?.role])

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
        const todayPayments = data.filter(r => r.payment_date?.startsWith(today))

        // Group by mode
        const modeBreakdown = data.reduce((acc, r) => {
            const mode = r.payment_mode || 'cash'
            acc[mode] = (acc[mode] || 0) + (r.amount || 0)
            return acc
        }, {} as Record<string, number>)

        return {
            total_payments: data.length,
            total_collected: data.reduce((sum, r) => sum + (r.amount || 0), 0),
            today_collected: todayPayments.reduce((sum, r) => sum + (r.amount || 0), 0),
            today_count: todayPayments.length,
            mode_breakdown: modeBreakdown
        }
    }, [data])

    // Get payment mode icon and color
    const getPaymentModeDisplay = (mode: string) => {
        const modeLC = (mode || '').toLowerCase()
        switch (modeLC) {
            case 'upi':
                return { icon: <Smartphone size={14} className="text-purple-500" />, label: 'UPI' }
            case 'bank':
            case 'neft':
            case 'rtgs':
                return { icon: <Building size={14} className="text-blue-500" />, label: mode.toUpperCase() }
            case 'cash':
            default:
                return { icon: <Banknote size={14} className="text-green-500" />, label: 'Cash' }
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
            // DEBUG: Log current user
            const { data: userData } = await supabase.auth.getUser()
            console.log('[Payments] User ID:', userData?.user?.id)
            console.log('[Payments] Querying view: v_payment_register')

            // Query view ONLY - NO joins, NO embeds
            // Order by payment_date (NOT created_at)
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
            if (search.trim()) {
                const q = search.trim()
                query = query.or(`customer_name.ilike.%${q}%,invoice_numbers.ilike.%${q}%,order_id.ilike.%${q}%`)
            }

            const { data: rows, error: fetchError } = await query.limit(500)

            // DEBUG: Log results
            console.log('[Payments] Error:', fetchError?.message, fetchError?.details, fetchError?.code)
            console.log('[Payments] Rows:', rows?.length)
            if (rows && rows.length > 0) {
                console.log('[Payments] Sample row keys:', Object.keys(rows[0]))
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
    }, [dateFrom, dateTo, paymentMode, search])

    // Export to CSV
    const exportCSV = () => {
        if (data.length === 0) return

        const headers = ['Date', 'Customer', 'Order ID', 'Invoices', 'Invoice Count', 'Amount', 'Mode']
        const rows = data.map(r => [
            `="${formatDate(r.payment_date)}"`,  // Force text in Excel
            `"${r.customer_name}"`,
            r.order_id || '',
            `"${r.invoice_numbers || ''}"`,
            r.invoice_count || 0,
            r.amount,
            r.payment_mode
        ])

        const csv = [headers.join(','), ...rows.map(r => r.join(','))].join('\n')
        const blob = new Blob([csv], { type: 'text/csv' })
        const url = URL.createObjectURL(blob)
        const a = document.createElement('a')
        a.href = url
        a.download = `payments-${new Date().toISOString().split('T')[0]}.csv`
        a.click()
        a.click()
    }

    // Delete payment handler
    const handleDeletePayment = async (paymentId: string) => {
        if (!supabase || !canDeletePayments) {
            setDeleteError('You do not have permission to delete payments')
            return
        }

        setDeleting(true)
        setDeleteError(null)

        try {
            const { error: deleteError } = await supabase
                .from('payments')
                .delete()
                .eq('id', paymentId)

            if (deleteError) {
                console.error('Error deleting payment:', deleteError)
                setDeleteError(`Failed to delete payment: ${deleteError.message}`)
                return
            }

            // Success
            setSuccessMessage('Payment deleted successfully')
            setDeleteConfirmId(null)
            await fetchData()

            setTimeout(() => setSuccessMessage(null), 3000)
        } catch (err: any) {
            console.error('Error in handleDeletePayment:', err)
            setDeleteError(err.message || 'Failed to delete payment')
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
    const columns: Column<PaymentRow>[] = useMemo(() => [
        {
            key: 'payment_date',
            header: 'Date',
            sortable: true,
            render: (row) => (
                <span className="text-gray-900 dark:text-white font-medium">
                    {formatDate(row.payment_date)}
                </span>
            )
        },
        {
            key: 'customer_name',
            header: 'Customer',
            sortable: true,
            render: (row) => (
                <span className="text-gray-700 dark:text-gray-300">
                    {row.customer_name || 'Unknown'}
                </span>
            )
        },
        {
            key: 'order_id',
            header: 'Order ID',
            render: (row) => (
                <span className="text-gray-700 dark:text-gray-300 font-mono text-sm">
                    {row.order_id ? row.order_id.slice(0, 8) + '...' : '-'}
                </span>
            )
        },
        {
            key: 'invoice_numbers',
            header: 'Invoices',
            render: (row) => {
                const invoices = row.invoice_numbers || '-'
                const count = row.invoice_count || 0
                // If multiple invoices, show count with tooltip-style display
                if (count > 1) {
                    return (
                        <div className="flex flex-col">
                            <span className="text-xs text-gray-500 dark:text-gray-400">
                                {count} invoices
                            </span>
                            <span className="text-gray-600 dark:text-gray-400 font-mono text-xs truncate max-w-[180px]" title={invoices}>
                                {invoices}
                            </span>
                        </div>
                    )
                }
                return (
                    <span className="text-gray-600 dark:text-gray-400 font-mono text-sm">
                        {invoices}
                    </span>
                )
            }
        },
        {
            key: 'amount',
            header: 'Amount',
            align: 'right',
            sortable: true,
            render: (row) => (
                <span className="font-bold text-green-600 dark:text-green-400">
                    {formatCurrency(row.amount)}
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
                        <span className="text-gray-600 dark:text-gray-400">
                            {label}
                        </span>
                    </div>
                )
            }
        },

        // Actions column - only for superadmin
        ...(canDeletePayments ? [{
            key: 'actions' as keyof PaymentRow,
            header: 'Actions',
            align: 'center' as const,
            render: (row: PaymentRow) => (
                <button
                    onClick={(e) => {
                        e.stopPropagation()
                        setDeleteConfirmId(row.payment_id)
                        setDeleteError(null)
                    }}
                    className="p-2 text-gray-400 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-colors"
                    title="Delete Payment"
                >
                    <Trash2 size={16} />
                </button>
            )
        }] : [])
    ], [canDeletePayments])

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
            subtitle="All payments from v_payment_register view"
            icon={<CreditCard className="text-primary-600" size={24} />}
            breadcrumb={[{ label: 'Payments' }]}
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
                                Run: <code className="bg-red-100 px-1 rounded">GRANT SELECT ON v_payment_register TO authenticated;</code>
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
                            <h3 className="text-lg font-semibold text-red-800 dark:text-red-200">Confirm Delete Payment</h3>
                            <button
                                onClick={() => {
                                    setDeleteConfirmId(null)
                                    setDeleteError(null)
                                }}
                                className="text-red-400 hover:text-red-600 transition-colors"
                            >
                                <X size={20} />
                            </button>
                        </div>
                        <div className="p-6">
                            <p className="text-gray-700 dark:text-gray-300 mb-2">
                                Are you sure you want to delete this payment?
                            </p>
                            <p className="text-sm text-gray-500 dark:text-gray-400 mb-4">
                                This action cannot be undone. The payment record will be permanently removed.
                            </p>

                            {deleteError && (
                                <div className="mb-4 p-3 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg">
                                    <p className="text-red-600 dark:text-red-400 text-sm">{deleteError}</p>
                                </div>
                            )}

                            <div className="flex gap-3 justify-end">
                                <button
                                    onClick={() => {
                                        setDeleteConfirmId(null)
                                        setDeleteError(null)
                                    }}
                                    className="px-4 py-2 text-sm font-medium text-gray-700 dark:text-gray-300 bg-white dark:bg-slate-700 border border-gray-300 dark:border-slate-600 rounded-lg hover:bg-gray-50 dark:hover:bg-slate-600 transition-colors"
                                    disabled={deleting}
                                >
                                    Cancel
                                </button>
                                <button
                                    onClick={() => handleDeletePayment(deleteConfirmId)}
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
                                            Delete Payment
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
                    label="Total Payments"
                    value={kpis.total_payments}
                    icon={<CreditCard size={24} />}
                    iconBgColor="bg-primary-100 dark:bg-primary-900/30"
                    iconColor="text-primary-600"
                    loading={loading}
                />
                <KPICard
                    label="Total Collected"
                    value={formatCurrency(kpis.total_collected)}
                    icon={<DollarSign size={24} />}
                    iconBgColor="bg-green-100 dark:bg-green-900/30"
                    iconColor="text-green-600"
                    loading={loading}
                />
                <KPICard
                    label="Today's Collected"
                    value={formatCurrency(kpis.today_collected)}
                    icon={<Calendar size={24} />}
                    iconBgColor="bg-blue-100 dark:bg-blue-900/30"
                    iconColor="text-blue-600"
                    subtitle={`${kpis.today_count} payments`}
                    loading={loading}
                />
            </KPIGrid>

            {/* Payment Mode Breakdown */}
            {Object.keys(kpis.mode_breakdown).length > 0 && (
                <div className="mb-6 p-4 bg-white dark:bg-slate-800 rounded-xl border border-gray-200 dark:border-slate-700">
                    <h3 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-3">By Payment Mode</h3>
                    <div className="flex flex-wrap gap-4">
                        {Object.entries(kpis.mode_breakdown).map(([mode, amount]) => {
                            const { icon, label } = getPaymentModeDisplay(mode)
                            return (
                                <div key={mode} className="flex items-center gap-2 px-3 py-2 bg-gray-50 dark:bg-slate-700 rounded-lg">
                                    {icon}
                                    <span className="text-sm text-gray-600 dark:text-gray-400">{label}:</span>
                                    <span className="text-sm font-semibold text-gray-900 dark:text-white">{formatCurrency(amount)}</span>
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
                        value={paymentMode}
                        onChange={(e) => setPaymentMode(e.target.value)}
                        className="px-3 py-2 border border-gray-300 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-700 text-gray-900 dark:text-white text-sm"
                    >
                        <option value="">All Modes</option>
                        <option value="cash">Cash</option>
                        <option value="upi">UPI</option>
                        <option value="bank">Bank</option>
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
                    Payment Register ({data.length})
                </h2>
            </div>

            <DataTable
                columns={columns}
                data={data}
                loading={loading}
                rowKey={(row) => row.payment_id}
                emptyMessage={error ? "Unable to load data" : "No payments found"}
                emptyIcon={<CreditCard size={48} />}
                stickyHeader={true}
                maxHeight="600px"
            />
        </ReportPageLayout>
    )
}
