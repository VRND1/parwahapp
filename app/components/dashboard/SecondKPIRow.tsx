'use client'

import { CreditCard, AlertTriangle, Users, Truck, TrendingUp, TrendingDown } from 'lucide-react'
import { clsx } from 'clsx'

export interface SecondKPIData {
  outstandingReceivables?: { value?: string; subtext?: string; trend?: 'up' | 'down' }
  lowStockSKUs?: { value?: string; subtext?: string; trend?: 'up' | 'down' }
  activeCustomers?: { value?: string; subtext?: string; trend?: 'up' | 'down' }
  dispatchesToday?: { value?: string; subtext?: string; trend?: 'up' | 'down' }
}

export default function SecondKPIRow({ data }: { data?: SecondKPIData }) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      {/* Outstanding Receivables */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm relative overflow-hidden p-5 flex flex-col" style={{ borderTop: '3px solid #0891b2' }}>
        <div className="flex items-center gap-3 mb-3">
          <div className="w-8 h-8 rounded-lg bg-teal-50 flex items-center justify-center text-teal-600">
            <CreditCard size={18} />
          </div>
          <div>
            <h3 className="text-xs font-semibold text-gray-400 uppercase tracking-wide flex items-center">
              Outstanding Receivables
              <span className="ml-2 text-[10px] font-bold bg-blue-100 text-blue-600 px-2 py-0.5 rounded-full">NEW</span>
            </h3>
          </div>
        </div>
        <div className="flex-1">
          <div className="flex items-end gap-2">
            <span className="text-2xl font-bold text-gray-900">{data?.outstandingReceivables?.value ?? <></>}</span>
            {data?.outstandingReceivables?.trend === 'up' && (
              <span className="flex items-center gap-1 text-xs font-semibold text-green-600 bg-green-50 px-2 py-0.5 rounded-full mb-1">
                <TrendingUp size={12} />
              </span>
            )}
            {data?.outstandingReceivables?.trend === 'down' && (
              <span className="flex items-center gap-1 text-xs font-semibold text-red-600 bg-red-50 px-2 py-0.5 rounded-full mb-1">
                <TrendingDown size={12} />
              </span>
            )}
          </div>
          <p className="text-sm text-gray-500 mt-1">{data?.outstandingReceivables?.subtext ?? <></>}</p>
        </div>
      </div>

      {/* Low Stock SKUs */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm relative overflow-hidden p-5 flex flex-col" style={{ borderTop: '3px solid #dc2626' }}>
        <div className="flex items-center gap-3 mb-3">
          <div className="w-8 h-8 rounded-lg bg-red-50 flex items-center justify-center text-red-600">
            <AlertTriangle size={18} />
          </div>
          <div>
            <h3 className="text-xs font-semibold text-gray-400 uppercase tracking-wide flex items-center">
              Low Stock SKUs
              <span className="ml-2 text-[10px] font-bold bg-blue-100 text-blue-600 px-2 py-0.5 rounded-full">NEW</span>
            </h3>
          </div>
        </div>
        <div className="flex-1">
          <div className="flex items-end gap-2">
            <span className="text-2xl font-bold text-gray-900">{data?.lowStockSKUs?.value ?? <></>}</span>
            {data?.lowStockSKUs?.trend === 'up' && (
              <span className="flex items-center gap-1 text-xs font-semibold text-green-600 bg-green-50 px-2 py-0.5 rounded-full mb-1">
                <TrendingUp size={12} />
              </span>
            )}
            {data?.lowStockSKUs?.trend === 'down' && (
              <span className="flex items-center gap-1 text-xs font-semibold text-red-600 bg-red-50 px-2 py-0.5 rounded-full mb-1">
                <TrendingDown size={12} />
              </span>
            )}
          </div>
          <p className="text-sm text-gray-500 mt-1">{data?.lowStockSKUs?.subtext ?? <></>}</p>
        </div>
      </div>

      {/* Active Customers */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm relative overflow-hidden p-5 flex flex-col" style={{ borderTop: '3px solid #2563eb' }}>
        <div className="flex items-center gap-3 mb-3">
          <div className="w-8 h-8 rounded-lg bg-blue-50 flex items-center justify-center text-blue-600">
            <Users size={18} />
          </div>
          <div>
            <h3 className="text-xs font-semibold text-gray-400 uppercase tracking-wide flex items-center">
              Active Customers
              <span className="ml-2 text-[10px] font-bold bg-blue-100 text-blue-600 px-2 py-0.5 rounded-full">NEW</span>
            </h3>
          </div>
        </div>
        <div className="flex-1">
          <div className="flex items-end gap-2">
            <span className="text-2xl font-bold text-gray-900">{data?.activeCustomers?.value ?? <></>}</span>
            {data?.activeCustomers?.trend === 'up' && (
              <span className="flex items-center gap-1 text-xs font-semibold text-green-600 bg-green-50 px-2 py-0.5 rounded-full mb-1">
                <TrendingUp size={12} />
              </span>
            )}
            {data?.activeCustomers?.trend === 'down' && (
              <span className="flex items-center gap-1 text-xs font-semibold text-red-600 bg-red-50 px-2 py-0.5 rounded-full mb-1">
                <TrendingDown size={12} />
              </span>
            )}
          </div>
          <p className="text-sm text-gray-500 mt-1">{data?.activeCustomers?.subtext ?? <></>}</p>
        </div>
      </div>

      {/* Dispatches Today */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm relative overflow-hidden p-5 flex flex-col" style={{ borderTop: '3px solid #059669' }}>
        <div className="flex items-center gap-3 mb-3">
          <div className="w-8 h-8 rounded-lg bg-green-50 flex items-center justify-center text-green-600">
            <Truck size={18} />
          </div>
          <div>
            <h3 className="text-xs font-semibold text-gray-400 uppercase tracking-wide flex items-center">
              Dispatches Today
              <span className="ml-2 text-[10px] font-bold bg-blue-100 text-blue-600 px-2 py-0.5 rounded-full">NEW</span>
            </h3>
          </div>
        </div>
        <div className="flex-1">
          <div className="flex items-end gap-2">
            <span className="text-2xl font-bold text-gray-900">{data?.dispatchesToday?.value ?? <></>}</span>
            {data?.dispatchesToday?.trend === 'up' && (
              <span className="flex items-center gap-1 text-xs font-semibold text-green-600 bg-green-50 px-2 py-0.5 rounded-full mb-1">
                <TrendingUp size={12} />
              </span>
            )}
            {data?.dispatchesToday?.trend === 'down' && (
              <span className="flex items-center gap-1 text-xs font-semibold text-red-600 bg-red-50 px-2 py-0.5 rounded-full mb-1">
                <TrendingDown size={12} />
              </span>
            )}
          </div>
          <p className="text-sm text-gray-500 mt-1">{data?.dispatchesToday?.subtext ?? <></>}</p>
        </div>
      </div>
    </div>
  )
}
