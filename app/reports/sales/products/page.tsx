'use client'

/**
 * Reports → Sales → Product Sales Page
 * Route: /reports/sales/products
 * 
 * QUERIES: v_product_sales view ONLY
 * Columns: sku, product_name, category_name, total_cartons_sold, total_pcs_sold,
 *          taxable_total, gst_total, grand_total, invoices_count
 */

import { useEffect, useState, useCallback, useRef, useMemo } from 'react'
import { useRouter } from 'next/navigation'
import { useAuth, isSupabaseConfigured } from '@/lib/auth'
import { supabase } from '@/lib/supabase'
import { ReportPageLayout, ReportLoadingState, ReportAccessDenied } from '@/app/components/reports/ReportPageLayout'
import { KPICard, KPIGrid } from '@/app/components/reports/KPICard'
import { DataTable, Column } from '@/app/components/reports/DataTable'
import {
    ShoppingBag,
    DollarSign,
    Package,
    Percent,
    AlertTriangle,
    RefreshCw,
    Download,
    Search,
    ChevronDown
} from 'lucide-react'

// View row type - EXACT match to v_product_sales
interface ProductSalesRow {
    sku: string                    // text
    product_name: string           // text
    category_name: string | null   // text | nullable
    total_cartons_sold: number     // numeric
    total_pcs_sold: number         // numeric
    taxable_total: number          // numeric
    gst_total: number              // numeric
    grand_total: number            // numeric
    invoices_count: number         // bigint/int
}

export default function ProductSalesReportPage() {
    const { user, profile, loading: authLoading } = useAuth()
    const router = useRouter()

    // State
    const [data, setData] = useState<ProductSalesRow[]>([])
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState<string | null>(null)
    const [isPermissionError, setIsPermissionError] = useState(false)

    // Filters & Pagination
    const [search, setSearch] = useState('')
    const [limit, setLimit] = useState(100)
    const [hasMore, setHasMore] = useState(false)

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

    // Format number
    const formatNumber = (num: number | null) => {
        if (num === null || num === undefined) return '-'
        return new Intl.NumberFormat('en-IN').format(num)
    }

    // KPI Cards - computed from returned rows ONLY
    const kpis = useMemo(() => ({
        total_products: data.length,
        total_sales: data.reduce((sum, r) => sum + (r.grand_total || 0), 0),
        total_taxable: data.reduce((sum, r) => sum + (r.taxable_total || 0), 0),
        total_gst: data.reduce((sum, r) => sum + (r.gst_total || 0), 0)
    }), [data])

    // Fetch from v_product_sales view ONLY
    const fetchData = useCallback(async (loadMore = false) => {
        if (!supabase || !mountedRef.current || fetchingRef.current) return

        fetchingRef.current = true
        if (!loadMore) {
            setLoading(true)
        }
        setError(null)
        setIsPermissionError(false)

        try {
            // DEBUG: Log current user
            const { data: userData } = await supabase.auth.getUser()
            console.log('[Product Sales] User ID:', userData?.user?.id)

            // Query view ONLY - NO joins, NO embeds
            let query = supabase
                .from('v_product_sales')
                .select('*')
                .order('grand_total', { ascending: false })

            // Apply search filter using ilike
            if (search.trim()) {
                const q = search.trim()
                query = query.or(`sku.ilike.%${q}%,product_name.ilike.%${q}%,category_name.ilike.%${q}%`)
            }

            // Pagination
            const fetchLimit = loadMore ? limit + 50 : limit
            query = query.limit(fetchLimit + 1) // +1 to check if there's more

            const { data: rows, error: fetchError } = await query

            // DEBUG: Log results
            console.log('[Product Sales] Error:', fetchError?.message, fetchError?.details, fetchError?.code)
            console.log('[Product Sales] Rows:', rows?.length)

            if (fetchError) {
                const msg = (fetchError.message || '').toLowerCase()
                const isPermErr = msg.includes('permission denied') ||
                    msg.includes('row level security') ||
                    msg.includes('rls') ||
                    fetchError.code === '42501'
                setIsPermissionError(isPermErr)
                throw fetchError
            }

            if (mountedRef.current && rows) {
                // Check if there's more data
                if (rows.length > fetchLimit) {
                    setHasMore(true)
                    setData(rows.slice(0, fetchLimit))
                } else {
                    setHasMore(false)
                    setData(rows)
                }
                if (loadMore) {
                    setLimit(fetchLimit)
                }
            }
        } catch (err: any) {
            console.error('[Product Sales] Error:', err)
            if (mountedRef.current) {
                setError(err.message || 'Failed to fetch data')
            }
        } finally {
            if (mountedRef.current) {
                setLoading(false)
            }
            fetchingRef.current = false
        }
    }, [search, limit])

    // Export to CSV
    const exportCSV = () => {
        if (data.length === 0) return

        const headers = ['SKU', 'Product', 'Category', 'Cartons Sold', 'PCS Sold', 'Taxable', 'GST', 'Total', 'Invoices']
        const rows = data.map(r => [
            r.sku,
            `"${r.product_name}"`,
            r.category_name || '',
            r.total_cartons_sold,
            r.total_pcs_sold,
            r.taxable_total,
            r.gst_total,
            r.grand_total,
            r.invoices_count
        ])

        const csv = [headers.join(','), ...rows.map(r => r.join(','))].join('\n')
        const blob = new Blob([csv], { type: 'text/csv' })
        const url = URL.createObjectURL(blob)
        const a = document.createElement('a')
        a.href = url
        a.download = `product-sales-${new Date().toISOString().split('T')[0]}.csv`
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

    // Debounced search
    useEffect(() => {
        const timer = setTimeout(() => {
            if (user && profile && canAccessReports) {
                setLimit(100) // Reset pagination on new search
                fetchData()
            }
        }, 300)
        return () => clearTimeout(timer)
    }, [search])

    // Table columns - render view fields directly
    const columns: Column<ProductSalesRow>[] = useMemo(() => [
        {
            key: 'sku',
            header: 'SKU',
            sortable: true,
            render: (row) => (
                <span className="text-gray-600 dark:text-gray-400 font-mono text-sm">
                    {row.sku}
                </span>
            )
        },
        {
            key: 'product_name',
            header: 'Product',
            sortable: true,
            render: (row) => (
                <span className="text-gray-900 dark:text-white font-medium">
                    {row.product_name}
                </span>
            )
        },
        {
            key: 'category_name',
            header: 'Category',
            sortable: true,
            render: (row) => (
                <span className="text-gray-500 dark:text-gray-400">
                    {row.category_name || '-'}
                </span>
            )
        },
        {
            key: 'total_cartons_sold',
            header: 'Cartons Sold',
            align: 'right',
            sortable: true,
            render: (row) => (
                <span className="text-gray-700 dark:text-gray-300 font-medium">
                    {formatNumber(row.total_cartons_sold)}
                </span>
            )
        },
        {
            key: 'total_pcs_sold',
            header: 'PCS Sold',
            align: 'right',
            sortable: true,
            render: (row) => (
                <span className="text-gray-500 dark:text-gray-400">
                    {formatNumber(row.total_pcs_sold)}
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
        },
        {
            key: 'invoices_count',
            header: 'Invoices',
            align: 'center',
            sortable: true,
            render: (row) => (
                <span className="text-gray-700 dark:text-gray-300">
                    {row.invoices_count}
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
            title="Product Sales"
            subtitle="Product-wise sales rollup from v_product_sales"
            icon={<ShoppingBag className="text-primary-600" size={24} />}
            breadcrumb={[
                { label: 'Sales', href: '/reports/sales/daily' },
                { label: 'Product Sales' }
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
                                Run: <code className="bg-red-100 px-1 rounded">GRANT SELECT ON v_product_sales TO authenticated;</code>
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
                    label="Total Products"
                    value={kpis.total_products}
                    icon={<Package size={24} />}
                    iconBgColor="bg-blue-100 dark:bg-blue-900/30"
                    iconColor="text-blue-600"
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
                    label="Total Taxable"
                    value={formatCurrency(kpis.total_taxable)}
                    icon={<ShoppingBag size={24} />}
                    iconBgColor="bg-primary-100 dark:bg-primary-900/30"
                    iconColor="text-primary-600"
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
                    <div className="relative flex-1 min-w-[200px] max-w-md">
                        <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                        <input
                            type="text"
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            placeholder="Search by SKU, product, or category..."
                            className="w-full pl-10 pr-4 py-2 border border-gray-300 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-700 text-gray-900 dark:text-white text-sm"
                        />
                    </div>
                    <button
                        onClick={() => fetchData()}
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
                    Product Sales ({data.length} products{hasMore ? '+' : ''})
                </h2>
            </div>

            <DataTable
                columns={columns}
                data={data}
                loading={loading}
                rowKey={(row) => row.sku}
                emptyMessage={error ? "Unable to load data" : "No data found"}
                emptyIcon={<ShoppingBag size={48} />}
                stickyHeader={true}
                maxHeight="600px"
            />

            {/* Load More */}
            {hasMore && (
                <div className="mt-4 flex justify-center">
                    <button
                        onClick={() => fetchData(true)}
                        disabled={loading}
                        className="flex items-center gap-2 px-6 py-3 bg-gray-100 dark:bg-slate-700 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-200 dark:hover:bg-slate-600 transition-colors"
                    >
                        <ChevronDown size={18} />
                        Load More Products
                    </button>
                </div>
            )}
        </ReportPageLayout>
    )
}
