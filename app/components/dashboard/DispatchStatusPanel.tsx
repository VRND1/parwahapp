'use client'

import { useState } from 'react'
import { clsx } from 'clsx'
import { ArrowRight, ArrowLeft, Clock, Truck } from 'lucide-react'
import Link from 'next/link'

export interface DispatchSummary {
  pendingCount?: number
  deliveredCount?: number
}

export interface DispatchItem {
  id: string
  customer?: string
  route?: string
  status?: 'Transit' | 'Delivered' | 'Pending'
  direction?: 'outbound' | 'inbound' | 'pending'
}

export interface DispatchStatusData {
  summary?: DispatchSummary
  items?: {
      pending: DispatchItem[]
      delivered: DispatchItem[]
  }
}

export default function DispatchStatusPanel({ data }: { data?: DispatchStatusData }) {
  const [activeTab, setActiveTab] = useState<'pending' | 'delivered'>('pending')
  const itemsToDisplay = data?.items?.[activeTab] ?? []

  return (
    <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5 flex flex-col h-full">
      <div className="flex items-center justify-between mb-4 flex-wrap gap-2">
        <div>
          <h2 className="text-sm font-bold text-gray-900 flex items-center">
            Dispatch Status
            <span className="ml-2 text-[10px] font-bold bg-blue-100 text-blue-600 px-2 py-0.5 rounded-full">NEW</span>
          </h2>
          <p className="text-xs text-gray-400 mt-0.5">Today's movements</p>
        </div>
        <Link href="/reports/dispatch" className="text-sm font-semibold text-blue-600 hover:text-blue-700 flex items-center gap-1 transition-colors">
          View all <ArrowRight size={14} />
        </Link>
      </div>

      <div className="grid grid-cols-2 gap-2 mb-4 text-center">
        <button 
            onClick={() => setActiveTab('pending')}
            className={clsx(
                "rounded-xl p-3 transition-colors",
                activeTab === 'pending' ? "bg-orange-50 text-orange-600 ring-1 ring-orange-200" : "bg-gray-50 text-gray-500 hover:bg-orange-50/50 hover:text-orange-600"
            )}
        >
          <div className="text-sm font-bold">{data?.summary?.pendingCount ?? 0}</div>
          <div className="text-xs mt-1">Dispatch Needed</div>
        </button>
        <button 
            onClick={() => setActiveTab('delivered')}
            className={clsx(
                "rounded-xl p-3 transition-colors",
                activeTab === 'delivered' ? "bg-green-50 text-green-600 ring-1 ring-green-200" : "bg-gray-50 text-gray-500 hover:bg-green-50/50 hover:text-green-600"
            )}
        >
          <div className="text-sm font-bold">{data?.summary?.deliveredCount ?? 0}</div>
          <div className="text-xs mt-1">Delivered</div>
        </button>
      </div>

      <div className="flex-1">
        {itemsToDisplay.map(item => (
          <div key={item.id} className="flex items-center gap-3 py-2.5 border-b border-gray-50 last:border-0">
            <div className={clsx(
              "w-8 h-8 rounded-lg flex items-center justify-center shrink-0",
              item.direction === 'outbound' && "bg-blue-50 text-blue-600",
              item.direction === 'inbound' && "bg-green-50 text-green-600",
              item.direction === 'pending' && "bg-orange-50 text-orange-600"
            )}>
              {item.direction === 'outbound' && <ArrowRight size={16} />}
              {item.direction === 'inbound' && <ArrowLeft size={16} />}
              {item.direction === 'pending' && <Clock size={16} />}
            </div>
            <div className="flex-1 min-w-0">
              <div className="text-sm font-semibold text-gray-900 truncate">
                {item.id} • {item.customer ?? <></>}
              </div>
              <div className="text-xs text-gray-400 mt-0.5 truncate">{item.route ?? <></>}</div>
            </div>
            <div className="shrink-0">
              {item.status === 'Transit' && <span className="px-2 py-0.5 rounded bg-blue-50 text-blue-600 text-[10px] font-semibold">Transit</span>}
              {item.status === 'Delivered' && <span className="px-2 py-0.5 rounded bg-green-50 text-green-600 text-[10px] font-semibold">Delivered</span>}
              {item.status === 'Pending' && <span className="px-2 py-0.5 rounded bg-orange-50 text-orange-600 text-[10px] font-semibold">Pending</span>}
            </div>
          </div>
        ))}

        {itemsToDisplay.length === 0 && (
          <div className="flex flex-col items-center justify-center h-full text-gray-400 py-6">
            <Truck size={28} className="mb-2 opacity-50" />
            <p className="text-xs text-center">
                {activeTab === 'pending' ? "No orders need dispatching" : "No recent deliveries"}
            </p>
          </div>
        )}
      </div>
    </div>
  )
}
