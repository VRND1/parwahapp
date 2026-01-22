'use client'

/**
 * Reports → Receivables → Outstanding Invoices Page
 * Route: /reports/receivables/outstanding
 * 
 * QUERIES: v_outstanding_invoices view ONLY
 * Same columns as v_invoice_register but only rows where balance_due > 0
 */

import { useEffect, useState, useCallback, useRef, useMemo } from 'react'
import { useRouter } from 'next/navigation'
import { useAuth, isSupabaseConfigured } from '@/lib/auth'
import { supabase } from '@/lib/supabase'
import { ReportPageLayout, ReportLoadingState, ReportAccessDenied } from '@/app/components/reports/ReportPageLayout'
import { KPICard, KPIGrid } from '@/app/components/reports/KPICard'
import { DataTable, Column } from '@/app/components/reports/DataTable'
import {
    AlertCircle,
    DollarSign,
    AlertTriangle,
    RefreshCw,
    Download,
    Search,
    Clock,
    Users
} from 'lucide-react'

// View row type - same as v_invoice_register
interface OutstandingRow {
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

export default function OutstandingInvoicesPage() {
    const { user, profile, loading: authLoading } = useAuth()
    const router = useRouter()

    // State
    const [data, setData] = useState<OutstandingRow[]>([])
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState<string | null>(null)
    const [isPermissionError, setIsPermissionError] = useState(false)

    // Filters
    const [search, setSearch] = useState('')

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

    // Calculate days overdue
    const getDaysOverdue = (invoiceDate: string) => {
        if (!invoiceDate) return 0
        const today = new Date()
        const invDate = new Date(invoiceDate)
        const diffTime = today.getTime() - invDate.getTime()
        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24))
        return diffDays
    }

    // Ageing badge
    const getAgeingBadge = (days: number) => {
        if (days <= 30) {
            return <span className="px-2 py-1 rounded-full text-xs font-medium bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400">0-30 days</span>
        } else if (days <= 60) {
            return <span className="px-2 py-1 rounded-full text-xs font-medium bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400">31-60 days</span>
        } else if (days <= 90) {
            return <span className="px-2 py-1 rounded-full text-xs font-medium bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-400">61-90 days</span>
        } else {
            return <span className="px-2 py-1 rounded-full text-xs font-medium bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400">90+ days</span>
        }
    }

    // KPI Cards - computed from returned rows ONLY
    const kpis = useMemo(() => {
        const uniqueCustomers = new Set(data.map(r => r.customer_id)).size
        const totalOutstanding = data.reduce((sum, r) => sum + (r.balance_due || 0), 0)
        const over90Days = data.filter(r => getDaysOverdue(r.invoice_date) > 90).reduce((sum, r) => sum + (r.balance_due || 0), 0)

        return {
            total_invoices: data.length,
            total_outstanding: totalOutstanding,
            unique_customers: uniqueCustomers,
            over_90_days: over90Days
        }
    }, [data])

    // Fetch from v_outstanding_invoices view ONLY
    const fetchData = useCallback(async () => {
        if (!supabase || !mountedRef.current || fetchingRef.current) return

        fetchingRef.current = true
        setLoading(true)
        setError(null)
        setIsPermissionError(false)

        try {
            // DEBUG: Log current user
            const { data: userData } = await supabase.auth.getUser()
            console.log('[Outstanding] User ID:', userData?.user?.id)
            console.log('[Outstanding] Querying view: v_outstanding_invoices')

            // Query view ONLY - NO joins, NO embeds
            let query = supabase
                .from('v_outstanding_invoices')
                .select('*')
                .order('invoice_date', { ascending: false })

            // Apply search filter
            if (search.trim()) {
                const q = search.trim()
                query = query.or(`customer_name.ilike.%${q}%,invoice_number.ilike.%${q}%`)
            }

            const { data: rows, error: fetchError } = await query.limit(500)

            // DEBUG: Log results
            console.log('[Outstanding] Error:', fetchError?.message, fetchError?.details, fetchError?.code)
            console.log('[Outstanding] Rows:', rows?.length)
            if (rows && rows.length > 0) {
                console.log('[Outstanding] Sample row keys:', Object.keys(rows[0]))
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
            console.error('[Outstanding] Error:', err)
            if (mountedRef.current) {
                setError(err.message || 'Failed to fetch data')
            }
        } finally {
            if (mountedRef.current) {
                setLoading(false)
            }
            fetchingRef.current = false
        }
    }, [search])

    // Export to CSV
    const exportCSV = () => {
        if (data.length === 0) return

        const headers = ['Invoice No', 'Date', 'Customer', 'Total', 'Paid', 'Balance Due', 'Days Outstanding']
        const rows = data.map(r => [
            r.invoice_number,
            r.invoice_date,
            `"${r.customer_name}"`,
            r.grand_total,
            r.paid_amount,
            r.balance_due,
            getDaysOverdue(r.invoice_date)
        ])

        const csv = [headers.join(','), ...rows.map(r => r.join(','))].join('\n')
        const blob = new Blob([csv], { type: 'text/csv' })
        const url = URL.createObjectURL(blob)
        const a = document.createElement('a')
        a.href = url
        a.download = `outstanding-invoices-${new Date().toISOString().split('T')[0]}.csv`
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
    const columns: Column<OutstandingRow>[] = useMemo(() => [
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
                <span className="text-gray-700 dark:text-gray-300">
                    {row.customer_name}
                </span>
            )
        },
        {
            key: 'grand_total',
            header: 'Total',
            align: 'right',
            render: (row) => (
                <span className="text-gray-600 dark:text-gray-400">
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
            header: 'Balance Due',
            align: 'right',
            sortable: true,
            render: (row) => (
                <span className="font-bold text-red-600 dark:text-red-400">
                    {formatCurrency(row.balance_due)}
                </span>
            )
        },
        {
            key: 'ageing',
            header: 'Ageing',
            render: (row) => getAgeingBadge(getDaysOverdue(row.invoice_date))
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
            title="Outstanding Invoices"
            subtitle="Unpaid invoices from v_outstanding_invoices view"
            icon={<AlertCircle className="text-red-600" size={24} />}
            breadcrumb={[
                { label: 'Receivables', href: '/reports/receivables/outstanding' },
                { label: 'Outstanding' }
            ]}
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
                                Run: <code className="bg-red-100 px-1 rounded">GRANT SELECT ON v_outstanding_invoices TO authenticated;</code>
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
                    label="Outstanding Invoices"
                    value={kpis.total_invoices}
                    icon={<AlertCircle size={24} />}
                    iconBgColor="bg-red-100 dark:bg-red-900/30"
                    iconColor="text-red-600"
                    loading={loading}
                />
                <KPICard
                    label="Total Outstanding"
                    value={formatCurrency(kpis.total_outstanding)}
                    icon={<DollarSign size={24} />}
                    iconBgColor="bg-orange-100 dark:bg-orange-900/30"
                    iconColor="text-orange-600"
                    loading={loading}
                />
                <KPICard
                    label="Customers"
                    value={kpis.unique_customers}
                    icon={<Users size={24} />}
                    iconBgColor="bg-blue-100 dark:bg-blue-900/30"
                    iconColor="text-blue-600"
                    subtitle="With outstanding"
                    loading={loading}
                />
                <KPICard
                    label="Over 90 Days"
                    value={formatCurrency(kpis.over_90_days)}
                    icon={<Clock size={24} />}
                    iconBgColor="bg-purple-100 dark:bg-purple-900/30"
                    iconColor="text-purple-600"
                    subtitle="Critical ageing"
                    loading={loading}
                />
            </KPIGrid>

            {/* Filters */}
            <div className="mb-6 p-4 bg-white dark:bg-slate-800 rounded-xl border border-gray-200 dark:border-slate-700">
                <div className="flex flex-wrap items-center gap-4">
                    <div className="relative flex-1 min-w-[200px] max-w-md">
                        <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                        <input
                            type="text"
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            placeholder="Search customer, invoice..."
                            className="w-full pl-10 pr-4 py-2 border border-gray-300 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-700 text-gray-900 dark:text-white text-sm"
                        />
                    </div>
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
                    Outstanding Invoices ({data.length})
                </h2>
            </div>

            <DataTable
                columns={columns}
                data={data}
                loading={loading}
                rowKey={(row) => row.invoice_id}
                emptyMessage={error ? "Unable to load data" : "No outstanding invoices"}
                emptyIcon={<AlertCircle size={48} />}
                stickyHeader={true}
                maxHeight="600px"
            />
        </ReportPageLayout>
    )
}
