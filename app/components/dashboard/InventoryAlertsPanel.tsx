'use client'

import { clsx } from 'clsx'
import { ArrowRight, PackageOpen } from 'lucide-react'
import Link from 'next/link'

export interface InventoryAlert {
  id: string
  type: 'critical' | 'warning' | 'info'
  title?: string
  subtitle?: string
  actionLabel?: 'Reorder' | 'Review'
}

export interface InventoryAlertsPanelData {
  totalAlerts?: number
  alerts?: InventoryAlert[]
}

export default function InventoryAlertsPanel({ data }: { data?: InventoryAlertsPanelData }) {
  return (
    <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5 flex flex-col h-full">
      <div className="flex items-center justify-between mb-4 flex-wrap gap-2">
        <div>
          <h2 className="text-sm font-bold text-gray-900 flex items-center">
            Inventory Alerts
            <span className="ml-2 text-[10px] font-bold bg-blue-100 text-blue-600 px-2 py-0.5 rounded-full">NEW</span>
          </h2>
          <p className="text-xs text-gray-400 mt-0.5">Stock & reorder signals</p>
        </div>
        
        <div className="flex items-center gap-3">
          {data?.totalAlerts !== undefined && data.totalAlerts > 0 && (
            <div className="text-sm font-semibold text-red-500">{data.totalAlerts} alerts</div>
          )}
          <Link href="/inventory" className="text-sm font-semibold text-blue-600 hover:text-blue-700 flex items-center gap-1 transition-colors">
            View all <ArrowRight size={14} />
          </Link>
        </div>
      </div>

      <div className="flex-1">
        {(data?.alerts ?? []).map(alert => (
          <div key={alert.id} className={clsx(
            "rounded-xl px-3 py-2.5 mb-2 flex items-start gap-3",
            alert.type === 'critical' && "bg-red-50",
            alert.type === 'warning' && "bg-orange-50",
            alert.type === 'info' && "bg-blue-50"
          )}>
            <div className={clsx(
              "w-2 h-2 rounded-full mt-1.5 flex-shrink-0",
              alert.type === 'critical' && "bg-red-500",
              alert.type === 'warning' && "bg-orange-500",
              alert.type === 'info' && "bg-blue-500"
            )}></div>
            <div>
              <div className={clsx(
                "text-sm font-medium",
                alert.type === 'critical' && "text-red-700",
                alert.type === 'warning' && "text-orange-700",
                alert.type === 'info' && "text-blue-700"
              )}>{alert.title ?? <></>}</div>
              <div className="text-xs text-gray-500 mt-0.5">{alert.subtitle ?? <></>}</div>
            </div>
          </div>
        ))}
        
        {data?.alerts && data.alerts.length === 0 && (
          <div className="flex flex-col items-center justify-center h-full text-gray-400 py-6">
            <PackageOpen size={28} className="mb-2 opacity-50" />
            <p className="text-xs">Inventory is healthy</p>
          </div>
        )}
      </div>
    </div>
  )
}
