'use client'

import { useState } from 'react'
import { clsx } from 'clsx'
import { PieChart, Pie, Cell } from 'recharts'

export interface CustomerSegment {
  name: string
  value?: number
  color: string
  tailwindBg: string
}

export interface CustomerInsightsData {
  totalActive?: number
  newThisMonth?: number
  atRisk?: number
  segments?: CustomerSegment[]
}

export default function CustomerInsightsWidget({ data }: { data?: CustomerInsightsData }) {
  const [activeIndex, setActiveIndex] = useState(-1)

  const onPieEnter = (_: any, index: number) => {
    setActiveIndex(index)
  }

  const onPieLeave = () => {
    setActiveIndex(-1)
  }

  return (
    <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5 flex flex-col h-full">
      <div className="mb-4">
        <h2 className="text-sm font-bold text-gray-900 flex items-center">
          Customer Insights
          <span className="ml-2 text-[10px] font-bold bg-blue-100 text-blue-600 px-2 py-0.5 rounded-full">NEW</span>
        </h2>
        <p className="text-xs text-gray-400 mt-0.5">This month</p>
      </div>

      <div className="grid grid-cols-3 gap-2 mb-4">
        <div className="bg-gray-50/80 rounded-xl p-3 flex flex-col items-center justify-center">
          <div className="text-xl font-bold text-blue-600">{data?.totalActive ?? <></>}</div>
          <div className="text-xs text-gray-500 mt-1 uppercase tracking-wide">Total Active</div>
        </div>
        <div className="bg-gray-50/80 rounded-xl p-3 flex flex-col items-center justify-center">
          <div className="text-xl font-bold text-green-600">{data?.newThisMonth ?? <></>}</div>
          <div className="text-xs text-gray-500 mt-1 uppercase tracking-wide">New This Month</div>
        </div>
        <div className="bg-gray-50/80 rounded-xl p-3 flex flex-col items-center justify-center">
          <div className="text-xl font-bold text-orange-600">{data?.atRisk ?? <></>}</div>
          <div className="text-xs text-gray-500 mt-1 uppercase tracking-wide">At Risk</div>
        </div>
      </div>

      <div className="flex gap-4 items-center mt-2 flex-wrap sm:flex-nowrap">
        <div className="relative w-[150px] h-[150px] shrink-0 mx-auto sm:mx-0">
          <PieChart width={150} height={150}>
            <Pie
              data={data?.segments ?? []}
              dataKey="value"
              innerRadius={50}
              outerRadius={70}
              paddingAngle={2}
              cornerRadius={10}
              stroke="none"
              onMouseEnter={onPieEnter}
              onMouseLeave={onPieLeave}
            >
              {(data?.segments ?? []).map((seg, i) => (
                <Cell 
                  key={i} 
                  fill={seg.color} 
                  style={{
                    transformOrigin: '75px 75px',
                    transform: activeIndex === i ? 'scale(1.08)' : 'scale(1)',
                    transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
                    cursor: 'pointer',
                    outline: 'none',
                    filter: activeIndex === i ? `drop-shadow(0px 4px 8px ${seg.color}66)` : 'none',
                    zIndex: activeIndex === i ? 10 : 0
                  }}
                />
              ))}
            </Pie>
          </PieChart>
          <div className="absolute inset-0 flex items-center justify-center flex-col pointer-events-none">
            <span className="text-2xl font-black text-gray-900 leading-tight">{data?.totalActive ?? <></>}</span>
            <span className="text-xs text-gray-400 font-medium leading-none">Customers</span>
          </div>
        </div>
        <div className="flex-1 flex flex-col gap-3 justify-center min-w-[140px]">
          {(data?.segments ?? []).map((seg, i) => (
            <div key={i} className="flex flex-col">
              <div className="flex items-center gap-3">
                <div className={clsx("w-3 h-3 rounded-md", seg.tailwindBg)}></div>
                <span className="text-sm font-medium text-gray-600 leading-none tracking-wide">{seg.name}</span>
                <span className="ml-auto text-sm font-bold leading-none text-gray-900">{seg.value ?? <></>}</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
