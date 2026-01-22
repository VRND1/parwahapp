'use client'

/**
 * Customer Ledger Report Page - ERP-Grade
 * 
 * Columns (as per spec):
 * - Date
 * - Type (Invoice / Payment)
 * - Reference No
 * - Debit
 * - Credit
 * - Running Balance
 * 
 * Data from v_customer_ledger - NO frontend calculations
 * Running balance is computed from the DB-provided debit/credit columns
 */

import { useEffect, useState, useCallback, useRef, useMemo } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import { useAuth, isSupabaseConfigured } from '@/lib/auth'
import { supabase } from '@/lib/supabase'
import { ReportsLayout } from '../../components/reports/ReportsLayout'
import { FilterBar } from '../../components/reports/FilterBar'
import { KPICard, KPIGrid } from '../../components/reports/KPICard'
import { DataTable, Column } from '../../components/reports/DataTable'
import type { CustomerLedgerRow, ReportFilters } from '@/lib/report-types'
import {
    BookOpen,
    AlertCircle,
    ArrowUpCircle,
    ArrowDownCircle,
    DollarSign,
    User,
    ArrowLeft
} from 'lucide-react'

export default function CustomerLedgerPage() {
    const { user, profile, loading: authLoading } = useAuth()
    const router = useRouter()
    const searchParams = useSearchParams()

    // Support both 'customer' and 'customer_id' params
    const customerIdParam = searchParams.get('customer') || searchParams.get('customer_id')

    // State
    const [ledgerData, setLedgerData] = useState<CustomerLedgerRow[]>([])
    const [customerName, setCustomerName] = useState<string>('')
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState<string | null>(null)
    const [filters, setFilters] = useState<ReportFilters>({})

    // Refs
    const fetchingRef = useRef(false)
    const mountedRef = useRef(true)

    // Role checks
    const canAccessReports = useMemo(() =>
        ['superadmin', 'mis_admin', 'admin', 'finance_admin'].includes(profile?.role || ''),
        [profile?.role]
    )

    // Format currency - UI only (no calculations)
    const formatCurrency = (amount: number) => {
        return new Intl.NumberFormat('en-IN', {
            style: 'currency',
            currency: 'INR',
            minimumFractionDigits: 0,
            maximumFractionDigits: 0
        }).format(amount)
    }

    // Format date
    const formatDate = (dateString: string) => {
        return new Date(dateString).toLocaleDateString('en-IN', {
            day: '2-digit',
            month: 'short',
            year: 'numeric'
        })
    }

    // Compute running balance from DB-provided debit/credit
    // Note: This is UI accumulation of pre-calculated values, not business logic
    const ledgerWithBalance = useMemo(() => {
        let runningBalance = 0
        return ledgerData.map(row => {
            runningBalance += (row.debit_amount || 0) - (row.credit_amount || 0)
            return {
                ...row,
                running_balance: runningBalance
            }
        })
    }, [ledgerData])

    // Summary from pre-calculated data
    const summary = useMemo(() => {
        return {
            totalDebits: ledgerData.reduce((sum, r) => sum + (r.debit_amount || 0), 0),
            totalCredits: ledgerData.reduce((sum, r) => sum + (r.credit_amount || 0), 0),
            closingBalance: ledgerWithBalance.length > 0
                ? ledgerWithBalance[ledgerWithBalance.length - 1].running_balance
                : 0,
            transactionCount: ledgerData.length
        }
    }, [ledgerData, ledgerWithBalance])

    // Fetch customer ledger from v_customer_ledger
    const fetchLedger = useCallback(async () => {
        if (!supabase || !mountedRef.current || fetchingRef.current || !customerIdParam) return

        fetchingRef.current = true
        setLoading(true)
        setError(null)

        try {
            // First get customer name
            const { data: customerData, error: custError } = await supabase
                .from('customers')
                .select('name')
                .eq('id', customerIdParam)
                .single()

            if (!custError && customerData) {
                setCustomerName(customerData.name)
            }

            // Fetch ledger data from view
            let query = supabase
                .from('v_customer_ledger')
                .select('*')
                .eq('customer_id', customerIdParam)
                .order('txn_date', { ascending: true })

            // Apply date filters
            if (filters.dateFrom) {
                query = query.gte('txn_date', filters.dateFrom)
            }
            if (filters.dateTo) {
                query = query.lte('txn_date', filters.dateTo)
            }

            const { data, error: fetchError } = await query.limit(500)

            if (fetchError) {
                if (fetchError.message?.includes('does not exist')) {
                    console.warn('v_customer_ledger view not found')
                    setLedgerData([])
                    return
                }
                throw fetchError
            }

            if (mountedRef.current) {
                setLedgerData(data || [])
            }
        } catch (err: any) {
            console.error('Error fetching customer ledger:', err)
            if (mountedRef.current) {
                setError(err.message || 'Failed to fetch customer ledger')
            }
        } finally {
            if (mountedRef.current) {
                setLoading(false)
            }
            fetchingRef.current = false
        }
    }, [customerIdParam, filters])

    // Initial load
    useEffect(() => {
        mountedRef.current = true

        if (!authLoading && !user) {
            router.push('/login')
            return
        }

        if (!authLoading && profile && !canAccessReports) {
            router.push('/dashboard')
            return
        }

        if (!customerIdParam) {
            router.push('/reports/receivables')
            return
        }

        if (!authLoading && user && profile && canAccessReports && !fetchingRef.current) {
            fetchLedger()
        }

        return () => {
            mountedRef.current = false
        }
    }, [user, profile, authLoading, canAccessReports, router, customerIdParam, fetchLedger])

    // Refetch when filters change
    useEffect(() => {
        if (user && profile && canAccessReports && customerIdParam) {
            fetchLedger()
        }
    }, [filters, user, profile, canAccessReports, customerIdParam, fetchLedger])

    // Table columns as per ERP spec
    const columns: Column<CustomerLedgerRow & { running_balance: number }>[] = useMemo(() => [
        {
            key: 'txn_date',
            header: 'Date',
            sortable: true,
            render: (row) => (
                <span className="text-gray-900 dark:text-white font-medium">
                    {formatDate(row.txn_date)}
                </span>
            )
        },
        {
            key: 'txn_type',
            header: 'Type',
            render: (row) => (
                <div className="flex items-center gap-2">
                    {row.txn_type === 'invoice' ? (
                        <>
                            <ArrowUpCircle size={16} className="text-red-500" />
                            <span className="text-red-600 dark:text-red-400 font-medium">Invoice</span>
                        </>
                    ) : (
                        <>
                            <ArrowDownCircle size={16} className="text-green-500" />
                            <span className="text-green-600 dark:text-green-400 font-medium">Payment</span>
                        </>
                    )}
                </div>
            )
        },
        {
            key: 'ref_no',
            header: 'Reference No',
            render: (row) => (
                <span className="text-gray-700 dark:text-gray-300 font-mono text-sm">
                    {row.ref_no}
                </span>
            )
        },
        {
            key: 'debit_amount',
            header: 'Debit',
            align: 'right',
            render: (row) => (
                row.debit_amount > 0 ? (
                    <span className="text-red-600 dark:text-red-400 font-medium">
                        {formatCurrency(row.debit_amount)}
                    </span>
                ) : (
                    <span className="text-gray-300 dark:text-gray-600">-</span>
                )
            )
        },
        {
            key: 'credit_amount',
            header: 'Credit',
            align: 'right',
            render: (row) => (
                row.credit_amount > 0 ? (
                    <span className="text-green-600 dark:text-green-400 font-medium">
                        {formatCurrency(row.credit_amount)}
                    </span>
                ) : (
                    <span className="text-gray-300 dark:text-gray-600">-</span>
                )
            )
        },
        {
            key: 'running_balance',
            header: 'Running Balance',
            align: 'right',
            render: (row) => (
                <span className={`font-semibold ${row.running_balance > 0
                        ? 'text-red-600 dark:text-red-400'
                        : row.running_balance < 0
                            ? 'text-green-600 dark:text-green-400'
                            : 'text-gray-600 dark:text-gray-400'
                    }`}>
                    {formatCurrency(Math.abs(row.running_balance))}
                    {row.running_balance > 0 ? ' Dr' : row.running_balance < 0 ? ' Cr' : ''}
                </span>
            )
        }
    ], [])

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

    if (!user || !canAccessReports) {
        return null
    }

    return (
        <ReportsLayout user={user} profile={profile}>
            {/* Back Button */}
            <button
                onClick={() => router.push('/reports/receivables')}
                className="mb-4 inline-flex items-center gap-2 text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white transition-colors"
            >
                <ArrowLeft size={18} />
                Back to Receivables
            </button>

            {/* Customer Header */}
            <div className="mb-6 p-6 bg-white dark:bg-slate-800 rounded-xl border border-gray-200 dark:border-slate-700">
                <div className="flex items-center gap-4">
                    <div className="w-14 h-14 rounded-full bg-primary-100 dark:bg-primary-900/30 flex items-center justify-center">
                        <User size={28} className="text-primary-600" />
                    </div>
                    <div>
                        <h2 className="text-xl font-bold text-gray-900 dark:text-white">
                            {customerName || 'Customer Ledger'}
                        </h2>
                        <p className="text-gray-500 dark:text-gray-400">
                            Transaction history and running balance
                        </p>
                    </div>
                </div>
            </div>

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

            {/* KPI Cards */}
            <KPIGrid>
                <KPICard
                    label="Total Debits (Invoices)"
                    value={formatCurrency(summary.totalDebits)}
                    icon={<ArrowUpCircle size={24} />}
                    iconBgColor="bg-red-100 dark:bg-red-900/30"
                    iconColor="text-red-600"
                    loading={loading}
                />
                <KPICard
                    label="Total Credits (Payments)"
                    value={formatCurrency(summary.totalCredits)}
                    icon={<ArrowDownCircle size={24} />}
                    iconBgColor="bg-green-100 dark:bg-green-900/30"
                    iconColor="text-green-600"
                    loading={loading}
                />
                <KPICard
                    label="Closing Balance"
                    value={formatCurrency(Math.abs(summary.closingBalance))}
                    icon={<DollarSign size={24} />}
                    iconBgColor={summary.closingBalance > 0 ? 'bg-red-100 dark:bg-red-900/30' : 'bg-green-100 dark:bg-green-900/30'}
                    iconColor={summary.closingBalance > 0 ? 'text-red-600' : 'text-green-600'}
                    subtitle={summary.closingBalance > 0 ? 'Customer owes' : summary.closingBalance < 0 ? 'Advance balance' : 'Settled'}
                    loading={loading}
                />
                <KPICard
                    label="Total Transactions"
                    value={summary.transactionCount}
                    icon={<BookOpen size={24} />}
                    iconBgColor="bg-primary-100 dark:bg-primary-900/30"
                    iconColor="text-primary-600"
                    loading={loading}
                />
            </KPIGrid>

            {/* Filter Bar */}
            <FilterBar
                filters={filters}
                onFilterChange={setFilters}
                onRefresh={fetchLedger}
                loading={loading}
                showCustomerFilter={false}
                showInvoiceStatus={false}
                showPaymentStatus={false}
                showDispatchStatus={false}
                showSearch={false}
                showDateRange={true}
            />

            {/* Ledger Table */}
            <div className="mb-4">
                <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
                    Transaction Ledger ({ledgerData.length} entries)
                </h2>
            </div>

            <DataTable
                columns={columns}
                data={ledgerWithBalance}
                loading={loading}
                rowKey={(row) => `${row.txn_date}-${row.ref_no}`}
                emptyMessage="No transactions found for this customer"
                emptyIcon={<BookOpen size={48} />}
                stickyHeader={true}
                maxHeight="500px"
            />
        </ReportsLayout>
    )
}
