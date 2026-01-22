'use client'

/**
 * Reports → Receivables → Customer Ledger Page
 * Route: /reports/receivables/customer-ledger
 * 
 * QUERIES: v_customer_ledger view ONLY
 * Confirmed columns: customer_id, customer_name, txn_date, txn_type, ref_no, 
 *                    debit_amount, credit_amount, running_balance
 */

import { useEffect, useState, useCallback, useRef, useMemo } from 'react'
import { useRouter } from 'next/navigation'
import { useAuth, isSupabaseConfigured } from '@/lib/auth'
import { supabase } from '@/lib/supabase'
import { ReportPageLayout, ReportLoadingState, ReportAccessDenied } from '@/app/components/reports/ReportPageLayout'
import { KPICard, KPIGrid } from '@/app/components/reports/KPICard'
import { DataTable, Column } from '@/app/components/reports/DataTable'
import {
    BookOpen,
    DollarSign,
    AlertTriangle,
    RefreshCw,
    Download,
    ArrowUpCircle,
    ArrowDownCircle,
    User
} from 'lucide-react'

// View row type - EXACT match to v_customer_ledger
interface LedgerRow {
    customer_id: string
    customer_name: string
    txn_date: string
    txn_type: string
    ref_no: string
    debit_amount: number
    credit_amount: number
    running_balance: number
}

// Customer option for dropdown
interface CustomerOption {
    customer_id: string
    customer_name: string
}

export default function CustomerLedgerPage() {
    const { user, profile, loading: authLoading } = useAuth()
    const router = useRouter()

    // State
    const [data, setData] = useState<LedgerRow[]>([])
    const [customers, setCustomers] = useState<CustomerOption[]>([])
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState<string | null>(null)
    const [isPermissionError, setIsPermissionError] = useState(false)

    // Filters
    const [selectedCustomerId, setSelectedCustomerId] = useState<string>('')
    const [customerSearch, setCustomerSearch] = useState('')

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

    // KPI Cards - computed from returned rows ONLY
    const kpis = useMemo(() => {
        const totalDebits = data.reduce((sum, r) => sum + (r.debit_amount || 0), 0)
        const totalCredits = data.reduce((sum, r) => sum + (r.credit_amount || 0), 0)
        const currentBalance = data.length > 0 ? data[data.length - 1].running_balance : 0

        return {
            total_transactions: data.length,
            total_debits: totalDebits,
            total_credits: totalCredits,
            current_balance: currentBalance
        }
    }, [data])

    // Fetch customers list
    const fetchCustomers = useCallback(async () => {
        if (!supabase) return

        try {
            // Get unique customers from ledger view
            const { data: rows, error: fetchError } = await supabase
                .from('v_customer_ledger')
                .select('customer_id, customer_name')
                .limit(1000)

            if (fetchError) throw fetchError

            // Get unique customers
            const uniqueMap = new Map<string, CustomerOption>()
            rows?.forEach(r => {
                if (!uniqueMap.has(r.customer_id)) {
                    uniqueMap.set(r.customer_id, {
                        customer_id: r.customer_id,
                        customer_name: r.customer_name
                    })
                }
            })
            setCustomers(Array.from(uniqueMap.values()).sort((a, b) => a.customer_name.localeCompare(b.customer_name)))
        } catch (err) {
            console.error('[Customer Ledger] Error fetching customers:', err)
        }
    }, [])

    // Fetch ledger data from v_customer_ledger view ONLY
    const fetchData = useCallback(async () => {
        if (!supabase || !mountedRef.current || fetchingRef.current) return
        if (!selectedCustomerId) {
            setData([])
            setLoading(false)
            return
        }

        fetchingRef.current = true
        setLoading(true)
        setError(null)
        setIsPermissionError(false)

        try {
            // DEBUG: Log current user
            const { data: userData } = await supabase.auth.getUser()
            console.log('[Customer Ledger] User ID:', userData?.user?.id)
            console.log('[Customer Ledger] Querying view: v_customer_ledger for customer:', selectedCustomerId)

            // Query view ONLY - NO joins, NO embeds
            // Order by txn_date ascending for statement style (chronological)
            const { data: rows, error: fetchError } = await supabase
                .from('v_customer_ledger')
                .select('*')
                .eq('customer_id', selectedCustomerId)
                .order('txn_date', { ascending: true })
                .limit(1000)

            // DEBUG: Log results
            console.log('[Customer Ledger] Error:', fetchError?.message, fetchError?.details, fetchError?.code)
            console.log('[Customer Ledger] Rows:', rows?.length)
            if (rows && rows.length > 0) {
                console.log('[Customer Ledger] Sample row keys:', Object.keys(rows[0]))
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
            console.error('[Customer Ledger] Error:', err)
            if (mountedRef.current) {
                setError(err.message || 'Failed to fetch data')
            }
        } finally {
            if (mountedRef.current) {
                setLoading(false)
            }
            fetchingRef.current = false
        }
    }, [selectedCustomerId])

    // Export to CSV
    const exportCSV = () => {
        if (data.length === 0) return

        const customerName = data[0]?.customer_name || 'customer'
        const headers = ['Date', 'Type', 'Reference', 'Debit', 'Credit', 'Balance']
        const rows = data.map(r => [
            r.txn_date,
            r.txn_type,
            r.ref_no,
            r.debit_amount || 0,
            r.credit_amount || 0,
            r.running_balance
        ])

        const csv = [headers.join(','), ...rows.map(r => r.join(','))].join('\n')
        const blob = new Blob([csv], { type: 'text/csv' })
        const url = URL.createObjectURL(blob)
        const a = document.createElement('a')
        a.href = url
        a.download = `ledger-${customerName.replace(/\s+/g, '_')}-${new Date().toISOString().split('T')[0]}.csv`
        a.click()
    }

    // Initial load - fetch customers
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
            fetchCustomers()
        }

        return () => { mountedRef.current = false }
    }, [user, profile, authLoading, canAccessReports, router, fetchCustomers])

    // Fetch data when customer selected
    useEffect(() => {
        if (selectedCustomerId) {
            fetchData()
        }
    }, [selectedCustomerId, fetchData])

    // Filtered customers for dropdown
    const filteredCustomers = useMemo(() => {
        if (!customerSearch.trim()) return customers
        const q = customerSearch.toLowerCase()
        return customers.filter(c => c.customer_name.toLowerCase().includes(q))
    }, [customers, customerSearch])

    // Table columns - render view fields directly
    const columns: Column<LedgerRow>[] = useMemo(() => [
        {
            key: 'txn_date',
            header: 'Date',
            render: (row) => (
                <span className="text-gray-600 dark:text-gray-400">
                    {formatDate(row.txn_date)}
                </span>
            )
        },
        {
            key: 'txn_type',
            header: 'Type',
            render: (row) => {
                const isDebit = row.txn_type === 'invoice'
                return (
                    <div className="flex items-center gap-2">
                        {isDebit ? (
                            <ArrowUpCircle size={16} className="text-red-500" />
                        ) : (
                            <ArrowDownCircle size={16} className="text-green-500" />
                        )}
                        <span className={`capitalize ${isDebit ? 'text-red-600 dark:text-red-400' : 'text-green-600 dark:text-green-400'}`}>
                            {row.txn_type}
                        </span>
                    </div>
                )
            }
        },
        {
            key: 'ref_no',
            header: 'Reference',
            render: (row) => (
                <span className="text-gray-700 dark:text-gray-300 font-mono text-sm">
                    {row.ref_no || '-'}
                </span>
            )
        },
        {
            key: 'debit_amount',
            header: 'Debit',
            align: 'right',
            render: (row) => (
                <span className={row.debit_amount > 0 ? 'text-red-600 dark:text-red-400 font-medium' : 'text-gray-400'}>
                    {row.debit_amount > 0 ? formatCurrency(row.debit_amount) : '-'}
                </span>
            )
        },
        {
            key: 'credit_amount',
            header: 'Credit',
            align: 'right',
            render: (row) => (
                <span className={row.credit_amount > 0 ? 'text-green-600 dark:text-green-400 font-medium' : 'text-gray-400'}>
                    {row.credit_amount > 0 ? formatCurrency(row.credit_amount) : '-'}
                </span>
            )
        },
        {
            key: 'running_balance',
            header: 'Balance',
            align: 'right',
            render: (row) => (
                <span className={`font-bold ${row.running_balance > 0 ? 'text-red-600 dark:text-red-400' : 'text-green-600 dark:text-green-400'}`}>
                    {formatCurrency(row.running_balance)}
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
            title="Customer Ledger"
            subtitle="Transaction history from v_customer_ledger view"
            icon={<BookOpen className="text-primary-600" size={24} />}
            breadcrumb={[
                { label: 'Receivables', href: '/reports/receivables/outstanding' },
                { label: 'Customer Ledger' }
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
                                Run: <code className="bg-red-100 px-1 rounded">GRANT SELECT ON v_customer_ledger TO authenticated;</code>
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

            {/* Customer Selector */}
            <div className="mb-6 p-4 bg-white dark:bg-slate-800 rounded-xl border border-gray-200 dark:border-slate-700">
                <div className="flex flex-wrap items-center gap-4">
                    <div className="flex items-center gap-2">
                        <User size={20} className="text-gray-500" />
                        <label className="text-sm font-medium text-gray-700 dark:text-gray-300">Select Customer:</label>
                    </div>
                    <div className="flex-1 min-w-[250px] max-w-md">
                        <input
                            type="text"
                            value={customerSearch}
                            onChange={(e) => setCustomerSearch(e.target.value)}
                            placeholder="Search customers..."
                            className="w-full px-3 py-2 border border-gray-300 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-700 text-gray-900 dark:text-white text-sm mb-2"
                        />
                        <select
                            value={selectedCustomerId}
                            onChange={(e) => setSelectedCustomerId(e.target.value)}
                            className="w-full px-3 py-2 border border-gray-300 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-700 text-gray-900 dark:text-white text-sm"
                        >
                            <option value="">{customers.length === 0 ? 'Loading customers...' : 'Select a customer'}</option>
                            {filteredCustomers.map(c => (
                                <option key={c.customer_id} value={c.customer_id}>
                                    {c.customer_name}
                                </option>
                            ))}
                        </select>
                    </div>
                    <button
                        onClick={fetchData}
                        disabled={loading || !selectedCustomerId}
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

            {/* Show message if no customer selected */}
            {!selectedCustomerId && (
                <div className="mb-6 p-8 bg-gray-50 dark:bg-slate-800/50 rounded-xl border border-gray-200 dark:border-slate-700 text-center">
                    <User size={48} className="mx-auto text-gray-400 mb-4" />
                    <p className="text-gray-600 dark:text-gray-400">
                        Select a customer to view their ledger
                    </p>
                </div>
            )}

            {/* KPI Cards - only show when customer selected */}
            {selectedCustomerId && (
                <>
                    <KPIGrid>
                        <KPICard
                            label="Transactions"
                            value={kpis.total_transactions}
                            icon={<BookOpen size={24} />}
                            iconBgColor="bg-primary-100 dark:bg-primary-900/30"
                            iconColor="text-primary-600"
                            loading={loading}
                        />
                        <KPICard
                            label="Total Debits"
                            value={formatCurrency(kpis.total_debits)}
                            icon={<ArrowUpCircle size={24} />}
                            iconBgColor="bg-red-100 dark:bg-red-900/30"
                            iconColor="text-red-600"
                            subtitle="Invoices"
                            loading={loading}
                        />
                        <KPICard
                            label="Total Credits"
                            value={formatCurrency(kpis.total_credits)}
                            icon={<ArrowDownCircle size={24} />}
                            iconBgColor="bg-green-100 dark:bg-green-900/30"
                            iconColor="text-green-600"
                            subtitle="Payments"
                            loading={loading}
                        />
                        <KPICard
                            label="Current Balance"
                            value={formatCurrency(kpis.current_balance)}
                            icon={<DollarSign size={24} />}
                            iconBgColor={kpis.current_balance > 0 ? "bg-orange-100 dark:bg-orange-900/30" : "bg-green-100 dark:bg-green-900/30"}
                            iconColor={kpis.current_balance > 0 ? "text-orange-600" : "text-green-600"}
                            subtitle={kpis.current_balance > 0 ? 'Outstanding' : 'No dues'}
                            loading={loading}
                        />
                    </KPIGrid>

                    {/* Table */}
                    <div className="mb-4">
                        <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
                            Ledger Entries ({data.length})
                        </h2>
                    </div>

                    <DataTable
                        columns={columns}
                        data={data}
                        loading={loading}
                        rowKey={(row) => `${row.customer_id}-${row.txn_date}-${row.ref_no}`}
                        emptyMessage={error ? "Unable to load data" : "No transactions found"}
                        emptyIcon={<BookOpen size={48} />}
                        stickyHeader={true}
                        maxHeight="600px"
                    />
                </>
            )}
        </ReportPageLayout>
    )
}
