'use client'

/**
 * Reports → Sales → Monthly Summary Page
 * Route: /reports/sales/monthly
 * 
 * QUERIES: v_sales_summary_monthly view ONLY
 * Columns: sales_month, invoices_count, taxable_total, gst_total, grand_total
 */

import { useEffect, useState, useCallback, useRef, useMemo } from 'react'
import { useRouter } from 'next/navigation'
import { useAuth, isSupabaseConfigured } from '@/lib/auth'
import { supabase } from '@/lib/supabase'
import { ReportPageLayout, ReportLoadingState, ReportAccessDenied } from '@/app/components/reports/ReportPageLayout'
import { KPICard, KPIGrid } from '@/app/components/reports/KPICard'
import { DataTable, Column } from '@/app/components/reports/DataTable'
import {
    BarChart3,
    DollarSign,
    FileText,
    Percent,
    Calendar,
    AlertTriangle,
    RefreshCw,
    Download
} from 'lucide-react'

// View row type - EXACT match to v_sales_summary_monthly
interface MonthlySalesRow {
    sales_month: string       // date (e.g., 2026-01-01)
    invoices_count: number    // bigint/int
    taxable_total: number     // numeric
    gst_total: number         // numeric
    grand_total: number       // numeric
}

export default function MonthlySalesReportPage() {
    const { user, profile, loading: authLoading } = useAuth()
    const router = useRouter()

    // State
    const [data, setData] = useState<MonthlySalesRow[]>([])
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState<string | null>(null)
    const [isPermissionError, setIsPermissionError] = useState(false)

    // Filters
    const [dateFrom, setDateFrom] = useState<string>('')
    const [dateTo, setDateTo] = useState<string>('')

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

    // Format month (e.g., "Jan 2026")
    const formatMonth = (dateString: string) => {
        if (!dateString) return '-'
        return new Date(dateString).toLocaleDateString('en-IN', {
            month: 'short',
            year: 'numeric'
        })
    }

    // KPI Cards - computed from returned rows ONLY
    const kpis = useMemo(() => ({
        total_months: data.length,
        total_invoices: data.reduce((sum, r) => sum + (r.invoices_count || 0), 0),
        total_sales: data.reduce((sum, r) => sum + (r.grand_total || 0), 0),
        total_gst: data.reduce((sum, r) => sum + (r.gst_total || 0), 0)
    }), [data])

    // Fetch from v_sales_summary_monthly view ONLY
    const fetchData = useCallback(async () => {
        if (!supabase || !mountedRef.current || fetchingRef.current) return

        fetchingRef.current = true
        setLoading(true)
        setError(null)
        setIsPermissionError(false)

        try {
            // DEBUG: Log current user
            const { data: userData } = await supabase.auth.getUser()
            console.log('[Monthly Sales] User ID:', userData?.user?.id)

            // Query view ONLY - NO joins, NO embeds
            let query = supabase
                .from('v_sales_summary_monthly')
                .select('*')
                .order('sales_month', { ascending: false })

            // Apply date filters on sales_month
            if (dateFrom) {
                query = query.gte('sales_month', dateFrom)
            }
            if (dateTo) {
                query = query.lte('sales_month', dateTo)
            }

            const { data: rows, error: fetchError } = await query

            // DEBUG: Log results
            console.log('[Monthly Sales] Error:', fetchError?.message, fetchError?.details, fetchError?.code)
            console.log('[Monthly Sales] Rows:', rows?.length)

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
            console.error('[Monthly Sales] Error:', err)
            if (mountedRef.current) {
                setError(err.message || 'Failed to fetch data')
            }
        } finally {
            if (mountedRef.current) {
                setLoading(false)
            }
            fetchingRef.current = false
        }
    }, [dateFrom, dateTo])

    // Export to CSV
    const exportCSV = () => {
        if (data.length === 0) return

        const headers = ['Month', 'Invoices', 'Taxable', 'GST', 'Total']
        const rows = data.map(r => [
            r.sales_month,
            r.invoices_count,
            r.taxable_total,
            r.gst_total,
            r.grand_total
        ])

        const csv = [headers.join(','), ...rows.map(r => r.join(','))].join('\n')
        const blob = new Blob([csv], { type: 'text/csv' })
        const url = URL.createObjectURL(blob)
        const a = document.createElement('a')
        a.href = url
        a.download = `monthly-sales-${new Date().toISOString().split('T')[0]}.csv`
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
    const columns: Column<MonthlySalesRow>[] = useMemo(() => [
        {
            key: 'sales_month',
            header: 'Month',
            sortable: true,
            render: (row) => (
                <span className="text-gray-900 dark:text-white font-medium">
                    {formatMonth(row.sales_month)}
                </span>
            )
        },
        {
            key: 'invoices_count',
            header: 'Invoices',
            align: 'center',
            sortable: true,
            render: (row) => (
                <span className="text-gray-700 dark:text-gray-300 font-medium">
                    {row.invoices_count}
                </span>
            )
        },
        {
            key: 'taxable_total',
            header: 'Taxable',
            align: 'right',
            sortable: true,
            render: (row) => (
                <span className="text-gray-600 dark:text-gray-400">
                    {formatCurrency(row.taxable_total)}
                </span>
            )
        },
        {
            key: 'gst_total',
            header: 'GST',
            align: 'right',
            sortable: true,
            render: (row) => (
                <span className="text-gray-500 dark:text-gray-500">
                    {formatCurrency(row.gst_total)}
                </span>
            )
        },
        {
            key: 'grand_total',
            header: 'Total',
            align: 'right',
            sortable: true,
            render: (row) => (
                <span className="font-bold text-green-600 dark:text-green-400">
                    {formatCurrency(row.grand_total)}
                </span>
            )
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
            title="Monthly Sales Summary"
            subtitle="Month-wise invoiced sales totals from v_sales_summary_monthly"
            icon={<BarChart3 className="text-primary-600" size={24} />}
            breadcrumb={[
                { label: 'Sales', href: '/reports/sales/daily' },
                { label: 'Monthly Summary' }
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
                                Run: <code className="bg-red-100 px-1 rounded">GRANT SELECT ON v_sales_summary_monthly TO authenticated;</code>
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
                    label="Total Months"
                    value={kpis.total_months}
                    icon={<Calendar size={24} />}
                    iconBgColor="bg-blue-100 dark:bg-blue-900/30"
                    iconColor="text-blue-600"
                    loading={loading}
                />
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
                    label="Total GST"
                    value={formatCurrency(kpis.total_gst)}
                    icon={<Percent size={24} />}
                    iconBgColor="bg-orange-100 dark:bg-orange-900/30"
                    iconColor="text-orange-600"
                    loading={loading}
                />
            </KPIGrid>

            {/* Filters */}
            <div className="mb-6 p-4 bg-white dark:bg-slate-800 rounded-xl border border-gray-200 dark:border-slate-700">
                <div className="flex flex-wrap items-center gap-4">
                    <div className="flex items-center gap-2">
                        <label className="text-sm text-gray-600 dark:text-gray-400">From:</label>
                        <input
                            type="month"
                            value={dateFrom ? dateFrom.slice(0, 7) : ''}
                            onChange={(e) => setDateFrom(e.target.value ? `${e.target.value}-01` : '')}
                            className="px-3 py-2 border border-gray-300 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-700 text-gray-900 dark:text-white text-sm"
                        />
                    </div>
                    <div className="flex items-center gap-2">
                        <label className="text-sm text-gray-600 dark:text-gray-400">To:</label>
                        <input
                            type="month"
                            value={dateTo ? dateTo.slice(0, 7) : ''}
                            onChange={(e) => setDateTo(e.target.value ? `${e.target.value}-01` : '')}
                            className="px-3 py-2 border border-gray-300 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-700 text-gray-900 dark:text-white text-sm"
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
                        Export CSV
                    </button>
                </div>
            </div>

            {/* Table */}
            <div className="mb-4">
                <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
                    Monthly Sales ({data.length} months)
                </h2>
            </div>

            <DataTable
                columns={columns}
                data={data}
                loading={loading}
                rowKey={(row) => row.sales_month}
                emptyMessage={error ? "Unable to load data" : "No data found"}
                emptyIcon={<BarChart3 size={48} />}
                stickyHeader={true}
                maxHeight="600px"
            />
        </ReportPageLayout>
    )
}
