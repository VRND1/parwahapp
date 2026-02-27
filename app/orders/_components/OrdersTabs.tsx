'use client'

import React, { RefObject } from 'react'
import { ShoppingCart, CheckCircle, Trash2 } from 'lucide-react'

type TabKey = 'orders' | 'received_orders' | 'accepted_orders' | 'recyclebin'

interface OrdersTabsProps {
    activeTab: TabKey
    setActiveTab: (tab: TabKey) => void
    filteredOrdersCount: number
    acceptedOrdersCount: number
    deletedOrdersCount: number
    tabContainerRef: RefObject<HTMLDivElement | null>
    tabRefs: React.MutableRefObject<Record<string, HTMLButtonElement | null>>
    sliderStyle: { left: number; width: number }
}

export function OrdersTabs({
    activeTab,
    setActiveTab,
    filteredOrdersCount,
    acceptedOrdersCount,
    deletedOrdersCount,
    tabContainerRef,
    tabRefs,
    sliderStyle,
}: OrdersTabsProps) {
    return (
        <div ref={tabContainerRef} className="relative flex items-center gap-1 mb-4 p-1 bg-gray-100 rounded-xl w-fit">
            {/* Sliding indicator */}
            <div
                className="absolute top-1 bottom-1 bg-white rounded-lg shadow-md transition-all duration-300 ease-in-out"
                style={{ left: sliderStyle.left, width: sliderStyle.width }}
            />
            <button
                ref={(el) => { tabRefs.current['orders'] = el }}
                onClick={() => setActiveTab('orders')}
                className={`relative z-10 flex items-center gap-2 px-5 py-2.5 rounded-lg text-sm font-semibold transition-colors duration-200 ${activeTab === 'orders'
                    ? 'text-primary-700'
                    : 'text-gray-500 hover:text-gray-700'
                    }`}
            >
                <ShoppingCart size={16} />
                Orders List
                <span className={`px-2 py-0.5 rounded-full text-xs font-bold transition-colors duration-200 ${activeTab === 'orders'
                    ? 'bg-primary-100 text-primary-700'
                    : 'bg-gray-200 text-gray-600'
                    }`}>{filteredOrdersCount}</span>
            </button>
            <button
                ref={(el) => { tabRefs.current['accepted_orders'] = el }}
                onClick={() => setActiveTab('accepted_orders')}
                className={`relative z-10 flex items-center gap-2 px-5 py-2.5 rounded-lg text-sm font-semibold transition-colors duration-200 ${activeTab === 'accepted_orders'
                    ? 'text-green-700'
                    : 'text-gray-500 hover:text-gray-700'
                    }`}
            >
                <CheckCircle size={16} />
                Accepted Orders
                {acceptedOrdersCount > 0 && (
                    <span className={`px-2 py-0.5 rounded-full text-xs font-bold transition-colors duration-200 ${activeTab === 'accepted_orders'
                        ? 'bg-green-100 text-green-700'
                        : 'bg-gray-200 text-gray-600'
                        }`}>{acceptedOrdersCount}</span>
                )}
            </button>

            <button
                ref={(el) => { tabRefs.current['recyclebin'] = el }}
                onClick={() => setActiveTab('recyclebin')}
                className={`relative z-10 flex items-center gap-2 px-5 py-2.5 rounded-lg text-sm font-semibold transition-colors duration-200 ${activeTab === 'recyclebin'
                    ? 'text-red-600'
                    : 'text-gray-500 hover:text-gray-700'
                    }`}
            >
                <Trash2 size={16} />
                Recycle Bin
                {deletedOrdersCount > 0 && (
                    <span className={`px-2 py-0.5 rounded-full text-xs font-bold transition-colors duration-200 ${activeTab === 'recyclebin'
                        ? 'bg-red-100 text-red-700'
                        : 'bg-gray-200 text-gray-600'
                        }`}>{deletedOrdersCount}</span>
                )}
            </button>
        </div>
    )
}
