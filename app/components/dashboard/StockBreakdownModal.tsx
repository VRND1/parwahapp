import React, { useMemo } from 'react'
import { X, Package, Tag, AlertCircle } from 'lucide-react'

interface StockItem {
    product_id: string
    product_name: string
    sku: string
    category_name: string
    inventory_pcs: number
    qty_in_price_uom: number
    price_uom: string
    unit_price: number
    total_value: number
}

interface Props {
    isOpen: boolean
    onClose: () => void
    data: StockItem[]
    loading: boolean
    error: string | null
    totalStockValue: string
}

export function StockBreakdownModal({ isOpen, onClose, data, loading, error, totalStockValue }: Props) {
    // Group Data by Category
    const groupedData = useMemo(() => {
        if (!data || data.length === 0) return {}
        return data.reduce((acc, item) => {
            const cat = item.category_name || 'Uncategorized'
            if (!acc[cat]) acc[cat] = []
            acc[cat].push(item)
            return acc
        }, {} as Record<string, StockItem[]>)
    }, [data])

    if (!isOpen) return null

    return (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-gray-900/60 backdrop-blur-sm p-4 animate-in fade-in duration-200">
            <div className="bg-white rounded-3xl shadow-2xl w-full max-w-5xl max-h-[90vh] flex flex-col overflow-hidden animate-in slide-in-from-bottom-8 duration-300">

                {/* ── HEADER ── */}
                <div className="flex items-center justify-between px-6 py-5 border-b border-gray-100 bg-gradient-to-r from-violet-50/50 to-white">
                    <div className="flex items-center gap-4">
                        <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-violet-500 to-purple-600 flex items-center justify-center text-white shadow-md shadow-violet-500/20">
                            <Package size={24} />
                        </div>
                        <div>
                            <h2 className="text-xl font-bold text-gray-900 leading-tight">Stock Value Breakdown</h2>
                            <p className="text-sm font-medium text-gray-500 mt-0.5">Explore detailed valuation across all categories</p>
                        </div>
                    </div>
                    <div className="flex items-center gap-4">
                        <div className="hidden sm:flex flex-col items-end px-4 py-2 bg-gradient-to-r from-violet-50 to-transparent rounded-xl">
                            <span className="text-xs font-semibold text-violet-600 uppercase tracking-wider">Total Value</span>
                            <span className="text-lg font-bold text-gray-900">{totalStockValue}</span>
                        </div>
                        <button
                            onClick={onClose}
                            className="w-10 h-10 rounded-xl bg-gray-50 flex items-center justify-center text-gray-400 hover:text-gray-600 hover:bg-gray-100 transition-colors"
                        >
                            <X size={20} />
                        </button>
                    </div>
                </div>

                {/* ── BODY ── */}
                <div className="flex-1 overflow-y-auto bg-slate-50/50 p-6 scroll-smooth">
                    {loading ? (
                        <div className="flex flex-col items-center justify-center h-64 text-gray-400">
                            <div className="animate-spin rounded-full h-10 w-10 border-2 border-violet-500 border-t-transparent mb-4"></div>
                            <p className="text-sm font-medium">Calculating stock valuations...</p>
                        </div>
                    ) : error ? (
                        <div className="flex flex-col items-center justify-center h-64 text-red-400 bg-red-50/50 rounded-2xl border border-red-100">
                            <AlertCircle size={32} className="mb-3 text-red-500" />
                            <p className="text-sm font-medium text-red-600">Failed to load breakdown</p>
                            <p className="text-xs text-red-500/70 mt-1">{error}</p>
                        </div>
                    ) : data.length === 0 ? (
                        <div className="flex flex-col items-center justify-center h-64 text-gray-400">
                            <Package size={32} className="mb-3 opacity-30" />
                            <p className="text-sm font-medium">No stock data available</p>
                        </div>
                    ) : (
                        <div className="space-y-6">
                            {Object.entries(groupedData).map(([category, items]) => {
                                const catTotal = items.reduce((sum, item) => sum + item.total_value, 0)
                                return (
                                    <div key={category} className="bg-white border border-gray-200/80 rounded-2xl shadow-sm overflow-hidden">
                                        <div className="px-5 py-3 border-b border-gray-100 bg-gray-50 flex items-center justify-between">
                                            <div className="flex items-center gap-2">
                                                <Tag size={16} className="text-violet-500" />
                                                <h3 className="font-bold text-gray-800">{category}</h3>
                                                <span className="px-2 py-0.5 rounded-full bg-slate-200/50 text-slate-500 text-xs font-medium">
                                                    {items.length} {items.length === 1 ? 'item' : 'items'}
                                                </span>
                                            </div>
                                            <span className="font-bold text-gray-900 text-sm">₹{catTotal.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
                                        </div>
                                        <div className="overflow-x-auto">
                                            <table className="w-full text-sm">
                                                <thead>
                                                    <tr className="bg-gray-50 text-gray-400 text-xs uppercase tracking-wider font-semibold">
                                                        <th className="px-5 py-3 text-left">Product</th>
                                                        <th className="px-5 py-3 text-right">Physical Qty</th>
                                                        <th className="px-5 py-3 text-right">Conv. Qty × Base Price</th>
                                                        <th className="px-5 py-3 text-right text-gray-500">Value (₹)</th>
                                                    </tr>
                                                </thead>
                                                <tbody className="divide-y divide-gray-100">
                                                    {items.map((item, idx) => (
                                                        <tr key={idx} className="hover:bg-slate-50/50 transition-colors group">
                                                            <td className="px-5 py-3.5">
                                                                <div className="font-medium text-gray-900 group-hover:text-primary-700 transition-colors truncate max-w-[280px]" title={item.product_name}>
                                                                    {item.product_name}
                                                                </div>
                                                                <div className="text-xs text-gray-400 font-mono mt-0.5">{item.sku}</div>
                                                            </td>
                                                            <td className="px-5 py-3.5 text-right text-gray-600">
                                                                {item.inventory_pcs.toLocaleString()} <span className="text-[10px] text-gray-400">PCS</span>
                                                            </td>
                                                            <td className="px-5 py-3.5 text-right">
                                                                <span className="font-medium text-gray-700">{item.qty_in_price_uom} <span className="text-[10px] text-gray-400">{item.price_uom}</span></span>
                                                                <span className="text-gray-300 mx-1.5">×</span>
                                                                <span className="text-gray-600">₹{item.unit_price.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} <span className="text-[10px] text-gray-400">/{item.price_uom}</span></span>
                                                            </td>
                                                            <td className="px-5 py-3.5 text-right font-bold text-gray-900 bg-slate-50/30">
                                                                {item.total_value.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                                                            </td>
                                                        </tr>
                                                    ))}
                                                </tbody>
                                            </table>
                                        </div>
                                    </div>
                                )
                            })}
                        </div>
                    )}
                </div>

                {/* ── FOOTER ── */}
                <div className="px-6 py-4 border-t border-gray-100 bg-white flex justify-end">
                    <button
                        onClick={onClose}
                        className="px-6 py-2 bg-gray-900 text-white font-medium rounded-xl hover:bg-gray-800 transition-colors shadow-sm"
                    >
                        Close
                    </button>
                </div>

            </div>
        </div>
    )
}
