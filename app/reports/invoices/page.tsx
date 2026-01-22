'use client'

/**
 * Reports → Invoice Register Page
 * Route: /reports/invoices
 * 
 * QUERIES: v_invoice_register view ONLY
 * Confirmed columns: invoice_id, invoice_number, invoice_date, order_id, customer_id, 
 *                    customer_name, customer_level_snapshot, price_list_id, price_list_name,
 *                    subtotal_taxable, gst_amount, grand_total, paid_amount, balance_due,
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
    CheckCircle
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

    // Refs
    const fetchingRef = useRef(false)
    const mountedRef = useRef(true)

    // Role checks
    const canAccessReports = useMemo(() =>
        ['superadmin', 'mis_admin', 'admin', 'finance_admin'].includes(profile?.role || ''),
        [profile?.role]
    )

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

        const headers = ['Invoice No', 'Date', 'Customer', 'Price List', 'Subtotal', 'GST', 'Total', 'Paid', 'Balance', 'Payment Status', 'Dispatch Status']
        const rows = data.map(r => [
            r.invoice_number,
            r.invoice_date,
            `"${r.customer_name}"`,
            r.price_list_name || '',
            r.subtotal_taxable,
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
        }
    ], [])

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
