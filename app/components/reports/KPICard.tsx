'use client'

/**
 * KPI Card Component for Reports Module
 * 
 * Displays key performance indicator metrics with:
 * - Icon
 * - Label
 * - Value (formatted)
 * - Optional trend indicator
 * - Optional subtitle
 */

import { ReactNode } from 'react'

interface KPICardProps {
    label: string
    value: string | number
    icon: ReactNode
    iconBgColor?: string
    iconColor?: string
    subtitle?: string
    trend?: {
        value: number
        isPositive: boolean
    }
    loading?: boolean
}

export function KPICard({
    label,
    value,
    icon,
    iconBgColor = 'bg-primary-100 dark:bg-primary-900/30',
    iconColor = 'text-primary-600',
    subtitle,
    trend,
    loading = false
}: KPICardProps) {
    return (
        <div className="bg-white dark:bg-slate-800 rounded-xl border border-gray-200 dark:border-slate-700 p-5 shadow-sm hover:shadow-md transition-shadow">
            <div className="flex items-start justify-between gap-4">
                <div className="flex-1 min-w-0">
                    {/* Label */}
                    <p className="text-sm font-medium text-gray-500 dark:text-gray-400 mb-1">
                        {label}
                    </p>

                    {/* Value */}
                    {loading ? (
                        <div className="h-8 w-24 bg-gray-200 dark:bg-slate-700 rounded animate-pulse" />
                    ) : (
                        <p className="text-2xl font-bold text-gray-900 dark:text-white truncate">
                            {value}
                        </p>
                    )}

                    {/* Subtitle */}
                    {subtitle && (
                        <p className="text-xs text-gray-400 dark:text-gray-500 mt-1">
                            {subtitle}
                        </p>
                    )}

                    {/* Trend */}
                    {trend && !loading && (
                        <div className={`flex items-center gap-1 mt-2 text-sm font-medium ${trend.isPositive ? 'text-green-600' : 'text-red-600'
                            }`}>
                            <span>{trend.isPositive ? '↑' : '↓'}</span>
                            <span>{Math.abs(trend.value)}%</span>
                            <span className="text-gray-400 dark:text-gray-500 font-normal">vs last period</span>
                        </div>
                    )}
                </div>

                {/* Icon */}
                <div className={`w-12 h-12 rounded-lg ${iconBgColor} flex items-center justify-center shrink-0`}>
                    <div className={iconColor}>
                        {icon}
                    </div>
                </div>
            </div>
        </div>
    )
}

/**
 * KPI Card Grid - Responsive layout for multiple KPI cards
 */
export function KPIGrid({ children }: { children: ReactNode }) {
    return (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
            {children}
        </div>
    )
}
