'use client'

import { clsx } from 'clsx'
import { ArrowRight } from 'lucide-react'
import Link from 'next/link'

export interface AgingBucket {
  label: string
  value?: string
  colorClass: string
}

export interface ReceivableCustomer {
  name: string
  daysLabel?: string
  amount?: string
  status?: 'Overdue' | 'Due Soon' | 'On Track'
}

export interface ReceivablesPanelData {
  buckets?: AgingBucket[]
  customers?: ReceivableCustomer[]
}

export default function ReceivablesPanel({ data }: { data?: ReceivablesPanelData }) {
  return (
    <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5 flex flex-col h-full">
      <div className="flex items-center justify-between mb-4 flex-wrap gap-2">
        <div>
          <h2 className="text-sm font-bold text-gray-900 flex items-center">
            Outstanding Receivables
            <span className="ml-2 text-[10px] font-bold bg-blue-100 text-blue-600 px-2 py-0.5 rounded-full">NEW</span>
          </h2>
          <p className="text-xs text-gray-400 mt-0.5">Aging summary</p>
        </div>
        <Link href="/reports/receivables/outstanding" className="text-sm font-semibold text-blue-600 hover:text-blue-700 flex items-center gap-1 transition-colors">
          View all <ArrowRight size={14} />
        </Link>
      </div>

      <div className="grid grid-cols-3 gap-2 mb-4">
        {(data?.buckets ?? []).map((bucket, i) => (
          <div key={i} className={clsx("rounded-xl p-3 text-center", bucket.colorClass)}>
            <div className="text-sm font-bold">{bucket.value ?? <></>}</div>
            <div className="text-xs mt-1">{bucket.label}</div>
          </div>
        ))}
      </div>

      <div className="flex-1">
        {(data?.customers ?? []).map((customer, i) => (
          <div key={i} className="flex justify-between items-center py-2.5 border-b border-gray-50 last:border-0">
            <div>
              <div className="font-semibold text-sm text-gray-900">{customer.name}</div>
              <div className="text-xs text-gray-400 mt-0.5">{customer.daysLabel ?? <></>}</div>
            </div>
            <div className="text-right">
              <div className="font-bold text-sm text-gray-900">{customer.amount ?? <></>}</div>
              {customer.status === 'Overdue' && (
                <div className="inline-block mt-0.5 px-2 py-0.5 rounded bg-red-50 text-red-600 text-[10px] font-semibold">Overdue</div>
              )}
              {customer.status === 'Due Soon' && (
                <div className="inline-block mt-0.5 px-2 py-0.5 rounded bg-orange-50 text-orange-600 text-[10px] font-semibold">Due Soon</div>
              )}
              {customer.status === 'On Track' && (
                <div className="inline-block mt-0.5 px-2 py-0.5 rounded bg-green-50 text-green-600 text-[10px] font-semibold">On Track</div>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
