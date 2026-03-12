'use client'

import { clsx } from 'clsx'
import { ArrowRight, Receipt } from 'lucide-react'
import Link from 'next/link'

export interface PaymentRecord {
  id: string
  amount?: string
  customerName?: string
  date?: string
  method?: 'NEFT' | 'UPI' | 'Cheque' | 'Cash'
}

export interface RecentPaymentsData {
  payments?: PaymentRecord[]
}

export default function RecentPaymentsWidget({ data }: { data?: RecentPaymentsData }) {
  return (
    <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5 flex flex-col h-full mt-4">
      <div className="flex items-center justify-between mb-4 flex-wrap gap-2">
        <div>
          <h2 className="text-sm font-bold text-gray-900 flex items-center">
            Recent Payments
            <span className="ml-2 text-[10px] font-bold bg-blue-100 text-blue-600 px-2 py-0.5 rounded-full">NEW</span>
          </h2>
          <p className="text-xs text-gray-400 mt-0.5">Received last 7 days</p>
        </div>
        <Link href="/reports/payments" className="text-sm font-semibold text-blue-600 hover:text-blue-700 flex items-center gap-1 transition-colors">
          View all <ArrowRight size={14} />
        </Link>
      </div>

      <div className="flex-1 flex flex-col justify-between">
        {(data?.payments ?? []).map((payment, i) => (
          <div key={payment.id} className="flex justify-between items-center py-2.5 border-b border-gray-50 last:border-0">
            <div>
              <div className="text-sm font-bold text-green-600">{payment.amount ?? <></>}</div>
              <div className="text-xs text-gray-400 mt-0.5">{payment.date ?? <></>}</div>
            </div>
            <div className="text-right">
              <div className="text-sm font-semibold text-gray-900">{payment.customerName ?? <></>}</div>
              {payment.method && (
                <div className="inline-block mt-0.5 text-xs font-semibold px-2 py-0.5 rounded-full bg-blue-50 text-blue-600 capitalize">
                  {payment.method}
                </div>
              )}
            </div>
          </div>
        ))}

        {data?.payments && data.payments.length === 0 && (
          <div className="flex flex-col items-center justify-center h-full text-gray-400 py-6">
            <Receipt size={28} className="mb-2 opacity-50" />
            <p className="text-xs">No recent payments</p>
          </div>
        )}
      </div>
    </div>
  )
}
