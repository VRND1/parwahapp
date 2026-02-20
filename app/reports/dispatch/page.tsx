'use client'

/**
 * Reports → Dispatch Page
 * Route: /reports/dispatch
 * 
 * QUERIES: v_dispatch_register view ONLY
 * Actual columns: order_id, invoice_id, invoice_number, customer_id, customer_name,
 *                 dispatch_status, invoice_status, payment_status,
 *                 dispatch_updated_at, order_created_at, price_list_id, price_list_name
 */

import { useEffect, useState, useCallback, useRef, useMemo } from 'react'
import { useRouter } from 'next/navigation'
import { useAuth, isSupabaseConfigured } from '@/lib/auth'
import { supabase } from '@/lib/supabase'
import { ReportPageLayout, ReportLoadingState, ReportAccessDenied } from '@/app/components/reports/ReportPageLayout'
import { KPICard, KPIGrid } from '@/app/components/reports/KPICard'
import { DataTable, Column } from '@/app/components/reports/DataTable'
import {
    Truck,
    Package,
    Clock,
    CheckCircle,
    AlertTriangle,
    RefreshCw,
    Download,
    Search,
    Trash2,
    X
} from 'lucide-react'

// View row type - EXACT match to v_dispatch_register
interface DispatchRow {
    order_id: string
    invoice_id: string | null
    invoice_number: string | null
    customer_id: string
    customer_name: string
    dispatch_status: string
    invoice_status: string
    payment_status: string
    dispatch_updated_at: string | null
    order_created_at: string | null
    price_list_id: string | null
    price_list_name: string | null
}

export default function DispatchReportPage() {
    const { user, profile, loading: authLoading } = useAuth()
    const router = useRouter()

    // State
    const [data, setData] = useState<DispatchRow[]>([])
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState<string | null>(null)
    const [isPermissionError, setIsPermissionError] = useState(false)

    // Delete state
    const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null)
    const [deleting, setDeleting] = useState(false)
    const [deleteError, setDeleteError] = useState<string | null>(null)
    const [successMessage, setSuccessMessage] = useState<string | null>(null)

    // Filters
    const [search, setSearch] = useState('')
    const [dispatchStatus, setDispatchStatus] = useState('')

    // Refs
    const fetchingRef = useRef(false)
    const mountedRef = useRef(true)

    // Role checks
    const canAccessReports = useMemo(() =>
        ['superadmin', 'mis_admin', 'admin', 'finance_admin'].includes(profile?.role || ''),
        [profile?.role]
    )

    // Only superadmin can delete dispatches
    const canDeleteDispatch = useMemo(() => profile?.role === 'superadmin', [profile?.role])

    // Format date
    const formatDate = (dateString: string | null) => {
        if (!dateString) return '-'
        return new Date(dateString).toLocaleDateString('en-IN', {
            day: '2-digit',
            month: 'short',
            year: 'numeric'
        })
    }

    // Format datetime
    const formatDateTime = (dateString: string | null) => {
        if (!dateString) return '-'
        return new Date(dateString).toLocaleString('en-IN', {
            day: '2-digit',
            month: 'short',
            hour: '2-digit',
            minute: '2-digit'
        })
    }

    // Status badge
    const getStatusBadge = (status: string, type: 'dispatch' | 'invoice' | 'payment') => {
        const configs = {
            dispatch: {
                dispatched: 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400',
                reversed: 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400',
                pending: 'bg-gray-100 text-gray-600 dark:bg-gray-700 dark:text-gray-400',
                not_dispatched: 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400'
            },
            invoice: {
                confirmed: 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400',
                invoiced: 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400',
                pending: 'bg-gray-100 text-gray-600 dark:bg-gray-700 dark:text-gray-400',
                not_invoiced: 'bg-gray-100 text-gray-600 dark:bg-gray-700 dark:text-gray-400',
                cancelled: 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400'
            },
            payment: {
                paid: 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400',
                partial: 'bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-400',
                pending: 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400',
                unpaid: 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400'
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
    const kpis = useMemo(() => {
        const dispatched = data.filter(r => r.dispatch_status === 'dispatched').length
        const notDispatched = data.filter(r => r.dispatch_status === 'not_dispatched' || r.dispatch_status === 'pending').length
        const readyToDispatch = data.filter(r =>
            (r.invoice_status === 'invoiced' || r.invoice_status === 'confirmed') &&
            r.payment_status !== 'unpaid' &&
            r.dispatch_status !== 'dispatched'
        ).length

        return {
            total_orders: data.length,
            dispatched: dispatched,
            not_dispatched: notDispatched,
            ready_to_dispatch: readyToDispatch
        }
    }, [data])

    // Fetch from v_dispatch_register view ONLY
    const fetchData = useCallback(async () => {
        if (!supabase || !mountedRef.current || fetchingRef.current) return

        fetchingRef.current = true
        setLoading(true)
        setError(null)
        setIsPermissionError(false)

        try {
            // DEBUG: Log current user
            const { data: userData } = await supabase.auth.getUser()
            console.log('[Dispatch] User ID:', userData?.user?.id)
            console.log('[Dispatch] Querying view: v_dispatch_register')

            // Query view ONLY - NO joins, NO embeds
            // Order by actual columns: dispatch_updated_at, order_created_at, order_id
            let query = supabase
                .from('v_dispatch_register')
                .select('*')
                .order('dispatch_updated_at', { ascending: false, nullsFirst: false })
                .order('order_created_at', { ascending: false })
                .order('order_id', { ascending: false })

            // Apply filters
            if (dispatchStatus) {
                query = query.eq('dispatch_status', dispatchStatus)
            }
            if (search.trim()) {
                const q = search.trim()
                query = query.or(`invoice_number.ilike.%${q}%,customer_name.ilike.%${q}%`)
            }

            const { data: rows, error: fetchError } = await query.limit(500)

            // DEBUG: Log results
            console.log('[Dispatch] Error:', fetchError?.message, fetchError?.details, fetchError?.code)
            console.log('[Dispatch] Rows:', rows?.length)
            if (rows && rows.length > 0) {
                console.log('[Dispatch] Sample row keys:', Object.keys(rows[0]))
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
            console.error('[Dispatch] Error:', err)
            if (mountedRef.current) {
                setError(err.message || 'Failed to fetch data')
            }
        } finally {
            if (mountedRef.current) {
                setLoading(false)
            }
            fetchingRef.current = false
        }
    }, [dispatchStatus, search])

    // Export to CSV
    const exportCSV = () => {
        if (data.length === 0) return

        const headers = ['Invoice No', 'Customer', 'Price List', 'Invoice Status', 'Payment Status', 'Dispatch Status', 'Order Date', 'Dispatch Updated']
        const rows = data.map(r => [
            r.invoice_number || '',
            `"${r.customer_name}"`,
            r.price_list_name || '',
            r.invoice_status,
            r.payment_status,
            r.dispatch_status,
            r.order_created_at || '',
            r.dispatch_updated_at || ''
        ])

        const csv = [headers.join(','), ...rows.map(r => r.join(','))].join('\n')
        const blob = new Blob([csv], { type: 'text/csv' })
        const url = URL.createObjectURL(blob)
        const a = document.createElement('a')
        a.href = url
        a.download = `dispatch-${new Date().toISOString().split('T')[0]}.csv`
        a.click()
        a.click()
    }

    // Delete dispatch handler
    const handleDeleteDispatch = async (orderId: string) => {
        if (!supabase || !canDeleteDispatch) {
            setDeleteError('You do not have permission to delete dispatch records')
            return
        }

        setDeleting(true)
        setDeleteError(null)

        try {
            // Delete from dispatches table using order_id
            const { error: deleteError } = await supabase
                .from('dispatches')
                .delete()
                .eq('order_id', orderId)

            if (deleteError) {
                console.error('Error deleting dispatch:', deleteError)
                setDeleteError(`Failed to delete dispatch: ${deleteError.message}`)
                return
            }

            // Success
            setSuccessMessage('Dispatch record deleted successfully')
            setDeleteConfirmId(null)
            await fetchData()

            setTimeout(() => setSuccessMessage(null), 3000)
        } catch (err: any) {
            console.error('Error in handleDeleteDispatch:', err)
            setDeleteError(err.message || 'Failed to delete dispatch')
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
    const columns: Column<DispatchRow>[] = useMemo(() => [
        {
            key: 'invoice_number',
            header: 'Invoice No',
            render: (row) => (
                <span className="text-gray-900 dark:text-white font-medium">
                    {row.invoice_number || '-'}
                </span>
            )
        },
        {
            key: 'customer_name',
            header: 'Customer',
            sortable: true,
            render: (row) => (
                <span className="text-gray-700 dark:text-gray-300">
                    {row.customer_name || 'N/A'}
                </span>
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
            key: 'invoice_status',
            header: 'Invoice',
            render: (row) => getStatusBadge(row.invoice_status, 'invoice')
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
        {
            key: 'order_created_at',
            header: 'Order Date',
            sortable: true,
            render: (row) => (
                <span className="text-gray-500 dark:text-gray-500 text-sm">
                    {formatDate(row.order_created_at)}
                </span>
            )
        },
        {
            key: 'dispatch_updated_at',
            header: 'Updated',
            sortable: true,
            render: (row) => (
                <span className="text-gray-500 dark:text-gray-500 text-sm">
                    {formatDateTime(row.dispatch_updated_at)}
                </span>
            )
        },

        // Actions column - only for superadmin
        ...(canDeleteDispatch ? [{
            key: 'actions' as keyof DispatchRow,
            header: 'Actions',
            align: 'center' as const,
            render: (row: DispatchRow) => (
                <button
                    onClick={(e) => {
                        e.stopPropagation()
                        setDeleteConfirmId(row.order_id)
                        setDeleteError(null)
                    }}
                    className="p-2 text-gray-400 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-colors"
                    title="Delete Dispatch Record"
                >
                    <Trash2 size={16} />
                </button>
            )
        }] : [])
    ], [canDeleteDispatch])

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
            title="Dispatch Register"
            subtitle="Order dispatch status from v_dispatch_register view"
            icon={<Truck className="text-primary-600" size={24} />}
            breadcrumb={[{ label: 'Dispatch' }]}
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
                                Run: <code className="bg-red-100 px-1 rounded">GRANT SELECT ON v_dispatch_register TO authenticated;</code>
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
                            <h3 className="text-lg font-semibold text-red-800 dark:text-red-200">Confirm Delete Dispatch</h3>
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
                                Are you sure you want to delete this dispatch record?
                            </p>
                            <p className="text-sm text-gray-500 dark:text-gray-400 mb-4">
                                This action cannot be undone. The order will be marked as not dispatched.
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
                                    onClick={() => handleDeleteDispatch(deleteConfirmId)}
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
                                            Delete Dispatch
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
                    label="Total Orders"
                    value={kpis.total_orders}
                    icon={<Package size={24} />}
                    iconBgColor="bg-primary-100 dark:bg-primary-900/30"
                    iconColor="text-primary-600"
                    loading={loading}
                />
                <KPICard
                    label="Ready to Dispatch"
                    value={kpis.ready_to_dispatch}
                    icon={<Clock size={24} />}
                    iconBgColor="bg-orange-100 dark:bg-orange-900/30"
                    iconColor="text-orange-600"
                    subtitle="Invoiced + Paid"
                    loading={loading}
                />
                <KPICard
                    label="Dispatched"
                    value={kpis.dispatched}
                    icon={<CheckCircle size={24} />}
                    iconBgColor="bg-green-100 dark:bg-green-900/30"
                    iconColor="text-green-600"
                    loading={loading}
                />
                <KPICard
                    label="Pending Dispatch"
                    value={kpis.not_dispatched}
                    icon={<Truck size={24} />}
                    iconBgColor="bg-yellow-100 dark:bg-yellow-900/30"
                    iconColor="text-yellow-600"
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
                    <select
                        value={dispatchStatus}
                        onChange={(e) => setDispatchStatus(e.target.value)}
                        className="px-3 py-2 border border-gray-300 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-700 text-gray-900 dark:text-white text-sm"
                    >
                        <option value="">All Status</option>
                        <option value="dispatched">Dispatched</option>
                        <option value="not_dispatched">Not Dispatched</option>
                        <option value="pending">Pending</option>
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
                    Dispatch Register ({data.length})
                </h2>
            </div>

            <DataTable
                columns={columns}
                data={data}
                loading={loading}
                rowKey={(row) => `${row.order_id}_${row.invoice_id || 'no-inv'}`}
                emptyMessage={error ? "Unable to load data" : "No orders found"}
                emptyIcon={<Truck size={48} />}
                stickyHeader={true}
                maxHeight="600px"
            />
        </ReportPageLayout>
    )
}
