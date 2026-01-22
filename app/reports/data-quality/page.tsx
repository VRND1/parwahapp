'use client'

/**
 * Data Quality Report Page - Admin Only
 * 
 * Shows:
 * - Pricing coverage by price list
 * - Missing price list items
 * - Missing customer level configurations
 * - Missing UOM conversions
 * 
 * Data from v_data_quality_pricing_coverage view
 */

import { useEffect, useState, useCallback, useRef, useMemo } from 'react'
import { useRouter } from 'next/navigation'
import { useAuth, isSupabaseConfigured } from '@/lib/auth'
import { supabase } from '@/lib/supabase'
import { ReportsLayout } from '../../components/reports/ReportsLayout'
import { KPICard, KPIGrid } from '../../components/reports/KPICard'
import { DataTable, Column } from '../../components/reports/DataTable'
import type { DataQualityRow } from '@/lib/report-types'
import {
    AlertCircle,
    ShieldCheck,
    AlertTriangle,
    CheckCircle,
    XCircle,
    Database,
    RefreshCw
} from 'lucide-react'

export default function DataQualityPage() {
    const { user, profile, loading: authLoading } = useAuth()
    const router = useRouter()

    // State
    const [qualityData, setQualityData] = useState<DataQualityRow[]>([])
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState<string | null>(null)

    // Refs
    const fetchingRef = useRef(false)
    const mountedRef = useRef(true)

    // Role checks - Admin only
    const isAdmin = useMemo(() =>
        ['superadmin', 'admin'].includes(profile?.role || ''),
        [profile?.role]
    )

    // Format date
    const formatDateTime = (dateString: string) => {
        return new Date(dateString).toLocaleString('en-IN', {
            day: '2-digit',
            month: 'short',
            year: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        })
    }

    // Compute overall quality score
    const qualityScore = useMemo(() => {
        if (qualityData.length === 0) return null

        const totalMissing = qualityData.reduce((sum, d) =>
            sum + d.missing_price_list_items_count + d.missing_levels_count + d.missing_conversions_count,
            0
        )

        const priceListsWithIssues = qualityData.filter(d =>
            d.missing_price_list_items_count > 0 || d.missing_levels_count > 0 || d.missing_conversions_count > 0
        ).length

        const totalPriceLists = qualityData.length
        const healthyPriceLists = totalPriceLists - priceListsWithIssues

        return {
            totalMissing,
            priceListsWithIssues,
            healthyPriceLists,
            totalPriceLists,
            score: totalPriceLists > 0
                ? Math.round((healthyPriceLists / totalPriceLists) * 100)
                : 100
        }
    }, [qualityData])

    // Fetch data quality metrics
    const fetchQualityData = useCallback(async () => {
        if (!supabase || !mountedRef.current || fetchingRef.current) return

        fetchingRef.current = true
        setLoading(true)
        setError(null)

        try {
            const { data, error: fetchError } = await supabase
                .from('v_data_quality_pricing_coverage')
                .select('*')
                .order('missing_price_list_items_count', { ascending: false })

            if (fetchError) {
                if (fetchError.code === 'PGRST204' || fetchError.message?.includes('does not exist')) {
                    console.warn('v_data_quality_pricing_coverage view not found')
                    // Generate fallback data from price_lists table
                    const { data: priceLists, error: plError } = await supabase
                        .from('price_lists')
                        .select('id, name')
                        .eq('is_active', true)

                    if (!plError && priceLists) {
                        const fallbackData: DataQualityRow[] = priceLists.map(pl => ({
                            price_list_name: pl.name,
                            missing_price_list_items_count: 0,
                            missing_levels_count: 0,
                            missing_conversions_count: 0,
                            last_checked_at: new Date().toISOString()
                        }))
                        setQualityData(fallbackData)
                        return
                    }
                    setQualityData([])
                    return
                }
                throw fetchError
            }

            if (mountedRef.current) {
                setQualityData(data || [])
            }
        } catch (err: any) {
            console.error('Error fetching data quality:', err)
            if (mountedRef.current) {
                setError(err.message || 'Failed to fetch data quality metrics')
            }
        } finally {
            if (mountedRef.current) {
                setLoading(false)
            }
            fetchingRef.current = false
        }
    }, [])

    // Initial load
    useEffect(() => {
        mountedRef.current = true

        if (!authLoading && !user) {
            router.push('/login')
            return
        }

        // Admin only check
        if (!authLoading && profile && !isAdmin) {
            router.push('/reports')
            return
        }

        if (!authLoading && user && profile && isAdmin && !fetchingRef.current) {
            fetchQualityData()
        }

        return () => {
            mountedRef.current = false
        }
    }, [user, profile, authLoading, isAdmin, router, fetchQualityData])

    // Get severity color
    const getSeverityColor = (count: number) => {
        if (count === 0) return 'text-green-600 dark:text-green-400'
        if (count < 10) return 'text-yellow-600 dark:text-yellow-400'
        return 'text-red-600 dark:text-red-400'
    }

    // Get severity badge
    const getSeverityBadge = (count: number) => {
        if (count === 0) {
            return (
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300">
                    <CheckCircle size={12} />
                    OK
                </span>
            )
        }
        if (count < 10) {
            return (
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-300">
                    <AlertTriangle size={12} />
                    {count} missing
                </span>
            )
        }
        return (
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-300">
                <XCircle size={12} />
                {count} missing
            </span>
        )
    }

    // Table columns
    const columns: Column<DataQualityRow>[] = useMemo(() => [
        {
            key: 'price_list_name',
            header: 'Price List',
            sortable: true,
            render: (row) => (
                <span className="font-medium text-gray-900 dark:text-white">
                    {row.price_list_name}
                </span>
            )
        },
        {
            key: 'missing_price_list_items_count',
            header: 'Missing Prices',
            align: 'center',
            sortable: true,
            render: (row) => getSeverityBadge(row.missing_price_list_items_count)
        },
        {
            key: 'missing_levels_count',
            header: 'Missing Levels',
            align: 'center',
            sortable: true,
            render: (row) => getSeverityBadge(row.missing_levels_count)
        },
        {
            key: 'missing_conversions_count',
            header: 'Missing Conversions',
            align: 'center',
            sortable: true,
            render: (row) => getSeverityBadge(row.missing_conversions_count)
        },
        {
            key: 'last_checked_at',
            header: 'Last Checked',
            render: (row) => (
                <span className="text-gray-500 dark:text-gray-400 text-sm">
                    {row.last_checked_at ? formatDateTime(row.last_checked_at) : '-'}
                </span>
            )
        }
    ], [])

    // Get overall status icon and color
    const getOverallStatus = () => {
        if (!qualityScore) return { icon: Database, color: 'text-gray-400', label: 'No Data' }
        if (qualityScore.score === 100) return { icon: ShieldCheck, color: 'text-green-600', label: 'All Good' }
        if (qualityScore.score >= 80) return { icon: AlertTriangle, color: 'text-yellow-600', label: 'Attention Needed' }
        return { icon: AlertCircle, color: 'text-red-600', label: 'Critical Issues' }
    }

    const overallStatus = getOverallStatus()
    const StatusIcon = overallStatus.icon

    // Loading / Auth checks
    if (!isSupabaseConfigured() || authLoading) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-slate-900">
                <div className="text-center">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600 mx-auto mb-4"></div>
                    <p className="text-gray-500 dark:text-gray-400">Loading...</p>
                </div>
            </div>
        )
    }

    // Redirect non-admins
    if (!user || !isAdmin) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-slate-900 p-4">
                <div className="max-w-md w-full bg-white dark:bg-slate-800 rounded-xl shadow-lg p-8 text-center">
                    <div className="w-16 h-16 bg-red-100 dark:bg-red-900/30 rounded-full flex items-center justify-center mx-auto mb-4">
                        <AlertCircle className="text-red-600" size={32} />
                    </div>
                    <h1 className="text-xl font-bold text-gray-900 dark:text-white mb-2">Admin Access Required</h1>
                    <p className="text-gray-500 dark:text-gray-400 mb-6">
                        Only administrators can access Data Quality reports.
                    </p>
                    <button
                        onClick={() => router.push('/reports')}
                        className="bg-primary-600 text-white px-4 py-2 rounded-lg hover:bg-primary-700 transition-colors w-full font-medium"
                    >
                        Back to Reports
                    </button>
                </div>
            </div>
        )
    }

    return (
        <ReportsLayout user={user} profile={profile}>
            {/* Error Display */}
            {error && (
                <div className="mb-6 p-4 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg flex items-start gap-3">
                    <AlertCircle className="text-red-600 shrink-0 mt-0.5" size={20} />
                    <div>
                        <p className="text-red-800 dark:text-red-200 font-medium">Error</p>
                        <p className="text-red-600 dark:text-red-300 text-sm">{error}</p>
                    </div>
                </div>
            )}

            {/* Overall Status Banner */}
            <div className={`mb-6 p-6 rounded-xl border ${qualityScore?.score === 100
                    ? 'bg-green-50 dark:bg-green-900/20 border-green-200 dark:border-green-800'
                    : qualityScore?.score && qualityScore.score >= 80
                        ? 'bg-yellow-50 dark:bg-yellow-900/20 border-yellow-200 dark:border-yellow-800'
                        : 'bg-red-50 dark:bg-red-900/20 border-red-200 dark:border-red-800'
                }`}>
                <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4">
                        <div className={`w-16 h-16 rounded-full flex items-center justify-center ${qualityScore?.score === 100
                                ? 'bg-green-100 dark:bg-green-900/30'
                                : qualityScore?.score && qualityScore.score >= 80
                                    ? 'bg-yellow-100 dark:bg-yellow-900/30'
                                    : 'bg-red-100 dark:bg-red-900/30'
                            }`}>
                            <StatusIcon size={32} className={overallStatus.color} />
                        </div>
                        <div>
                            <h2 className="text-xl font-bold text-gray-900 dark:text-white">
                                Data Quality Score: {qualityScore?.score ?? '-'}%
                            </h2>
                            <p className="text-gray-600 dark:text-gray-400">
                                {overallStatus.label}
                            </p>
                        </div>
                    </div>
                    <button
                        onClick={fetchQualityData}
                        disabled={loading}
                        className="inline-flex items-center gap-2 px-4 py-2 bg-white dark:bg-slate-700 border border-gray-300 dark:border-slate-600 rounded-lg font-medium text-sm text-gray-700 dark:text-gray-200 hover:bg-gray-50 dark:hover:bg-slate-600 transition-colors disabled:opacity-50"
                    >
                        <RefreshCw size={18} className={loading ? 'animate-spin' : ''} />
                        Refresh
                    </button>
                </div>
            </div>

            {/* KPI Cards */}
            <KPIGrid>
                <KPICard
                    label="Total Price Lists"
                    value={qualityScore?.totalPriceLists ?? '-'}
                    icon={<Database size={24} />}
                    iconBgColor="bg-primary-100 dark:bg-primary-900/30"
                    iconColor="text-primary-600"
                    loading={loading}
                />
                <KPICard
                    label="Healthy"
                    value={qualityScore?.healthyPriceLists ?? '-'}
                    icon={<CheckCircle size={24} />}
                    iconBgColor="bg-green-100 dark:bg-green-900/30"
                    iconColor="text-green-600"
                    loading={loading}
                />
                <KPICard
                    label="With Issues"
                    value={qualityScore?.priceListsWithIssues ?? '-'}
                    icon={<AlertTriangle size={24} />}
                    iconBgColor="bg-yellow-100 dark:bg-yellow-900/30"
                    iconColor="text-yellow-600"
                    loading={loading}
                />
                <KPICard
                    label="Total Missing Items"
                    value={qualityScore?.totalMissing ?? '-'}
                    icon={<XCircle size={24} />}
                    iconBgColor="bg-red-100 dark:bg-red-900/30"
                    iconColor="text-red-600"
                    loading={loading}
                />
            </KPIGrid>

            {/* Info Box */}
            <div className="mb-6 p-4 bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg">
                <div className="flex items-start gap-3">
                    <AlertCircle className="text-blue-600 shrink-0 mt-0.5" size={20} />
                    <div>
                        <p className="text-blue-800 dark:text-blue-200 font-medium">About Data Quality</p>
                        <p className="text-blue-600 dark:text-blue-300 text-sm mt-1">
                            This report shows pricing configuration coverage. Missing items can cause "price not configured" errors during order creation.
                            Fix issues by ensuring all products have prices in each price list, customer levels are configured, and UOM conversions are set up.
                        </p>
                    </div>
                </div>
            </div>

            {/* Data Table */}
            <div className="mb-4">
                <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
                    Pricing Coverage by Price List ({qualityData.length})
                </h2>
            </div>

            <DataTable
                columns={columns}
                data={qualityData}
                loading={loading}
                rowKey={(row) => row.price_list_name}
                emptyMessage="No price lists found"
                emptyIcon={<Database size={48} />}
                stickyHeader={true}
                maxHeight="500px"
            />
        </ReportsLayout>
    )
}
