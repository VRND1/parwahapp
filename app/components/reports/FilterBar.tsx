'use client'

/**
 * Shared FilterBar Component for Reports Module
 * 
 * Provides consistent filtering capabilities across all report pages:
 * - Date range picker (from/to)
 * - Customer dropdown
 * - Status filters (invoice/payment/dispatch)
 * - Search box
 * - Export button placeholder
 */

import { useState, useEffect, useCallback } from 'react'
import {
    Search,
    Calendar,
    Filter,
    Download,
    X,
    ChevronDown,
    RefreshCw
} from 'lucide-react'
import type { ReportFilters, CustomerOption } from '@/lib/report-types'
import { supabase } from '@/lib/supabase'

interface FilterBarProps {
    filters: ReportFilters
    onFilterChange: (filters: ReportFilters) => void
    onRefresh?: () => void
    loading?: boolean
    // Optional feature flags to show/hide specific filters
    showCustomerFilter?: boolean
    showInvoiceStatus?: boolean
    showPaymentStatus?: boolean
    showDispatchStatus?: boolean
    showSearch?: boolean
    showExport?: boolean
    showDateRange?: boolean
    // Search placeholder text
    searchPlaceholder?: string
    // Category filter (for product sales)
    showCategoryFilter?: boolean
    categories?: Array<{ id: string; name: string }>
}

export function FilterBar({
    filters,
    onFilterChange,
    onRefresh,
    loading = false,
    showCustomerFilter = true,
    showInvoiceStatus = false,
    showPaymentStatus = false,
    showDispatchStatus = false,
    showSearch = true,
    showExport = true,
    showDateRange = true,
    searchPlaceholder = 'Search...',
    showCategoryFilter = false,
    categories = []
}: FilterBarProps) {
    const [customers, setCustomers] = useState<CustomerOption[]>([])
    const [loadingCustomers, setLoadingCustomers] = useState(false)
    const [isExpanded, setIsExpanded] = useState(false)

    // Fetch customers for dropdown
    const fetchCustomers = useCallback(async () => {
        if (!supabase || !showCustomerFilter) return

        setLoadingCustomers(true)
        try {
            const { data, error } = await supabase
                .from('customers')
                .select('id, name')
                .eq('status', 'active')
                .order('name')

            if (!error && data) {
                setCustomers(data)
            }
        } catch (err) {
            console.error('Error fetching customers for filter:', err)
        } finally {
            setLoadingCustomers(false)
        }
    }, [showCustomerFilter])

    useEffect(() => {
        if (showCustomerFilter) {
            fetchCustomers()
        }
    }, [showCustomerFilter, fetchCustomers])

    // Handle filter updates
    const updateFilter = (key: keyof ReportFilters, value: string | undefined) => {
        onFilterChange({
            ...filters,
            [key]: value || undefined
        })
    }

    // Clear all filters
    const clearFilters = () => {
        onFilterChange({})
    }

    // Check if any filters are active
    const hasActiveFilters = Object.values(filters).some(v => v && v !== '')

    // Export handler (placeholder)
    const handleExport = () => {
        // TODO: Implement CSV export
        console.log('Export requested with filters:', filters)
        alert('Export functionality coming soon!')
    }

    return (
        <div className="bg-white dark:bg-slate-800 rounded-xl border border-gray-200 dark:border-slate-700 shadow-sm overflow-hidden mb-6">
            {/* Main filter row - always visible */}
            <div className="p-4">
                <div className="flex flex-col lg:flex-row gap-4">
                    {/* Search Box */}
                    {showSearch && (
                        <div className="flex-1 relative">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
                            <input
                                type="text"
                                placeholder={searchPlaceholder}
                                value={filters.search || ''}
                                onChange={(e) => updateFilter('search', e.target.value)}
                                className="w-full h-11 pl-10 pr-4 bg-white dark:bg-slate-700 border border-gray-300 dark:border-slate-600 rounded-lg text-sm text-gray-900 dark:text-white placeholder-gray-400 focus:ring-2 focus:ring-primary-500 focus:border-primary-500 outline-none transition-colors"
                            />
                        </div>
                    )}

                    {/* Date Range - From */}
                    {showDateRange && (
                        <div className="flex items-center gap-2">
                            <Calendar size={18} className="text-gray-400 shrink-0" />
                            <input
                                type="date"
                                value={filters.dateFrom || ''}
                                onChange={(e) => updateFilter('dateFrom', e.target.value)}
                                className="h-11 px-3 bg-white dark:bg-slate-700 border border-gray-300 dark:border-slate-600 rounded-lg text-sm text-gray-900 dark:text-white focus:ring-2 focus:ring-primary-500 focus:border-primary-500 outline-none cursor-pointer"
                            />
                            <span className="text-gray-400 text-sm">to</span>
                            <input
                                type="date"
                                value={filters.dateTo || ''}
                                onChange={(e) => updateFilter('dateTo', e.target.value)}
                                className="h-11 px-3 bg-white dark:bg-slate-700 border border-gray-300 dark:border-slate-600 rounded-lg text-sm text-gray-900 dark:text-white focus:ring-2 focus:ring-primary-500 focus:border-primary-500 outline-none cursor-pointer"
                            />
                        </div>
                    )}

                    {/* Action Buttons */}
                    <div className="flex items-center gap-2">
                        {/* Toggle Advanced Filters */}
                        <button
                            onClick={() => setIsExpanded(!isExpanded)}
                            className={`inline-flex items-center gap-2 px-4 py-2.5 border rounded-lg font-medium text-sm transition-colors ${isExpanded || hasActiveFilters
                                    ? 'bg-primary-50 dark:bg-primary-900/30 border-primary-300 dark:border-primary-700 text-primary-700 dark:text-primary-300'
                                    : 'bg-white dark:bg-slate-700 border-gray-300 dark:border-slate-600 text-gray-700 dark:text-gray-200 hover:bg-gray-50 dark:hover:bg-slate-600'
                                }`}
                        >
                            <Filter size={18} />
                            Filters
                            {hasActiveFilters && (
                                <span className="ml-1 px-1.5 py-0.5 bg-primary-600 text-white text-xs rounded-full">
                                    {Object.values(filters).filter(v => v && v !== '').length}
                                </span>
                            )}
                            <ChevronDown size={16} className={`transition-transform ${isExpanded ? 'rotate-180' : ''}`} />
                        </button>

                        {/* Clear Filters */}
                        {hasActiveFilters && (
                            <button
                                onClick={clearFilters}
                                className="inline-flex items-center gap-2 px-4 py-2.5 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg font-medium text-sm text-red-700 dark:text-red-300 hover:bg-red-100 dark:hover:bg-red-900/30 transition-colors"
                            >
                                <X size={16} />
                                Clear
                            </button>
                        )}

                        {/* Refresh */}
                        {onRefresh && (
                            <button
                                onClick={onRefresh}
                                disabled={loading}
                                className="inline-flex items-center gap-2 px-4 py-2.5 bg-white dark:bg-slate-700 border border-gray-300 dark:border-slate-600 rounded-lg font-medium text-sm text-gray-700 dark:text-gray-200 hover:bg-gray-50 dark:hover:bg-slate-600 transition-colors disabled:opacity-50"
                            >
                                <RefreshCw size={18} className={loading ? 'animate-spin' : ''} />
                                Refresh
                            </button>
                        )}

                        {/* Export */}
                        {showExport && (
                            <button
                                onClick={handleExport}
                                className="inline-flex items-center gap-2 px-4 py-2.5 bg-primary-600 hover:bg-primary-700 rounded-lg font-medium text-sm text-white transition-colors"
                            >
                                <Download size={18} />
                                Export
                            </button>
                        )}
                    </div>
                </div>
            </div>

            {/* Expanded filters row */}
            {isExpanded && (
                <div className="px-4 pb-4 pt-0 border-t border-gray-100 dark:border-slate-700">
                    <div className="flex flex-wrap gap-4 pt-4">
                        {/* Customer Filter */}
                        {showCustomerFilter && (
                            <div className="flex items-center gap-2">
                                <label className="text-sm font-medium text-gray-600 dark:text-gray-400">Customer:</label>
                                <select
                                    value={filters.customerId || ''}
                                    onChange={(e) => updateFilter('customerId', e.target.value)}
                                    disabled={loadingCustomers}
                                    className="h-10 px-3 min-w-[180px] bg-white dark:bg-slate-700 border border-gray-300 dark:border-slate-600 rounded-lg text-sm text-gray-900 dark:text-white focus:ring-2 focus:ring-primary-500 focus:border-primary-500 outline-none cursor-pointer"
                                >
                                    <option value="">All Customers</option>
                                    {customers.map(customer => (
                                        <option key={customer.id} value={customer.id}>
                                            {customer.name}
                                        </option>
                                    ))}
                                </select>
                            </div>
                        )}

                        {/* Invoice Status Filter */}
                        {showInvoiceStatus && (
                            <div className="flex items-center gap-2">
                                <label className="text-sm font-medium text-gray-600 dark:text-gray-400">Invoice Status:</label>
                                <select
                                    value={filters.invoiceStatus || ''}
                                    onChange={(e) => updateFilter('invoiceStatus', e.target.value)}
                                    className="h-10 px-3 bg-white dark:bg-slate-700 border border-gray-300 dark:border-slate-600 rounded-lg text-sm text-gray-900 dark:text-white focus:ring-2 focus:ring-primary-500 focus:border-primary-500 outline-none cursor-pointer"
                                >
                                    <option value="">All</option>
                                    <option value="pending">Pending</option>
                                    <option value="paid">Paid</option>
                                    <option value="cancelled">Cancelled</option>
                                </select>
                            </div>
                        )}

                        {/* Payment Status Filter */}
                        {showPaymentStatus && (
                            <div className="flex items-center gap-2">
                                <label className="text-sm font-medium text-gray-600 dark:text-gray-400">Payment Status:</label>
                                <select
                                    value={filters.paymentStatus || ''}
                                    onChange={(e) => updateFilter('paymentStatus', e.target.value)}
                                    className="h-10 px-3 bg-white dark:bg-slate-700 border border-gray-300 dark:border-slate-600 rounded-lg text-sm text-gray-900 dark:text-white focus:ring-2 focus:ring-primary-500 focus:border-primary-500 outline-none cursor-pointer"
                                >
                                    <option value="">All</option>
                                    <option value="unpaid">Unpaid</option>
                                    <option value="partial">Partial</option>
                                    <option value="paid">Paid</option>
                                </select>
                            </div>
                        )}

                        {/* Dispatch Status Filter */}
                        {showDispatchStatus && (
                            <div className="flex items-center gap-2">
                                <label className="text-sm font-medium text-gray-600 dark:text-gray-400">Dispatch Status:</label>
                                <select
                                    value={filters.dispatchStatus || ''}
                                    onChange={(e) => updateFilter('dispatchStatus', e.target.value)}
                                    className="h-10 px-3 bg-white dark:bg-slate-700 border border-gray-300 dark:border-slate-600 rounded-lg text-sm text-gray-900 dark:text-white focus:ring-2 focus:ring-primary-500 focus:border-primary-500 outline-none cursor-pointer"
                                >
                                    <option value="">All</option>
                                    <option value="pending">Pending</option>
                                    <option value="dispatched">Dispatched</option>
                                    <option value="delivered">Delivered</option>
                                </select>
                            </div>
                        )}

                        {/* Category Filter */}
                        {showCategoryFilter && categories.length > 0 && (
                            <div className="flex items-center gap-2">
                                <label className="text-sm font-medium text-gray-600 dark:text-gray-400">Category:</label>
                                <select
                                    value={filters.category || ''}
                                    onChange={(e) => updateFilter('category', e.target.value)}
                                    className="h-10 px-3 min-w-[150px] bg-white dark:bg-slate-700 border border-gray-300 dark:border-slate-600 rounded-lg text-sm text-gray-900 dark:text-white focus:ring-2 focus:ring-primary-500 focus:border-primary-500 outline-none cursor-pointer"
                                >
                                    <option value="">All Categories</option>
                                    {categories.map(cat => (
                                        <option key={cat.id} value={cat.id}>
                                            {cat.name}
                                        </option>
                                    ))}
                                </select>
                            </div>
                        )}
                    </div>
                </div>
            )}
        </div>
    )
}
