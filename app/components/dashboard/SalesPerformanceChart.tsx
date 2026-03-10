'use client'

import React, { useMemo } from 'react'
import {
    ResponsiveContainer,
    AreaChart,
    Area,
    BarChart,
    Bar,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
} from 'recharts'
import { BarChart3 } from 'lucide-react'

export interface SalesPoint {
    period: string
    revenue: number
    orders: number
}

function formatYAxisINR(value: number): string {
    if (value >= 10000000) return `₹${(value / 10000000).toFixed(1)}Cr`
    if (value >= 100000) return `₹${(value / 100000).toFixed(1)}L`
    if (value >= 1000) return `₹${(value / 1000).toFixed(1)}K`
    if (value === 0) return '₹0'
    return `₹${value.toLocaleString('en-IN')}`
}

function CustomRevenueTooltip({ active, payload, label }: any) {
    if (!active || !payload || !payload.length) return null
    const value = payload[0]?.value ?? 0
    return (
        <div className="bg-white border border-gray-200 rounded-xl shadow-xl px-4 py-3 min-w-[160px]">
            <p className="text-xs font-semibold text-gray-500 mb-1">{label}</p>
            <p className="text-base font-bold text-gray-900">
                ₹{value.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
            </p>
        </div>
    )
}

function CustomOrdersTooltip({ active, payload, label }: any) {
    if (!active || !payload || !payload.length) return null
    const value = payload[0]?.value ?? 0
    return (
        <div className="bg-white border border-gray-200 rounded-xl shadow-xl px-4 py-3 min-w-[140px]">
            <p className="text-xs font-semibold text-gray-500 mb-1">{label}</p>
            <p className="text-base font-bold text-gray-900">
                {value} {value === 1 ? 'order' : 'orders'}
            </p>
        </div>
    )
}

export default function SalesPerformanceChart({ data, metric }: { data: SalesPoint[]; metric: 'revenue' | 'orders'; }) {
    // Check if data is empty or all zeros
    const hasActivity = useMemo(() => {
        if (!data || data.length === 0) return false
        if (metric === 'revenue') return data.some(d => d.revenue > 0)
        return data.some(d => d.orders > 0)
    }, [data, metric])

    if (!data || data.length === 0 || !hasActivity) {
        return (
            <div className="flex flex-col items-center justify-center h-72 text-gray-400">
                <div className="w-16 h-16 rounded-2xl bg-gray-100 flex items-center justify-center mb-3">
                    <BarChart3 size={24} className="opacity-40" />
                </div>
                <p className="text-sm font-medium">No activity in selected range</p>
                <p className="text-xs mt-1 opacity-60">Try a wider date range to see data</p>
            </div>
        )
    }

    // Determine tick interval for x-axis based on point count
    const tickInterval = data.length <= 8 ? 0 : data.length <= 15 ? 2 : data.length <= 31 ? 4 : 'preserveStartEnd'

    const gridColor = 'rgba(0,0,0,0.05)'
    const axisTickColor = '#94a3b8'

    if (metric === 'revenue') {
        const maxRevenue = Math.max(...data.map(d => d.revenue), 1)
        // Add 15% headroom for visual appeal
        const yDomainMax = Math.ceil(maxRevenue * 1.15)

        return (
            <ResponsiveContainer width="100%" height={288}>
                <AreaChart data={data} margin={{ top: 10, right: 10, left: -10, bottom: 0 }}>
                    <defs>
                        <linearGradient id="revenueGradient" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="0%" stopColor="#0ea5e9" stopOpacity={0.25} />
                            <stop offset="50%" stopColor="#0ea5e9" stopOpacity={0.08} />
                            <stop offset="100%" stopColor="#0ea5e9" stopOpacity={0.01} />
                        </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 6" vertical={false} stroke={gridColor} />
                    <XAxis
                        dataKey="period"
                        axisLine={false}
                        tickLine={false}
                        tick={{ fontSize: 11, fill: axisTickColor, fontWeight: 500 }}
                        interval={tickInterval as any}
                        dy={8}
                    />
                    <YAxis
                        axisLine={false}
                        tickLine={false}
                        tickFormatter={formatYAxisINR}
                        tick={{ fontSize: 11, fill: axisTickColor, fontWeight: 500 }}
                        domain={[0, yDomainMax]}
                        width={58}
                        tickCount={5}
                    />
                    <Tooltip
                        content={<CustomRevenueTooltip />}
                        cursor={{ stroke: '#cbd5e1', strokeWidth: 1, strokeDasharray: '4 4' }}
                    />
                    <Area
                        type="monotone"
                        dataKey="revenue"
                        stroke="#0ea5e9"
                        strokeWidth={2.5}
                        fill="url(#revenueGradient)"
                        dot={false}
                        activeDot={{ r: 5, fill: '#0ea5e9', stroke: '#fff', strokeWidth: 2.5 }}
                    />
                </AreaChart>
            </ResponsiveContainer>
        )
    }

    // Orders — Bar Chart
    const maxOrders = Math.max(...data.map(d => d.orders), 1)
    const yDomainMaxOrders = maxOrders + Math.max(1, Math.ceil(maxOrders * 0.2))

    return (
        <ResponsiveContainer width="100%" height={288}>
            <BarChart data={data} margin={{ top: 10, right: 10, left: -10, bottom: 0 }} barCategoryGap="20%">
                <defs>
                    <linearGradient id="ordersBarGradient" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#8b5cf6" stopOpacity={0.9} />
                        <stop offset="100%" stopColor="#7c3aed" stopOpacity={0.7} />
                    </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 6" vertical={false} stroke={gridColor} />
                <XAxis
                    dataKey="period"
                    axisLine={false}
                    tickLine={false}
                    tick={{ fontSize: 11, fill: axisTickColor, fontWeight: 500 }}
                    interval={tickInterval as any}
                    dy={8}
                />
                <YAxis
                    axisLine={false}
                    tickLine={false}
                    tick={{ fontSize: 11, fill: axisTickColor, fontWeight: 500 }}
                    domain={[0, yDomainMaxOrders]}
                    width={40}
                    tickCount={5}
                    allowDecimals={false}
                />
                <Tooltip
                    content={<CustomOrdersTooltip />}
                    cursor={{ fill: 'rgba(0,0,0,0.03)', radius: 6 }}
                />
                <Bar
                    dataKey="orders"
                    fill="url(#ordersBarGradient)"
                    radius={[6, 6, 0, 0]}
                    maxBarSize={48}
                />
            </BarChart>
        </ResponsiveContainer>
    )
}
