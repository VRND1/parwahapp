'use client'

import React from 'react'
import { ShoppingCart, Plus, X, FilePlus } from 'lucide-react'

type TabKey = 'orders' | 'received_orders' | 'accepted_orders' | 'recyclebin'

interface OrdersHeaderProps {
    canModifyOrders: boolean
    showCreateForm: boolean
    setShowCreateForm: (v: boolean) => void
    activeTab: TabKey
    setActiveTab: (tab: TabKey) => void
    receivedOrdersCount: number
}

export function OrdersHeader({
    canModifyOrders,
    showCreateForm,
    setShowCreateForm,
    activeTab,
    setActiveTab,
    receivedOrdersCount,
}: OrdersHeaderProps) {
    return (
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-6">
            <div>
                <h1 className="text-2xl md:text-3xl font-bold text-gray-900 flex items-center gap-3">
                    <ShoppingCart className="text-primary-600" size={28} />
                    Orders Management
                </h1>
                <p className="text-gray-500 mt-1">
                    {canModifyOrders ? 'Create and manage your orders' : 'View order history (read-only)'}
                </p>
            </div>
            <div className="flex gap-3">
                {canModifyOrders && (
                    <>
                        {/* Received Orders Button */}
                        <button
                            onClick={() => setActiveTab('received_orders')}
                            className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-lg font-medium transition-colors border ${activeTab === 'received_orders'
                                ? 'bg-blue-600 text-white border-blue-600 hover:bg-blue-700'
                                : 'bg-white text-gray-700 border-gray-300 hover:bg-gray-50'
                                }`}
                        >
                            <div className="relative flex items-center">
                                <FilePlus size={18} className={activeTab === 'received_orders' ? 'text-white' : 'text-blue-600'} />
                                {receivedOrdersCount > 0 && (
                                    <span className="absolute -top-1 -right-1 w-2.5 h-2.5 bg-red-500 rounded-full border-2 border-white animate-pulse"></span>
                                )}
                            </div>
                            <span>Received Orders</span>
                            {receivedOrdersCount > 0 && (
                                <span className={`ml-1 px-1.5 py-0.5 rounded-full text-xs font-bold ${activeTab === 'received_orders'
                                    ? 'bg-blue-500 text-white'
                                    : 'bg-blue-100 text-blue-700'
                                    }`}>
                                    {receivedOrdersCount}
                                </span>
                            )}
                        </button>

                        <button
                            onClick={() => setShowCreateForm(!showCreateForm)}
                            className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-lg font-medium transition-colors ${showCreateForm
                                ? 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                                : 'bg-primary-600 text-white hover:bg-primary-700'
                                }`}
                        >
                            {showCreateForm ? (
                                <>
                                    <X size={18} />
                                    Cancel
                                </>
                            ) : (
                                <>
                                    <Plus size={18} />
                                    Create New Order
                                </>
                            )}
                        </button>
                    </>
                )}
            </div>
        </div>
    )
}
