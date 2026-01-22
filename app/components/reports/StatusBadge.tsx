'use client'

/**
 * Status Badge Component for Reports Module
 * 
 * Displays status chips with consistent colors for:
 * - Invoice status
 * - Payment status
 * - Dispatch status
 */

import { ReactNode } from 'react'

type StatusType = 'invoice' | 'payment' | 'dispatch' | 'ageing' | 'custom'

interface StatusBadgeProps {
    status: string
    type?: StatusType
    size?: 'sm' | 'md'
    customColor?: string
}

const statusColors: Record<StatusType, Record<string, string>> = {
    invoice: {
        pending: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-300',
        paid: 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300',
        cancelled: 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-300',
        draft: 'bg-gray-100 text-gray-800 dark:bg-gray-700/50 dark:text-gray-300',
        default: 'bg-gray-100 text-gray-800 dark:bg-gray-700/50 dark:text-gray-300'
    },
    payment: {
        unpaid: 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-300',
        partial: 'bg-orange-100 text-orange-800 dark:bg-orange-900/30 dark:text-orange-300',
        paid: 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300',
        pending: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-300',
        default: 'bg-gray-100 text-gray-800 dark:bg-gray-700/50 dark:text-gray-300'
    },
    dispatch: {
        pending: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-300',
        dispatched: 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-300',
        delivered: 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300',
        reversed: 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-300',
        default: 'bg-gray-100 text-gray-800 dark:bg-gray-700/50 dark:text-gray-300'
    },
    ageing: {
        '0-7': 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300',
        '8-15': 'bg-lime-100 text-lime-800 dark:bg-lime-900/30 dark:text-lime-300',
        '16-30': 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-300',
        '31-60': 'bg-orange-100 text-orange-800 dark:bg-orange-900/30 dark:text-orange-300',
        '60+': 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-300',
        default: 'bg-gray-100 text-gray-800 dark:bg-gray-700/50 dark:text-gray-300'
    },
    custom: {
        default: 'bg-gray-100 text-gray-800 dark:bg-gray-700/50 dark:text-gray-300'
    }
}

export function StatusBadge({
    status,
    type = 'invoice',
    size = 'sm',
    customColor
}: StatusBadgeProps) {
    const colorMap = statusColors[type]
    const colorClass = customColor || colorMap[status.toLowerCase()] || colorMap.default

    const sizeClasses = {
        sm: 'px-2 py-0.5 text-xs',
        md: 'px-2.5 py-1 text-sm'
    }

    return (
        <span className={`inline-flex items-center font-medium rounded-full ${sizeClasses[size]} ${colorClass}`}>
            {status.charAt(0).toUpperCase() + status.slice(1).toLowerCase()}
        </span>
    )
}

/**
 * Multiple Status Badges in a row (for tables with multiple status columns)
 */
interface MultiStatusBadgeProps {
    invoiceStatus?: string
    paymentStatus?: string
    dispatchStatus?: string
}

export function MultiStatusBadge({ invoiceStatus, paymentStatus, dispatchStatus }: MultiStatusBadgeProps) {
    return (
        <div className="flex flex-wrap gap-1">
            {invoiceStatus && (
                <StatusBadge status={invoiceStatus} type="invoice" size="sm" />
            )}
            {paymentStatus && (
                <StatusBadge status={paymentStatus} type="payment" size="sm" />
            )}
            {dispatchStatus && (
                <StatusBadge status={dispatchStatus} type="dispatch" size="sm" />
            )}
        </div>
    )
}

/**
 * Ageing Bucket Badge with color coding
 */
export function AgeingBadge({ bucket, days }: { bucket: string; days?: number }) {
    return (
        <div className="flex items-center gap-2">
            <StatusBadge status={bucket} type="ageing" size="sm" />
            {days !== undefined && (
                <span className="text-xs text-gray-500 dark:text-gray-400">
                    ({days} days)
                </span>
            )}
        </div>
    )
}
