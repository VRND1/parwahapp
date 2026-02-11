'use client'

/**
 * Data Table Component for Reports Module
 * 
 * A reusable, sortable table component with:
 * - Column definitions
 * - Sorting
 * - Loading states
 * - Empty states
 * - Row actions
 */

import { useState, useMemo, ReactNode } from 'react'
import { ChevronUp, ChevronDown, Inbox } from 'lucide-react'

export interface Column<T> {
    key: string
    header: string
    sortable?: boolean
    align?: 'left' | 'center' | 'right'
    width?: string
    render?: (row: T, index: number) => ReactNode
}

interface DataTableProps<T> {
    columns: Column<T>[]
    data: T[]
    loading?: boolean
    emptyMessage?: string
    emptyIcon?: ReactNode
    rowKey: (row: T) => string
    onRowClick?: (row: T) => void
    stickyHeader?: boolean
    maxHeight?: string
}

export function DataTable<T>({
    columns,
    data,
    loading = false,
    emptyMessage = 'No data found',
    emptyIcon,
    rowKey,
    onRowClick,
    stickyHeader = false,
    maxHeight
}: DataTableProps<T>) {
    const [sortConfig, setSortConfig] = useState<{
        key: string
        direction: 'asc' | 'desc'
    } | null>(null)

    // Handle column sort
    const handleSort = (columnKey: string) => {
        setSortConfig(current => {
            if (current?.key === columnKey) {
                if (current.direction === 'asc') {
                    return { key: columnKey, direction: 'desc' }
                }
                return null
            }
            return { key: columnKey, direction: 'asc' }
        })
    }

    // Sort data
    const sortedData = useMemo(() => {
        if (!sortConfig) return data

        return [...data].sort((a, b) => {
            const aValue = (a as any)[sortConfig.key]
            const bValue = (b as any)[sortConfig.key]

            if (aValue === null || aValue === undefined) return 1
            if (bValue === null || bValue === undefined) return -1

            if (typeof aValue === 'number' && typeof bValue === 'number') {
                return sortConfig.direction === 'asc' ? aValue - bValue : bValue - aValue
            }

            const aStr = String(aValue).toLowerCase()
            const bStr = String(bValue).toLowerCase()

            if (sortConfig.direction === 'asc') {
                return aStr.localeCompare(bStr)
            }
            return bStr.localeCompare(aStr)
        })
    }, [data, sortConfig])

    // Loading skeleton
    if (loading) {
        return (
            <div className="bg-white dark:bg-slate-800 rounded-xl border border-gray-200 dark:border-slate-700 overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full min-w-[1200px]">
                        <thead className="bg-gray-50 dark:bg-slate-700/50">
                            <tr>
                                {columns.map(col => (
                                    <th
                                        key={col.key}
                                        className={`px-4 py-3 text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider ${col.align === 'right' ? 'text-right' : col.align === 'center' ? 'text-center' : 'text-left'
                                            }`}
                                        style={{ width: col.width }}
                                    >
                                        {col.header}
                                    </th>
                                ))}
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-100 dark:divide-slate-700">
                            {[1, 2, 3, 4, 5].map(i => (
                                <tr key={i}>
                                    {columns.map(col => (
                                        <td key={col.key} className="px-4 py-4">
                                            <div className="h-4 bg-gray-200 dark:bg-slate-700 rounded animate-pulse" />
                                        </td>
                                    ))}
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
        )
    }

    // Empty state
    if (data.length === 0) {
        return (
            <div className="bg-white dark:bg-slate-800 rounded-xl border border-gray-200 dark:border-slate-700 overflow-hidden">
                <div className="p-12 text-center">
                    <div className="mb-4 text-gray-300 dark:text-gray-600">
                        {emptyIcon || <Inbox size={48} className="mx-auto" />}
                    </div>
                    <p className="text-gray-500 dark:text-gray-400">{emptyMessage}</p>
                </div>
            </div>
        )
    }

    const containerStyle = maxHeight ? { maxHeight, overflowY: 'auto' as const } : undefined

    return (
        <div className="bg-white dark:bg-slate-800 rounded-xl border border-gray-200 dark:border-slate-700 overflow-hidden">
            <div className="overflow-x-auto" style={containerStyle}>
                <table className="w-full min-w-[1200px]">
                    <thead className={`bg-gray-50 dark:bg-slate-700/50 ${stickyHeader ? 'sticky top-0 z-10' : ''}`}>
                        <tr>
                            {columns.map(col => (
                                <th
                                    key={col.key}
                                    className={`px-4 py-3 text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider select-none ${col.align === 'right' ? 'text-right' : col.align === 'center' ? 'text-center' : 'text-left'
                                        } ${col.sortable ? 'cursor-pointer hover:text-gray-700 dark:hover:text-gray-200 transition-colors' : ''}`}
                                    style={{ width: col.width }}
                                    onClick={() => col.sortable && handleSort(col.key)}
                                >
                                    <div className={`flex items-center gap-1 ${col.align === 'right' ? 'justify-end' : col.align === 'center' ? 'justify-center' : 'justify-start'
                                        }`}>
                                        <span>{col.header}</span>
                                        {col.sortable && (
                                            <span className="flex flex-col">
                                                <ChevronUp
                                                    size={12}
                                                    className={`-mb-1 ${sortConfig?.key === col.key && sortConfig.direction === 'asc'
                                                        ? 'text-primary-600'
                                                        : 'text-gray-300 dark:text-gray-600'
                                                        }`}
                                                />
                                                <ChevronDown
                                                    size={12}
                                                    className={`${sortConfig?.key === col.key && sortConfig.direction === 'desc'
                                                        ? 'text-primary-600'
                                                        : 'text-gray-300 dark:text-gray-600'
                                                        }`}
                                                />
                                            </span>
                                        )}
                                    </div>
                                </th>
                            ))}
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100 dark:divide-slate-700">
                        {sortedData.map((row, index) => (
                            <tr
                                key={rowKey(row)}
                                className={`transition-colors ${onRowClick
                                    ? 'cursor-pointer hover:bg-gray-50 dark:hover:bg-slate-700/50'
                                    : 'hover:bg-gray-50/50 dark:hover:bg-slate-700/30'
                                    }`}
                                onClick={() => onRowClick?.(row)}
                            >
                                {columns.map(col => (
                                    <td
                                        key={col.key}
                                        className={`px-4 py-3 text-sm ${col.align === 'right' ? 'text-right' : col.align === 'center' ? 'text-center' : 'text-left'
                                            }`}
                                        style={{ width: col.width }}
                                    >
                                        {col.render
                                            ? col.render(row, index)
                                            : (row as any)[col.key]
                                        }
                                    </td>
                                ))}
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    )
}
