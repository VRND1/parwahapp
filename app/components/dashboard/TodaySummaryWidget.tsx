'use client'

import { clsx } from 'clsx'

export interface TodaySummaryData {
  revenueToday?: string
  ordersToday?: number
  dispatches?: number
  paymentsReceived?: string
}

export default function TodaySummaryWidget({ data }: { data?: TodaySummaryData }) {
  const currentDate = new Date().toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })
  
  return (
    <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5 flex flex-col h-full">
      <div className="mb-4">
        <h2 className="text-sm font-bold text-gray-900 flex items-center">
          Today's Summary
          <span className="ml-2 text-[10px] font-bold bg-blue-100 text-blue-600 px-2 py-0.5 rounded-full">NEW</span>
        </h2>
        <p className="text-xs text-gray-400 mt-0.5">{currentDate}</p>
      </div>

      <div className="grid grid-cols-2 gap-3 flex-1 flex-col justify-between">
        <div className="rounded-xl p-3 text-center bg-blue-50 text-blue-700 flex flex-col justify-center">
          <div className="font-bold text-2xl">{data?.revenueToday ?? <span></span>}</div>
          <div className="text-xs font-semibold mt-1">Revenue Today</div>
        </div>
        <div className="rounded-xl p-3 text-center bg-green-50 text-green-700 flex flex-col justify-center">
          <div className="font-bold text-2xl">{data?.ordersToday ?? <span></span>}</div>
          <div className="text-xs font-semibold mt-1">Orders Today</div>
        </div>
        <div className="rounded-xl p-3 text-center bg-orange-50 text-orange-700 flex flex-col justify-center">
          <div className="font-bold text-2xl">{data?.dispatches ?? <span></span>}</div>
          <div className="text-xs font-semibold mt-1">Dispatches</div>
        </div>
        <div className="rounded-xl p-3 text-center bg-purple-50 text-purple-700 flex flex-col justify-center">
          <div className="font-bold text-2xl">{data?.paymentsReceived ?? <span></span>}</div>
          <div className="text-xs font-semibold mt-1">Payments Recv.</div>
        </div>
      </div>
    </div>
  )
}
