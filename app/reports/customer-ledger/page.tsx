'use client'

/**
 * Customer Ledger Report Page - ERP-Grade (Tally-Inspired)
 * 
 * Features:
 * - Header Filters Bar (sticky)
 * - Summary Cards (Opening, Debit, Credit, Closing)
 * - Ledger Table with Running Balance
 * - Footer Totals Row
 * - Voucher Drill-down Drawer
 * - Statement View Toggle
 * - Export (PDF/Excel)
 */

import { useEffect, useState, useCallback, useRef, useMemo, Suspense } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import { useAuth, isSupabaseConfigured } from '@/lib/auth'
import { supabase } from '@/lib/supabase'
import { ReportsLayout } from '../../components/reports/ReportsLayout'
import type { CustomerLedgerRow, ReportFilters } from '@/lib/report-types'
import {
    BookOpen,
    AlertCircle,
    ArrowUpCircle,
    ArrowDownCircle,
    DollarSign,
    User,
    ArrowLeft,
    RefreshCw,
    Download,
    Printer,
    Search,
    Calendar,
    ChevronDown,
    FileText,
    Receipt,
    X,
    Copy,
    ExternalLink,
    ChevronRight,
    Filter,
    LayoutList,
    FileSpreadsheet,
    Eye
} from 'lucide-react'

// ============================================================================
// TYPES
// ============================================================================
type VoucherType = 'invoice' | 'payment' | 'credit_note' | 'debit_note' | 'journal' | 'all'
type ViewMode = 'ledger' | 'statement'
type DensityMode = 'comfortable' | 'compact'
type DatePreset = 'today' | 'this_month' | 'this_fy' | 'custom'

interface LedgerRowWithBalance extends CustomerLedgerRow {
    running_balance: number
    balance_type: 'Dr' | 'Cr' | ''
}

interface Customer {
    id: string
    name: string
}

// ============================================================================
// UTILITY FUNCTIONS
// ============================================================================
const formatCurrencyINR = (amount: number): string => {
    return new Intl.NumberFormat('en-IN', {
        style: 'currency',
        currency: 'INR',
        minimumFractionDigits: 2,
        maximumFractionDigits: 2
    }).format(Math.abs(amount)).replace('₹', '₹')
}

const formatDate = (dateString: string): string => {
    return new Date(dateString).toLocaleDateString('en-IN', {
        day: '2-digit',
        month: 'short',
        year: 'numeric'
    })
}

const formatDateShort = (dateString: string): string => {
    if (!dateString) return '—'
    const d = new Date(dateString)
    const day = String(d.getDate()).padStart(2, '0')
    const month = d.toLocaleDateString('en-IN', { month: 'short' })
    const year = d.getFullYear()
    return `${day}-${month}-${year}`
}

const getFinancialYearDates = () => {
    const now = new Date()
    const year = now.getMonth() >= 3 ? now.getFullYear() : now.getFullYear() - 1
    return {
        start: `${year}-04-01`,
        end: `${year + 1}-03-31`,
        label: `01-Apr-${year} to 31-Mar-${year + 1}`
    }
}

const getVoucherTypeBadge = (type: string) => {
    const badges: Record<string, { bg: string, text: string, label: string }> = {
        'invoice': { bg: 'bg-red-100 dark:bg-red-900/30', text: 'text-red-700 dark:text-red-400', label: 'Sales Invoice' },
        'payment': { bg: 'bg-green-100 dark:bg-green-900/30', text: 'text-green-700 dark:text-green-400', label: 'Receipt' },
        'credit_note': { bg: 'bg-blue-100 dark:bg-blue-900/30', text: 'text-blue-700 dark:text-blue-400', label: 'Credit Note' },
        'debit_note': { bg: 'bg-orange-100 dark:bg-orange-900/30', text: 'text-orange-700 dark:text-orange-400', label: 'Debit Note' },
        'journal': { bg: 'bg-purple-100 dark:bg-purple-900/30', text: 'text-purple-700 dark:text-purple-400', label: 'Journal' }
    }
    return badges[type] || { bg: 'bg-gray-100 dark:bg-gray-800', text: 'text-gray-700 dark:text-gray-400', label: type }
}

// ============================================================================
// SUB-COMPONENTS
// ============================================================================

// Filters Bar Component
function FiltersBar({
    customers,
    selectedCustomerId,
    onCustomerChange,
    datePreset,
    onDatePresetChange,
    customDateFrom,
    customDateTo,
    onCustomDateChange,
    voucherTypeFilter,
    onVoucherTypeChange,
    searchQuery,
    onSearchChange,
    onRefresh,
    onExport,
    onPrint,
    loading,
    periodLabel
}: {
    customers: Customer[]
    selectedCustomerId: string
    onCustomerChange: (id: string) => void
    datePreset: DatePreset
    onDatePresetChange: (preset: DatePreset) => void
    customDateFrom: string
    customDateTo: string
    onCustomDateChange: (from: string, to: string) => void
    voucherTypeFilter: VoucherType
    onVoucherTypeChange: (type: VoucherType) => void
    searchQuery: string
    onSearchChange: (query: string) => void
    onRefresh: () => void
    onExport: (format: 'pdf' | 'excel') => void
    onPrint: () => void
    loading: boolean
    periodLabel: string
}) {
    const [showExportMenu, setShowExportMenu] = useState(false)
    const [customerSearch, setCustomerSearch] = useState('')
    const [showCustomerDropdown, setShowCustomerDropdown] = useState(false)

    const filteredCustomers = useMemo(() => {
        if (!customerSearch) return customers.slice(0, 50)
        return customers.filter(c =>
            c.name.toLowerCase().includes(customerSearch.toLowerCase())
        ).slice(0, 50)
    }, [customers, customerSearch])

    const selectedCustomer = customers.find(c => c.id === selectedCustomerId)

    return (
        <div className="sticky top-0 z-20 bg-white dark:bg-slate-900 border-b border-gray-200 dark:border-slate-700 shadow-sm">
            <div className="px-6 py-4">
                {/* Row 1: Main filters */}
                <div className="flex flex-wrap items-center gap-4 mb-4">
                    {/* Customer Selector */}
                    <div className="relative min-w-[250px]">
                        <label className="block text-[10px] font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-1">Customer</label>
                        <button
                            onClick={() => setShowCustomerDropdown(!showCustomerDropdown)}
                            className="w-full h-10 px-3 bg-white dark:bg-slate-800 border border-gray-200 dark:border-slate-600 rounded-lg text-left flex items-center justify-between text-sm text-gray-900 dark:text-white hover:border-primary-400 transition-colors"
                        >
                            <span className="truncate">{selectedCustomer?.name || 'Select Customer...'}</span>
                            <ChevronDown size={16} className="text-gray-400 shrink-0" />
                        </button>

                        {showCustomerDropdown && (
                            <div className="absolute top-full left-0 right-0 mt-1 bg-white dark:bg-slate-800 border border-gray-200 dark:border-slate-600 rounded-lg shadow-xl z-30 max-h-64 overflow-hidden">
                                <div className="p-2 border-b border-gray-100 dark:border-slate-700">
                                    <div className="relative">
                                        <Search size={14} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-gray-400" />
                                        <input
                                            type="text"
                                            placeholder="Search customer..."
                                            value={customerSearch}
                                            onChange={(e) => setCustomerSearch(e.target.value)}
                                            className="w-full h-8 pl-8 pr-3 text-sm bg-gray-50 dark:bg-slate-700 border-0 rounded-md focus:ring-2 focus:ring-primary-500 outline-none"
                                            autoFocus
                                        />
                                    </div>
                                </div>
                                <div className="overflow-y-auto max-h-48">
                                    {filteredCustomers.map(customer => (
                                        <button
                                            key={customer.id}
                                            onClick={() => {
                                                onCustomerChange(customer.id)
                                                setShowCustomerDropdown(false)
                                                setCustomerSearch('')
                                            }}
                                            className={`w-full px-3 py-2 text-left text-sm hover:bg-primary-50 dark:hover:bg-primary-900/20 transition-colors ${customer.id === selectedCustomerId ? 'bg-primary-50 dark:bg-primary-900/20 text-primary-700 dark:text-primary-400' : 'text-gray-700 dark:text-gray-300'
                                                }`}
                                        >
                                            {customer.name}
                                        </button>
                                    ))}
                                    {filteredCustomers.length === 0 && (
                                        <div className="px-3 py-4 text-center text-gray-500 text-sm">No customers found</div>
                                    )}
                                </div>
                            </div>
                        )}
                    </div>

                    {/* Date Range Presets */}
                    <div>
                        <label className="block text-[10px] font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-1">Period</label>
                        <div className="flex items-center bg-gray-100 dark:bg-slate-800 rounded-lg p-0.5">
                            {[
                                { value: 'today', label: 'Today' },
                                { value: 'this_month', label: 'This Month' },
                                { value: 'this_fy', label: 'This FY' },
                                { value: 'custom', label: 'Custom' }
                            ].map(preset => (
                                <button
                                    key={preset.value}
                                    onClick={() => onDatePresetChange(preset.value as DatePreset)}
                                    className={`px-3 py-1.5 text-xs font-medium rounded-md transition-all ${datePreset === preset.value
                                        ? 'bg-white dark:bg-slate-700 text-primary-700 dark:text-primary-400 shadow-sm'
                                        : 'text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white'
                                        }`}
                                >
                                    {preset.label}
                                </button>
                            ))}
                        </div>
                    </div>

                    {/* Custom Date Inputs */}
                    {datePreset === 'custom' && (
                        <div className="flex items-center gap-2">
                            <div>
                                <label className="block text-[10px] font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-1">From</label>
                                <input
                                    type="date"
                                    value={customDateFrom}
                                    onChange={(e) => onCustomDateChange(e.target.value, customDateTo)}
                                    className="h-10 px-3 bg-white dark:bg-slate-800 border border-gray-200 dark:border-slate-600 rounded-lg text-sm text-gray-900 dark:text-white"
                                />
                            </div>
                            <div>
                                <label className="block text-[10px] font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-1">To</label>
                                <input
                                    type="date"
                                    value={customDateTo}
                                    onChange={(e) => onCustomDateChange(customDateFrom, e.target.value)}
                                    className="h-10 px-3 bg-white dark:bg-slate-800 border border-gray-200 dark:border-slate-600 rounded-lg text-sm text-gray-900 dark:text-white"
                                />
                            </div>
                        </div>
                    )}

                    {/* Voucher Type Filter */}
                    <div>
                        <label className="block text-[10px] font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-1">Type</label>
                        <select
                            value={voucherTypeFilter}
                            onChange={(e) => onVoucherTypeChange(e.target.value as VoucherType)}
                            className="h-10 px-3 pr-8 bg-white dark:bg-slate-800 border border-gray-200 dark:border-slate-600 rounded-lg text-sm text-gray-900 dark:text-white cursor-pointer"
                        >
                            <option value="all">All Vouchers</option>
                            <option value="invoice">Sales Invoice</option>
                            <option value="payment">Receipt</option>
                            <option value="credit_note">Credit Note</option>
                            <option value="debit_note">Debit Note</option>
                            <option value="journal">Journal</option>
                        </select>
                    </div>

                    {/* Search */}
                    <div className="flex-1 min-w-[200px]">
                        <label className="block text-[10px] font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-1">Search</label>
                        <div className="relative">
                            <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                            <input
                                type="text"
                                placeholder="Voucher no, reference, narration..."
                                value={searchQuery}
                                onChange={(e) => onSearchChange(e.target.value)}
                                className="w-full h-10 pl-9 pr-3 bg-white dark:bg-slate-800 border border-gray-200 dark:border-slate-600 rounded-lg text-sm text-gray-900 dark:text-white placeholder:text-gray-400"
                            />
                        </div>
                    </div>

                    {/* Actions */}
                    <div className="flex items-end gap-2">
                        <button
                            onClick={onRefresh}
                            disabled={loading}
                            className="h-10 px-4 bg-primary-600 text-white rounded-lg text-sm font-medium hover:bg-primary-700 transition-colors flex items-center gap-2 disabled:opacity-50"
                        >
                            <RefreshCw size={16} className={loading ? 'animate-spin' : ''} />
                            Refresh
                        </button>

                        {/* Export Dropdown */}
                        <div className="relative">
                            <button
                                onClick={() => setShowExportMenu(!showExportMenu)}
                                className="h-10 px-4 bg-white dark:bg-slate-800 border border-gray-200 dark:border-slate-600 text-gray-700 dark:text-gray-300 rounded-lg text-sm font-medium hover:bg-gray-50 dark:hover:bg-slate-700 transition-colors flex items-center gap-2"
                            >
                                <Download size={16} />
                                Export
                                <ChevronDown size={14} />
                            </button>
                            {showExportMenu && (
                                <div className="absolute top-full right-0 mt-1 bg-white dark:bg-slate-800 border border-gray-200 dark:border-slate-600 rounded-lg shadow-xl z-30 w-44 py-1">
                                    <button
                                        onClick={() => { onExport('pdf'); setShowExportMenu(false) }}
                                        className="w-full px-3 py-2 text-left text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-slate-700 flex items-center gap-2"
                                    >
                                        <FileText size={16} /> PDF Statement
                                    </button>
                                    <button
                                        onClick={() => { onExport('excel'); setShowExportMenu(false) }}
                                        className="w-full px-3 py-2 text-left text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-slate-700 flex items-center gap-2"
                                    >
                                        <FileSpreadsheet size={16} /> Excel/CSV
                                    </button>
                                </div>
                            )}
                        </div>

                        <button
                            onClick={onPrint}
                            className="h-10 px-4 bg-white dark:bg-slate-800 border border-gray-200 dark:border-slate-600 text-gray-700 dark:text-gray-300 rounded-lg text-sm font-medium hover:bg-gray-50 dark:hover:bg-slate-700 transition-colors flex items-center gap-2"
                        >
                            <Printer size={16} />
                            Print
                        </button>
                    </div>
                </div>

                {/* Row 2: Period display */}
                <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2 text-sm text-gray-500 dark:text-gray-400">
                        <Calendar size={14} />
                        <span>Period:</span>
                        <span className="font-semibold text-gray-900 dark:text-white">{periodLabel}</span>
                    </div>
                </div>
            </div>
        </div>
    )
}

// Summary Cards Component
function SummaryCards({
    openingBalance,
    totalDebit,
    totalCredit,
    closingBalance,
    loading
}: {
    openingBalance: number
    totalDebit: number
    totalCredit: number
    closingBalance: number
    loading: boolean
}) {
    const cards = [
        {
            label: 'Opening Balance',
            value: openingBalance,
            icon: BookOpen,
            gradient: 'from-slate-500 to-slate-600'
        },
        {
            label: 'Total Debit',
            value: totalDebit,
            icon: ArrowUpCircle,
            gradient: 'from-red-500 to-red-600',
            isDebit: true
        },
        {
            label: 'Total Credit',
            value: totalCredit,
            icon: ArrowDownCircle,
            gradient: 'from-green-500 to-green-600',
            isCredit: true
        },
        {
            label: 'Closing Balance',
            value: closingBalance,
            icon: DollarSign,
            gradient: closingBalance > 0 ? 'from-red-500 to-red-600' : 'from-green-500 to-green-600',
            highlight: true
        }
    ]

    return (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
            {cards.map((card, idx) => {
                const Icon = card.icon
                const isPositive = card.value > 0
                // For Credit cards, positive value means Cr; for Debit cards, positive means Dr
                // For balance cards (opening/closing), positive is Dr (customer owes us)
                const balanceType = card.isCredit
                    ? (card.value > 0 ? 'Cr' : '')
                    : card.isDebit
                        ? (card.value > 0 ? 'Dr' : '')
                        : (card.value > 0 ? 'Dr' : card.value < 0 ? 'Cr' : '')

                return (
                    <div
                        key={idx}
                        className={`relative overflow-hidden bg-white dark:bg-slate-800 rounded-xl border border-gray-200 dark:border-slate-700 p-5 ${card.highlight ? 'ring-2 ring-primary-500/20' : ''
                            }`}
                    >
                        {loading ? (
                            <div className="animate-pulse space-y-3">
                                <div className="h-4 bg-gray-200 dark:bg-slate-700 rounded w-24"></div>
                                <div className="h-8 bg-gray-200 dark:bg-slate-700 rounded w-32"></div>
                            </div>
                        ) : (
                            <>
                                <div className="flex items-center justify-between mb-3">
                                    <span className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                                        {card.label}
                                    </span>
                                    <div className={`p-2 rounded-lg bg-gradient-to-br ${card.gradient} shadow-lg`}>
                                        <Icon size={18} className="text-white" />
                                    </div>
                                </div>
                                <div className="flex items-baseline gap-2">
                                    <span className={`text-2xl font-bold ${card.isDebit ? 'text-red-600 dark:text-red-400' :
                                        card.isCredit ? 'text-green-600 dark:text-green-400' :
                                            isPositive ? 'text-red-600 dark:text-red-400' : 'text-green-600 dark:text-green-400'
                                        }`}>
                                        {formatCurrencyINR(card.value)}
                                    </span>
                                    {balanceType && (
                                        <span className={`px-1.5 py-0.5 text-[10px] font-bold rounded ${balanceType === 'Dr'
                                            ? 'bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-400'
                                            : 'bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400'
                                            }`}>
                                            {balanceType}
                                        </span>
                                    )}
                                </div>
                            </>
                        )}
                    </div>
                )
            })}
        </div>
    )
}

// Ledger Table Component
function LedgerTable({
    data,
    loading,
    density,
    onRowClick,
    viewMode,
    openingBalance,
    periodStartDate
}: {
    data: LedgerRowWithBalance[]
    loading: boolean
    density: DensityMode
    onRowClick: (row: LedgerRowWithBalance) => void
    viewMode: ViewMode
    openingBalance: number
    periodStartDate: string
}) {
    const paddingY = density === 'compact' ? 'py-2' : 'py-3.5'

    // Opening balance display formatting
    const openingBalanceType = openingBalance > 0 ? 'Dr' : openingBalance < 0 ? 'Cr' : ''

    // Calculate totals
    const totals = useMemo(() => ({
        debit: data.reduce((sum, r) => sum + (r.debit_amount || 0), 0),
        credit: data.reduce((sum, r) => sum + (r.credit_amount || 0), 0),
        closing: data.length > 0 ? data[data.length - 1].running_balance : openingBalance
    }), [data, openingBalance])

    if (loading) {
        return (
            <div className="bg-white dark:bg-slate-800 rounded-xl border border-gray-200 dark:border-slate-700 overflow-hidden">
                <div className="p-8">
                    <div className="flex flex-col items-center justify-center">
                        <div className="w-10 h-10 border-4 border-primary-200 border-t-primary-600 rounded-full animate-spin mb-4"></div>
                        <p className="text-gray-500 dark:text-gray-400">Loading transactions...</p>
                    </div>
                </div>
            </div>
        )
    }

    if (data.length === 0) {
        return (
            <div className="bg-white dark:bg-slate-800 rounded-xl border border-gray-200 dark:border-slate-700 p-12 text-center">
                <div className="w-16 h-16 mx-auto mb-4 bg-gray-100 dark:bg-slate-700 rounded-2xl flex items-center justify-center">
                    <BookOpen size={32} className="text-gray-400" />
                </div>
                <h3 className="text-lg font-semibold text-gray-700 dark:text-gray-300 mb-1">No transactions found</h3>
                <p className="text-sm text-gray-500 dark:text-gray-400">Try adjusting your filters or date range</p>
            </div>
        )
    }

    return (
        <div className="bg-white dark:bg-slate-800 rounded-xl border border-gray-200 dark:border-slate-700 overflow-hidden shadow-sm">
            <div className="overflow-x-auto">
                <table className="w-full text-sm">
                    <thead className="bg-gradient-to-r from-slate-50 to-gray-50 dark:from-slate-700 dark:to-slate-700 sticky top-0 z-10">
                        <tr className="border-b border-gray-200 dark:border-slate-600">
                            <th className={`px-4 ${paddingY} text-left text-xs font-bold text-gray-600 dark:text-gray-300 uppercase tracking-wider`}>Date</th>
                            <th className={`px-4 ${paddingY} text-left text-xs font-bold text-gray-600 dark:text-gray-300 uppercase tracking-wider min-w-[250px]`}>Particulars</th>
                            <th className={`px-4 ${paddingY} text-center text-xs font-bold text-gray-600 dark:text-gray-300 uppercase tracking-wider`}>Vch Type</th>
                            <th className={`px-4 ${paddingY} text-left text-xs font-bold text-gray-600 dark:text-gray-300 uppercase tracking-wider`}>Vch No.</th>
                            <th className={`px-4 ${paddingY} text-left text-xs font-bold text-gray-600 dark:text-gray-300 uppercase tracking-wider`}>Ref No.</th>
                            <th className={`px-4 ${paddingY} text-right text-xs font-bold text-gray-600 dark:text-gray-300 uppercase tracking-wider`}>Debit (₹)</th>
                            <th className={`px-4 ${paddingY} text-right text-xs font-bold text-gray-600 dark:text-gray-300 uppercase tracking-wider`}>Credit (₹)</th>
                            <th className={`px-4 ${paddingY} text-right text-xs font-bold text-gray-600 dark:text-gray-300 uppercase tracking-wider min-w-[140px]`}>Balance</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100 dark:divide-slate-700">
                        {/* Opening Balance Row - Shows period start date and calculated balance */}
                        <tr className="bg-slate-50 dark:bg-slate-700/50">
                            <td className={`px-4 ${paddingY} font-medium text-gray-900 dark:text-white whitespace-nowrap`}>
                                {formatDateShort(periodStartDate)}
                            </td>
                            <td className={`px-4 ${paddingY}`}>
                                <span className="font-semibold text-gray-900 dark:text-white">Opening Balance</span>
                                <span className="ml-2 text-xs text-gray-500">(B/F)</span>
                            </td>
                            <td className={`px-4 ${paddingY} text-center`}>
                                <span className="text-gray-400">—</span>
                            </td>
                            <td className={`px-4 ${paddingY} font-mono text-gray-400`}>—</td>
                            <td className={`px-4 ${paddingY} font-mono text-gray-400`}>—</td>
                            <td className={`px-4 ${paddingY} text-right text-gray-400`}>—</td>
                            <td className={`px-4 ${paddingY} text-right text-gray-400`}>—</td>
                            <td className={`px-4 ${paddingY} text-right font-mono`}>
                                <span className={`font-bold ${openingBalance > 0 ? 'text-red-600 dark:text-red-400' : openingBalance < 0 ? 'text-green-600 dark:text-green-400' : 'text-gray-600 dark:text-gray-300'}`}>
                                    {formatCurrencyINR(openingBalance)}
                                    <span className={`ml-1.5 px-1.5 py-0.5 text-[10px] font-bold rounded ${openingBalance > 0
                                        ? 'bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-400'
                                        : openingBalance < 0
                                            ? 'bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400'
                                            : 'bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300'}`}>
                                        {openingBalanceType || '—'}
                                    </span>
                                </span>
                            </td>
                        </tr>
                        {data.map((row, idx) => {
                            const badge = getVoucherTypeBadge(row.txn_type)
                            // Proper accounting narration
                            const particulars = row.txn_type === 'invoice'
                                ? 'To Sales A/c'
                                : 'By Bank A/c'
                            return (
                                <tr
                                    key={`${row.txn_date}-${row.ref_no}-${idx}`}
                                    onClick={() => onRowClick(row)}
                                    className={`cursor-pointer transition-colors hover:bg-primary-50/50 dark:hover:bg-primary-900/10 ${(idx + 1) % 2 === 0 ? 'bg-white dark:bg-slate-800' : 'bg-gray-50/50 dark:bg-slate-800/50'
                                        }`}
                                >
                                    <td className={`px-4 ${paddingY} font-medium text-gray-900 dark:text-white whitespace-nowrap`}>
                                        {formatDateShort(row.txn_date)}
                                    </td>
                                    <td className={`px-4 ${paddingY}`}>
                                        <div className="flex flex-col">
                                            <span className="font-medium text-gray-900 dark:text-white">
                                                {particulars}
                                            </span>
                                            <span className="text-xs text-gray-500 dark:text-gray-400 truncate max-w-[200px]">
                                                {row.ref_no || '—'}
                                            </span>
                                        </div>
                                    </td>
                                    <td className={`px-4 ${paddingY} text-center`}>
                                        <span className={`inline-flex px-2 py-1 text-[10px] font-bold uppercase rounded-full ${badge.bg} ${badge.text}`}>
                                            {badge.label}
                                        </span>
                                    </td>
                                    <td className={`px-4 ${paddingY} font-mono text-gray-700 dark:text-gray-300`}>
                                        {row.ref_no || '—'}
                                    </td>
                                    <td className={`px-4 ${paddingY} font-mono text-gray-500 dark:text-gray-400`}>
                                        —
                                    </td>
                                    <td className={`px-4 ${paddingY} text-right font-medium font-mono`}>
                                        {row.debit_amount > 0 ? (
                                            <span className="text-red-600 dark:text-red-400">{formatCurrencyINR(row.debit_amount)}</span>
                                        ) : (
                                            <span className="text-gray-300 dark:text-gray-600">—</span>
                                        )}
                                    </td>
                                    <td className={`px-4 ${paddingY} text-right font-medium font-mono`}>
                                        {row.credit_amount > 0 ? (
                                            <span className="text-green-600 dark:text-green-400">{formatCurrencyINR(row.credit_amount)}</span>
                                        ) : (
                                            <span className="text-gray-300 dark:text-gray-600">—</span>
                                        )}
                                    </td>
                                    <td className={`px-4 ${paddingY} text-right font-mono`}>
                                        <span className={`font-bold ${row.balance_type === 'Dr' ? 'text-red-600 dark:text-red-400' : 'text-green-600 dark:text-green-400'}`}>
                                            {formatCurrencyINR(row.running_balance)}
                                            <span className={`ml-1.5 px-1.5 py-0.5 text-[10px] font-bold rounded ${row.balance_type === 'Dr'
                                                ? 'bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-400'
                                                : 'bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400'}`}>
                                                {row.balance_type}
                                            </span>
                                        </span>
                                    </td>
                                </tr>
                            )
                        })}
                    </tbody>
                </table>
            </div>

            {/* Footer Totals Row */}
            <div className="border-t-2 border-gray-300 dark:border-slate-600 bg-gradient-to-r from-slate-100 to-gray-100 dark:from-slate-700 dark:to-slate-700 px-4 py-4">
                <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4">
                        <span className="text-sm font-medium text-gray-600 dark:text-gray-300">
                            Records: <span className="font-bold text-gray-900 dark:text-white">{data.length}</span>
                        </span>
                    </div>
                    <div className="flex items-center gap-8">
                        <div className="text-right">
                            <span className="text-xs text-gray-500 dark:text-gray-400 uppercase block mb-1">Total Debit</span>
                            <p className="text-lg font-bold font-mono text-red-600 dark:text-red-400">
                                {formatCurrencyINR(totals.debit)}
                                <span className="ml-1.5 px-1.5 py-0.5 text-[10px] font-bold rounded bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-400">Dr</span>
                            </p>
                        </div>
                        <div className="text-right">
                            <span className="text-xs text-gray-500 dark:text-gray-400 uppercase block mb-1">Total Credit</span>
                            <p className="text-lg font-bold font-mono text-green-600 dark:text-green-400">
                                {formatCurrencyINR(totals.credit)}
                                <span className="ml-1.5 px-1.5 py-0.5 text-[10px] font-bold rounded bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400">Cr</span>
                            </p>
                        </div>
                        <div className="text-right border-l-2 border-gray-300 dark:border-slate-600 pl-6">
                            <span className="text-xs text-gray-500 dark:text-gray-400 uppercase block mb-1">Closing Balance</span>
                            <p className={`text-lg font-bold font-mono ${totals.closing > 0 ? 'text-red-600 dark:text-red-400' : 'text-green-600 dark:text-green-400'}`}>
                                {formatCurrencyINR(totals.closing)}
                                <span className={`ml-1.5 px-1.5 py-0.5 text-[10px] font-bold rounded ${totals.closing > 0
                                    ? 'bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-400'
                                    : 'bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400'}`}>
                                    {totals.closing > 0 ? 'Dr' : 'Cr'}
                                </span>
                            </p>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    )
}

// Voucher Drawer Component
function VoucherDrawer({
    row,
    onClose
}: {
    row: LedgerRowWithBalance | null
    onClose: () => void
}) {
    if (!row) return null

    const badge = getVoucherTypeBadge(row.txn_type)

    return (
        <div className="fixed inset-0 z-50 flex justify-end">
            {/* Backdrop */}
            <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={onClose}></div>

            {/* Drawer */}
            <div className="relative w-full max-w-lg bg-white dark:bg-slate-800 shadow-2xl animate-in slide-in-from-right duration-300">
                {/* Header */}
                <div className="sticky top-0 bg-white dark:bg-slate-800 border-b border-gray-200 dark:border-slate-700 px-6 py-4 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                        <span className={`px-3 py-1 text-xs font-bold uppercase rounded-full ${badge.bg} ${badge.text}`}>
                            {badge.label}
                        </span>
                        <span className="font-bold text-gray-900 dark:text-white">{row.ref_no}</span>
                    </div>
                    <button
                        onClick={onClose}
                        className="p-2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 hover:bg-gray-100 dark:hover:bg-slate-700 rounded-lg transition-colors"
                    >
                        <X size={20} />
                    </button>
                </div>

                {/* Content */}
                <div className="p-6 space-y-6 overflow-y-auto max-h-[calc(100vh-180px)]">
                    {/* Basic Info */}
                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase">Date</label>
                            <p className="font-medium text-gray-900 dark:text-white mt-1">{formatDate(row.txn_date)}</p>
                        </div>
                        <div>
                            <label className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase">Customer</label>
                            <p className="font-medium text-gray-900 dark:text-white mt-1">{row.customer_name}</p>
                        </div>
                    </div>

                    {/* Particulars */}
                    <div>
                        <label className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase">Particulars</label>
                        <p className="font-medium text-gray-900 dark:text-white mt-1">
                            {row.txn_type === 'invoice' ? 'To Sales Account' : 'By Cash/Bank Account'}
                        </p>
                    </div>

                    {/* Reference */}
                    <div>
                        <label className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase">Reference No.</label>
                        <p className="font-mono text-gray-700 dark:text-gray-300 mt-1">{row.ref_no || '—'}</p>
                    </div>

                    {/* Narration */}
                    <div>
                        <label className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase">Narration / Remarks</label>
                        <p className="text-gray-700 dark:text-gray-300 mt-1 p-3 bg-gray-50 dark:bg-slate-700 rounded-lg text-sm">
                            Being goods sold as per invoice {row.ref_no}
                        </p>
                    </div>

                    {/* Amounts */}
                    <div className="bg-gradient-to-r from-gray-50 to-slate-50 dark:from-slate-700 dark:to-slate-700 rounded-xl p-4">
                        <div className="grid grid-cols-2 gap-4">
                            <div className="text-center p-3 bg-white dark:bg-slate-800 rounded-lg">
                                <span className="text-xs text-gray-500 dark:text-gray-400 uppercase block mb-1">Debit</span>
                                <span className="text-xl font-bold text-red-600 dark:text-red-400">
                                    {row.debit_amount > 0 ? formatCurrencyINR(row.debit_amount) : '—'}
                                </span>
                            </div>
                            <div className="text-center p-3 bg-white dark:bg-slate-800 rounded-lg">
                                <span className="text-xs text-gray-500 dark:text-gray-400 uppercase block mb-1">Credit</span>
                                <span className="text-xl font-bold text-green-600 dark:text-green-400">
                                    {row.credit_amount > 0 ? formatCurrencyINR(row.credit_amount) : '—'}
                                </span>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Footer Actions */}
                <div className="sticky bottom-0 bg-white dark:bg-slate-800 border-t border-gray-200 dark:border-slate-700 px-6 py-4 flex items-center gap-3">
                    <button className="flex-1 h-10 bg-primary-600 text-white rounded-lg text-sm font-medium hover:bg-primary-700 transition-colors flex items-center justify-center gap-2">
                        <Printer size={16} />
                        Print Voucher
                    </button>
                    <button className="h-10 px-4 bg-gray-100 dark:bg-slate-700 text-gray-700 dark:text-gray-300 rounded-lg text-sm font-medium hover:bg-gray-200 dark:hover:bg-slate-600 transition-colors flex items-center gap-2">
                        <Download size={16} />
                        PDF
                    </button>
                    <button className="h-10 px-4 bg-gray-100 dark:bg-slate-700 text-gray-700 dark:text-gray-300 rounded-lg text-sm font-medium hover:bg-gray-200 dark:hover:bg-slate-600 transition-colors flex items-center gap-2">
                        <Copy size={16} />
                    </button>
                </div>
            </div>
        </div>
    )
}

// ============================================================================
// MAIN PAGE COMPONENT
// ============================================================================
function CustomerLedgerContent() {
    const { user, profile, loading: authLoading } = useAuth()
    const router = useRouter()
    const searchParams = useSearchParams()

    const customerIdParam = searchParams.get('customer') || searchParams.get('customer_id')

    // State
    const [customers, setCustomers] = useState<Customer[]>([])
    const [selectedCustomerId, setSelectedCustomerId] = useState<string>(customerIdParam || '')
    const [customerName, setCustomerName] = useState<string>('')
    const [ledgerData, setLedgerData] = useState<CustomerLedgerRow[]>([])
    const [openingBalance, setOpeningBalance] = useState<number>(0)  // Calculated from prior period
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState<string | null>(null)

    // Filter state
    const [datePreset, setDatePreset] = useState<DatePreset>('this_fy')
    const [customDateFrom, setCustomDateFrom] = useState('')
    const [customDateTo, setCustomDateTo] = useState('')
    const [voucherTypeFilter, setVoucherTypeFilter] = useState<VoucherType>('all')
    const [searchQuery, setSearchQuery] = useState('')

    // View state
    const [viewMode, setViewMode] = useState<ViewMode>('ledger')
    const [density, setDensity] = useState<DensityMode>('comfortable')
    const [selectedRow, setSelectedRow] = useState<LedgerRowWithBalance | null>(null)

    // Refs
    const fetchingRef = useRef(false)
    const mountedRef = useRef(true)

    // Role check
    const canAccessReports = useMemo(() =>
        ['superadmin', 'mis_admin', 'admin', 'finance_admin'].includes(profile?.role || ''),
        [profile?.role]
    )

    // Compute period label
    const periodLabel = useMemo(() => {
        const fy = getFinancialYearDates()
        switch (datePreset) {
            case 'today': return formatDate(new Date().toISOString())
            case 'this_month': {
                const now = new Date()
                return `01-${now.toLocaleString('en-IN', { month: 'short' })}-${now.getFullYear()} to ${now.getDate()}-${now.toLocaleString('en-IN', { month: 'short' })}-${now.getFullYear()}`
            }
            case 'this_fy': return fy.label
            case 'custom': return customDateFrom && customDateTo ? `${formatDate(customDateFrom)} to ${formatDate(customDateTo)}` : 'Select dates'
            default: return fy.label
        }
    }, [datePreset, customDateFrom, customDateTo])

    // Compute date range based on preset
    const dateRange = useMemo(() => {
        const fy = getFinancialYearDates()
        const today = new Date().toISOString().split('T')[0]
        const thisMonth = new Date()
        const firstOfMonth = `${thisMonth.getFullYear()}-${String(thisMonth.getMonth() + 1).padStart(2, '0')}-01`

        switch (datePreset) {
            case 'today': return { from: today, to: today }
            case 'this_month': return { from: firstOfMonth, to: today }
            case 'this_fy': return { from: fy.start, to: fy.end }
            case 'custom': return { from: customDateFrom, to: customDateTo }
            default: return { from: fy.start, to: fy.end }
        }
    }, [datePreset, customDateFrom, customDateTo])

    // Compute ledger with running balance (starting from opening balance)
    const ledgerWithBalance: LedgerRowWithBalance[] = useMemo(() => {
        // Start running balance from the calculated opening balance
        let runningBalance = openingBalance
        return ledgerData.map(row => {
            runningBalance += (row.debit_amount || 0) - (row.credit_amount || 0)
            return {
                ...row,
                running_balance: runningBalance,
                balance_type: runningBalance > 0 ? 'Dr' : runningBalance < 0 ? 'Cr' : '' as 'Dr' | 'Cr' | ''
            }
        })
    }, [ledgerData, openingBalance])

    // Filter data based on search and voucher type
    const filteredData = useMemo(() => {
        let result = ledgerWithBalance

        if (voucherTypeFilter !== 'all') {
            result = result.filter(r => r.txn_type === voucherTypeFilter)
        }

        if (searchQuery) {
            const query = searchQuery.toLowerCase()
            result = result.filter(r =>
                (r.ref_no?.toLowerCase() || '').includes(query) ||
                (r.customer_name?.toLowerCase() || '').includes(query)
            )
        }

        return result
    }, [ledgerWithBalance, voucherTypeFilter, searchQuery])

    // Summary calculations with proper opening balance
    const summary = useMemo(() => {
        const totalDebit = filteredData.reduce((sum, r) => sum + (r.debit_amount || 0), 0)
        const totalCredit = filteredData.reduce((sum, r) => sum + (r.credit_amount || 0), 0)
        // Closing = Opening + Debit - Credit (Dr positive, Cr negative)
        const closingBalance = openingBalance + totalDebit - totalCredit
        return {
            openingBalance,
            totalDebit,
            totalCredit,
            closingBalance
        }
    }, [filteredData, openingBalance])

    // Fetch customers list
    const fetchCustomers = useCallback(async () => {
        if (!supabase) return
        try {
            const { data, error } = await supabase
                .from('customers')
                .select('id, name')
                .order('name')
            if (!error && data) {
                setCustomers(data)
            }
        } catch (err) {
            console.error('Error fetching customers:', err)
        }
    }, [])

    // Fetch ledger data and opening balance
    const fetchLedger = useCallback(async () => {
        if (!supabase || !mountedRef.current || fetchingRef.current || !selectedCustomerId) return

        fetchingRef.current = true
        setLoading(true)
        setError(null)

        try {
            // Get customer name
            const { data: customerData } = await supabase
                .from('customers')
                .select('name')
                .eq('id', selectedCustomerId)
                .single()

            if (customerData) {
                setCustomerName(customerData.name)
            }

            // ============================================
            // FETCH OPENING BALANCE (transactions BEFORE period start)
            // Yesterday's closing = Today's opening
            // ============================================
            let calculatedOpeningBalance = 0
            if (dateRange.from) {
                const { data: priorData, error: priorError } = await supabase
                    .from('v_customer_ledger')
                    .select('debit_amount, credit_amount')
                    .eq('customer_id', selectedCustomerId)
                    .lt('txn_date', dateRange.from)  // All transactions BEFORE period start

                if (!priorError && priorData) {
                    // Opening Balance = Sum(Debit) - Sum(Credit) of prior transactions
                    calculatedOpeningBalance = priorData.reduce((sum, row) => {
                        return sum + (row.debit_amount || 0) - (row.credit_amount || 0)
                    }, 0)
                }
            }

            if (mountedRef.current) {
                setOpeningBalance(calculatedOpeningBalance)
            }

            // ============================================
            // FETCH CURRENT PERIOD LEDGER DATA
            // ============================================
            let query = supabase
                .from('v_customer_ledger')
                .select('*')
                .eq('customer_id', selectedCustomerId)
                .order('txn_date', { ascending: true })

            if (dateRange.from) {
                query = query.gte('txn_date', dateRange.from)
            }
            if (dateRange.to) {
                query = query.lte('txn_date', dateRange.to)
            }

            const { data, error: fetchError } = await query.limit(1000)

            if (fetchError) {
                throw fetchError
            }

            if (mountedRef.current) {
                setLedgerData(data || [])
            }
        } catch (err: any) {
            console.error('Error fetching ledger:', err)
            if (mountedRef.current) {
                setError(err.message || 'Failed to fetch ledger')
            }
        } finally {
            if (mountedRef.current) {
                setLoading(false)
            }
            fetchingRef.current = false
        }
    }, [selectedCustomerId, dateRange])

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

        fetchCustomers()

        if (selectedCustomerId) {
            fetchLedger()
        }

        return () => { mountedRef.current = false }
    }, [user, profile, authLoading, canAccessReports, router, selectedCustomerId, fetchLedger, fetchCustomers])

    // Refetch when customer or date range changes
    useEffect(() => {
        if (selectedCustomerId) {
            fetchLedger()
        }
    }, [selectedCustomerId, dateRange, fetchLedger])

    // Handle customer change
    const handleCustomerChange = (id: string) => {
        setSelectedCustomerId(id)
        router.push(`/reports/customer-ledger?customer=${id}`)
    }

    // Export handlers
    const handleExport = (format: 'pdf' | 'excel') => {
        if (format === 'excel') {
            // Export as CSV
            if (filteredData.length === 0) return
            const exportCustomerName = customerName || 'customer'
            const headers = ['Date', 'Particulars', 'Type', 'Reference', 'Debit', 'Credit', 'Balance', 'Dr/Cr']
            const rows = filteredData.map(r => [
                `="${formatDateShort(r.txn_date)}"`, // Wrap in ="..." to force Excel text
                r.txn_type === 'invoice' ? 'To Sales A/c' : 'By Bank A/c',
                r.txn_type,
                r.ref_no || '',
                r.debit_amount || 0,
                r.credit_amount || 0,
                Math.abs(r.running_balance),
                r.balance_type
            ])
            const csv = [headers.join(','), ...rows.map(r => r.join(','))].join('\n')
            const blob = new Blob([csv], { type: 'text/csv' })
            const url = URL.createObjectURL(blob)
            const a = document.createElement('a')
            a.href = url
            a.download = `ledger-${exportCustomerName.replace(/\s+/g, '_')}-${new Date().toISOString().split('T')[0]}.csv`
            a.click()
        } else {
            // PDF export - trigger print
            window.print()
        }
    }

    const handlePrint = () => {
        window.print()
    }

    // Loading state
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
            {/* Page Header */}
            <div className="mb-6">
                <button
                    onClick={() => router.push('/reports/receivables')}
                    className="mb-4 inline-flex items-center gap-2 text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white transition-colors text-sm"
                >
                    <ArrowLeft size={16} />
                    Back to Receivables
                </button>

                <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4">
                        <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-primary-500 to-primary-600 flex items-center justify-center shadow-lg shadow-primary-500/20">
                            <BookOpen size={28} className="text-white" />
                        </div>
                        <div>
                            <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Customer Ledger</h1>
                            <p className="text-gray-500 dark:text-gray-400">Transaction history (ERP format)</p>
                        </div>
                    </div>

                    {/* View Mode Toggle */}
                    <div className="flex items-center gap-3">
                        <div className="flex items-center bg-gray-100 dark:bg-slate-800 rounded-lg p-0.5">
                            <button
                                onClick={() => setViewMode('ledger')}
                                className={`flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md transition-all ${viewMode === 'ledger'
                                    ? 'bg-white dark:bg-slate-700 text-primary-700 dark:text-primary-400 shadow-sm'
                                    : 'text-gray-600 dark:text-gray-400'
                                    }`}
                            >
                                <LayoutList size={14} />
                                Ledger View
                            </button>
                            <button
                                onClick={() => setViewMode('statement')}
                                className={`flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md transition-all ${viewMode === 'statement'
                                    ? 'bg-white dark:bg-slate-700 text-primary-700 dark:text-primary-400 shadow-sm'
                                    : 'text-gray-600 dark:text-gray-400'
                                    }`}
                            >
                                <FileText size={14} />
                                Statement View
                            </button>
                        </div>

                        {/* Density Toggle */}
                        <div className="flex items-center bg-gray-100 dark:bg-slate-800 rounded-lg p-0.5">
                            <button
                                onClick={() => setDensity('comfortable')}
                                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-all ${density === 'comfortable'
                                    ? 'bg-white dark:bg-slate-700 text-gray-900 dark:text-white shadow-sm'
                                    : 'text-gray-600 dark:text-gray-400'
                                    }`}
                            >
                                Comfortable
                            </button>
                            <button
                                onClick={() => setDensity('compact')}
                                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-all ${density === 'compact'
                                    ? 'bg-white dark:bg-slate-700 text-gray-900 dark:text-white shadow-sm'
                                    : 'text-gray-600 dark:text-gray-400'
                                    }`}
                            >
                                Compact
                            </button>
                        </div>
                    </div>
                </div>
            </div>

            {/* Filters Bar */}
            <FiltersBar
                customers={customers}
                selectedCustomerId={selectedCustomerId}
                onCustomerChange={handleCustomerChange}
                datePreset={datePreset}
                onDatePresetChange={setDatePreset}
                customDateFrom={customDateFrom}
                customDateTo={customDateTo}
                onCustomDateChange={(from, to) => { setCustomDateFrom(from); setCustomDateTo(to) }}
                voucherTypeFilter={voucherTypeFilter}
                onVoucherTypeChange={setVoucherTypeFilter}
                searchQuery={searchQuery}
                onSearchChange={setSearchQuery}
                onRefresh={fetchLedger}
                onExport={handleExport}
                onPrint={handlePrint}
                loading={loading}
                periodLabel={periodLabel}
            />

            {/* Customer Header */}
            {selectedCustomerId && customerName && (
                <div className="my-6 p-5 bg-gradient-to-r from-primary-50 to-blue-50 dark:from-primary-900/20 dark:to-blue-900/20 rounded-xl border border-primary-100 dark:border-primary-800">
                    <div className="flex items-center gap-4">
                        <div className="w-12 h-12 rounded-full bg-gradient-to-br from-primary-500 to-primary-600 flex items-center justify-center text-white font-bold text-lg shadow-lg">
                            {customerName.charAt(0).toUpperCase()}
                        </div>
                        <div>
                            <h2 className="text-lg font-bold text-gray-900 dark:text-white">{customerName}</h2>
                            <p className="text-sm text-gray-500 dark:text-gray-400">Customer Account Ledger</p>
                        </div>
                    </div>
                </div>
            )}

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

            {/* Summary Cards */}
            {selectedCustomerId && (
                <SummaryCards
                    openingBalance={summary.openingBalance}
                    totalDebit={summary.totalDebit}
                    totalCredit={summary.totalCredit}
                    closingBalance={summary.closingBalance}
                    loading={loading}
                />
            )}

            {/* No Customer Selected State */}
            {!selectedCustomerId && (
                <div className="bg-white dark:bg-slate-800 rounded-xl border border-gray-200 dark:border-slate-700 p-12 text-center">
                    <div className="w-20 h-20 mx-auto mb-4 bg-gradient-to-br from-primary-100 to-blue-100 dark:from-primary-900/30 dark:to-blue-900/30 rounded-2xl flex items-center justify-center">
                        <User size={40} className="text-primary-600" />
                    </div>
                    <h3 className="text-xl font-bold text-gray-700 dark:text-gray-300 mb-2">Select a Customer</h3>
                    <p className="text-gray-500 dark:text-gray-400 max-w-md mx-auto">
                        Choose a customer from the dropdown above to view their complete transaction ledger with running balances.
                    </p>
                </div>
            )}

            {/* Ledger Table */}
            {selectedCustomerId && (
                <LedgerTable
                    data={filteredData}
                    loading={loading}
                    density={density}
                    onRowClick={setSelectedRow}
                    viewMode={viewMode}
                    openingBalance={openingBalance}
                    periodStartDate={dateRange.from || new Date().toISOString().split('T')[0]}
                />
            )}

            {/* Voucher Drawer */}
            <VoucherDrawer
                row={selectedRow}
                onClose={() => setSelectedRow(null)}
            />
        </ReportsLayout>
    )
}

export default function CustomerLedgerPage() {
    return (
        <Suspense fallback={<div className="flex items-center justify-center p-12 text-gray-500">Loading ledger...</div>}>
            <CustomerLedgerContent />
        </Suspense>
    )
}
