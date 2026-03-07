'use client'

import { useEffect, useState, useCallback, useRef, useMemo } from 'react'
import { useRouter } from 'next/navigation'
import { useAuth, signOut, isSupabaseConfigured } from '@/lib/auth'
import { ModernLoader } from '../components/ModernLoader'

import { supabase } from '@/lib/supabase'
import { Sidebar } from '../components/dashboard/Sidebar'
import { Header } from '../components/dashboard/Header'
import { StockBreakdownModal } from '../components/dashboard/StockBreakdownModal'
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from 'recharts'
import {
  ShoppingCart,
  TrendingUp,
  TrendingDown,
  Clock,
  Package,
  AlertCircle,
  RefreshCw,
  Users,
  FileText,
  BarChart3,
  ArrowUpRight,
  ArrowDownRight,
  Zap,
  ChevronRight,
  Truck,
  CreditCard,
  Layers,
  IndianRupee
} from 'lucide-react'

// ─── Types ───────────────────────────────────────────────────────────────────

interface DashboardKPIs {
  totalOrders: number
  ordersChangePct: number
  totalRevenue: number
  revenueChangePct: number
  pendingOrders: number
  stockValue: number
}

interface SalesPoint {
  period: string
  revenue: number
  orders: number
}

interface TopProduct {
  product_id: string
  sku: string
  product_name: string
  qty_sold: number
  revenue: number
}

interface RecentOrder {
  order_number: string
  customer_name: string
  created_at: string
  status: string
  dispatch_status: string
  total_amount: number
}

interface DashboardData {
  kpis: DashboardKPIs
  salesSeries: SalesPoint[]
  topProducts: TopProduct[]
  recentOrders: RecentOrder[]
}

type RangeType = '7d' | '30d' | '12m'

// ─── Helpers ─────────────────────────────────────────────────────────────────

function formatINR(value: number): string {
  if (value >= 10000000) return `₹${(value / 10000000).toFixed(2)}Cr`
  if (value >= 100000) return `₹${(value / 100000).toFixed(2)}L`
  if (value >= 1000) return `₹${(value / 1000).toFixed(1)}K`
  return `₹${value.toLocaleString('en-IN')}`
}

function formatINRFull(value: number): string {
  return `₹${value.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`
}

function formatRelativeTime(timestamp: string): string {
  const date = new Date(timestamp)
  const now = new Date()
  const diffMs = now.getTime() - date.getTime()
  const diffMins = Math.floor(diffMs / 60000)
  const diffHours = Math.floor(diffMs / 3600000)
  const diffDays = Math.floor(diffMs / 86400000)

  if (diffMins < 1) return 'Just now'
  if (diffMins < 60) return `${diffMins}m ago`
  if (diffHours < 24) return `${diffHours}h ago`
  if (diffDays < 7) return `${diffDays}d ago`
  return date.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })
}

function getStatusColor(status: string): string {
  switch (status) {
    case 'completed': return 'bg-emerald-100 text-emerald-700  '
    case 'dispatched': return 'bg-purple-100 text-purple-700  '
    case 'processing': return 'bg-blue-100 text-blue-700  '
    case 'pending': case 'draft': case 'submitted': case 'new':
      return 'bg-amber-100 text-amber-700  '
    case 'cancelled': return 'bg-red-100 text-red-700  '
    default: return 'bg-slate-100 text-slate-700  '
  }
}

// ─── Recharts-based Sales Performance Chart ──────────────────────────────────

function formatYAxisINR(value: number): string {
  if (value >= 10000000) return `₹${(value / 10000000).toFixed(1)}Cr`
  if (value >= 100000) return `₹${(value / 100000).toFixed(1)}L`
  if (value >= 1000) return `₹${(value / 1000).toFixed(1)}K`
  if (value === 0) return '₹0'
  return `₹${value.toLocaleString('en-IN')}`
}

function CustomRevenueTooltip({ active, payload, label }: any) {
  if (!active || !payload || !payload.length) return null
  const value = payload[0]?.value ?? 0
  return (
    <div className="bg-white border border-gray-200 rounded-xl shadow-xl px-4 py-3 min-w-[160px]">
      <p className="text-xs font-semibold text-gray-500 mb-1">{label}</p>
      <p className="text-base font-bold text-gray-900">
        ₹{value.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
      </p>
    </div>
  )
}

function CustomOrdersTooltip({ active, payload, label }: any) {
  if (!active || !payload || !payload.length) return null
  const value = payload[0]?.value ?? 0
  return (
    <div className="bg-white border border-gray-200 rounded-xl shadow-xl px-4 py-3 min-w-[140px]">
      <p className="text-xs font-semibold text-gray-500 mb-1">{label}</p>
      <p className="text-base font-bold text-gray-900">
        {value} {value === 1 ? 'order' : 'orders'}
      </p>
    </div>
  )
}

function SalesPerformanceChart({ data, metric }: { data: SalesPoint[]; metric: 'revenue' | 'orders'; }) {
  // Check if data is empty or all zeros
  const hasActivity = useMemo(() => {
    if (!data || data.length === 0) return false
    if (metric === 'revenue') return data.some(d => d.revenue > 0)
    return data.some(d => d.orders > 0)
  }, [data, metric])

  if (!data || data.length === 0 || !hasActivity) {
    return (
      <div className="flex flex-col items-center justify-center h-72 text-gray-400">
        <div className="w-16 h-16 rounded-2xl bg-gray-100 flex items-center justify-center mb-3">
          <BarChart3 size={24} className="opacity-40" />
        </div>
        <p className="text-sm font-medium">No activity in selected range</p>
        <p className="text-xs mt-1 opacity-60">Try a wider date range to see data</p>
      </div>
    )
  }

  // Determine tick interval for x-axis based on point count
  const tickInterval = data.length <= 8 ? 0 : data.length <= 15 ? 2 : data.length <= 31 ? 4 : 'preserveStartEnd'

  const gridColor = 'rgba(0,0,0,0.05)'
  const axisTickColor = '#94a3b8'

  if (metric === 'revenue') {
    const maxRevenue = Math.max(...data.map(d => d.revenue), 1)
    // Add 15% headroom for visual appeal
    const yDomainMax = Math.ceil(maxRevenue * 1.15)

    return (
      <ResponsiveContainer width="100%" height={288}>
        <AreaChart data={data} margin={{ top: 10, right: 10, left: -10, bottom: 0 }}>
          <defs>
            <linearGradient id="revenueGradient" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#0ea5e9" stopOpacity={0.25} />
              <stop offset="50%" stopColor="#0ea5e9" stopOpacity={0.08} />
              <stop offset="100%" stopColor="#0ea5e9" stopOpacity={0.01} />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 6" vertical={false} stroke={gridColor} />
          <XAxis
            dataKey="period"
            axisLine={false}
            tickLine={false}
            tick={{ fontSize: 11, fill: axisTickColor, fontWeight: 500 }}
            interval={tickInterval as any}
            dy={8}
          />
          <YAxis
            axisLine={false}
            tickLine={false}
            tickFormatter={formatYAxisINR}
            tick={{ fontSize: 11, fill: axisTickColor, fontWeight: 500 }}
            domain={[0, yDomainMax]}
            width={58}
            tickCount={5}
          />
          <Tooltip
            content={<CustomRevenueTooltip />}
            cursor={{ stroke: '#cbd5e1', strokeWidth: 1, strokeDasharray: '4 4' }}
          />
          <Area
            type="monotone"
            dataKey="revenue"
            stroke="#0ea5e9"
            strokeWidth={2.5}
            fill="url(#revenueGradient)"
            dot={false}
            activeDot={{ r: 5, fill: '#0ea5e9', stroke: '#fff', strokeWidth: 2.5 }}
          />
        </AreaChart>
      </ResponsiveContainer>
    )
  }

  // Orders — Bar Chart
  const maxOrders = Math.max(...data.map(d => d.orders), 1)
  const yDomainMaxOrders = maxOrders + Math.max(1, Math.ceil(maxOrders * 0.2))

  return (
    <ResponsiveContainer width="100%" height={288}>
      <BarChart data={data} margin={{ top: 10, right: 10, left: -10, bottom: 0 }} barCategoryGap="20%">
        <defs>
          <linearGradient id="ordersBarGradient" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#8b5cf6" stopOpacity={0.9} />
            <stop offset="100%" stopColor="#7c3aed" stopOpacity={0.7} />
          </linearGradient>
        </defs>
        <CartesianGrid strokeDasharray="3 6" vertical={false} stroke={gridColor} />
        <XAxis
          dataKey="period"
          axisLine={false}
          tickLine={false}
          tick={{ fontSize: 11, fill: axisTickColor, fontWeight: 500 }}
          interval={tickInterval as any}
          dy={8}
        />
        <YAxis
          axisLine={false}
          tickLine={false}
          tick={{ fontSize: 11, fill: axisTickColor, fontWeight: 500 }}
          domain={[0, yDomainMaxOrders]}
          width={40}
          tickCount={5}
          allowDecimals={false}
        />
        <Tooltip
          content={<CustomOrdersTooltip />}
          cursor={{ fill: 'rgba(0,0,0,0.03)', radius: 6 }}
        />
        <Bar
          dataKey="orders"
          fill="url(#ordersBarGradient)"
          radius={[6, 6, 0, 0]}
          maxBarSize={48}
        />
      </BarChart>
    </ResponsiveContainer>
  )
}

// ─── Main Component ──────────────────────────────────────────────────────────

export default function DashboardPage() {
  const { user, profile, loading: authLoading, error: authError } = useAuth()

  const router = useRouter()
  const [mounted, setMounted] = useState(false)
  const [isSidebarOpen, setIsSidebarOpen] = useState(false)

  // Dashboard data state
  const [data, setData] = useState<DashboardData | null>(null)
  const [dataLoading, setDataLoading] = useState(true)
  const [dataError, setDataError] = useState<string | null>(null)
  const [selectedRange, setSelectedRange] = useState<RangeType>('30d')
  const [chartMetric, setChartMetric] = useState<'revenue' | 'orders'>('revenue')
  const [refreshing, setRefreshing] = useState(false)
  const lastFetchRange = useRef<string | null>(null)

  // Stock Modal State
  const [isStockModalOpen, setIsStockModalOpen] = useState(false)
  const [stockBreakdownData, setStockBreakdownData] = useState<any[]>([])
  const [stockBreakdownLoading, setStockBreakdownLoading] = useState(false)
  const [stockBreakdownError, setStockBreakdownError] = useState<string | null>(null)

  const fetchStockBreakdown = useCallback(async (forceRefresh = false) => {
    setIsStockModalOpen(true)
    if (!forceRefresh && stockBreakdownData.length > 0) return // Return cached data
    if (!forceRefresh) setStockBreakdownLoading(true)
    setStockBreakdownError(null)
    try {
      const session = supabase ? await supabase.auth.getSession() : null
      const accessToken = session?.data?.session?.access_token
      const res = await fetch(`/api/admin/dashboard/stock-breakdown?_t=${Date.now()}`, {
        headers: accessToken ? { 'Authorization': `Bearer ${accessToken}` } : {},
        cache: 'no-store'
      })
      if (!res.ok) throw new Error('Failed to load stock breakdown')
      const json = await res.json()
      setStockBreakdownData(json.breakdown || [])
    } catch (err: any) {
      setStockBreakdownError(err.message || 'Failed to load stock breakdown')
    } finally {
      if (!forceRefresh) setStockBreakdownLoading(false)
    }
  }, [stockBreakdownData.length])

  // ─── Fetch Dashboard Data ────────────────────────────────────────────
  const fetchDashboardData = useCallback(async (range: RangeType, isRefresh = false) => {
    if (isRefresh) setRefreshing(true)
    else setDataLoading(true)
    setDataError(null)

    try {
      const session = supabase ? await supabase.auth.getSession() : null
      const accessToken = session?.data?.session?.access_token

      const res = await fetch(`/api/admin/dashboard/summary?range=${range}&_t=${Date.now()}`, {
        headers: accessToken ? { 'Authorization': `Bearer ${accessToken}` } : {},
        cache: 'no-store'
      })

      if (!res.ok) {
        const err = await res.json().catch(() => ({ error: 'Unknown error' }))
        throw new Error(err.error || `HTTP ${res.status}`)
      }

      const json = await res.json()
      setData(json)
      lastFetchRange.current = range
    } catch (err: any) {
      console.error('Dashboard fetch error:', err)
      setDataError(err.message || 'Failed to load dashboard data')
    } finally {
      setDataLoading(false)
      setRefreshing(false)
    }
  }, [])

  // ─── Effects ─────────────────────────────────────────────────────────
  useEffect(() => {
    setMounted(true)
    if (!authLoading && !authError && !user) {
      router.push('/login')
      return
    }
    if (!authLoading && profile && profile.status === 'inactive') {
      signOut().then(() => router.push('/login?error=inactive'))
      return
    }
    if (!authLoading && user && profile && (profile as any).must_set_password === true) {
      router.replace('/set-password')
      return
    }
  }, [user, profile, authLoading, authError, router])

  // Fetch when user is authenticated
  useEffect(() => {
    if (user && profile && mounted && lastFetchRange.current !== selectedRange) {
      fetchDashboardData(selectedRange)
    }
  }, [user, profile, mounted, selectedRange, fetchDashboardData])

  const handleSignOut = async () => {
    await signOut()
    router.push('/login')
  }

  const handleRefresh = useCallback(() => {
    lastFetchRange.current = null
    fetchDashboardData(selectedRange, true)

    // Also silently refresh the stock modal if it's currently open
    // We check state within the effect below using refs or we just re-fetch unconditionally 
    // but the `forceRefresh` flag prevents blocking the UI with loaders
    if (isStockModalOpen) {
      fetchStockBreakdown(true)
    }
  }, [selectedRange, fetchDashboardData, isStockModalOpen, fetchStockBreakdown])

  // Use a ref to store the latest handleRefresh to avoid re-subscribing 
  // to Supabase channels on every render/state change.
  const handleRefreshRef = useRef(handleRefresh)
  useEffect(() => {
    handleRefreshRef.current = handleRefresh
  }, [handleRefresh])

  // Real-time Database Subscription for Live Updates
  useEffect(() => {
    if (!user || !supabase) return

    const triggerUpdate = () => {
      if (process.env.NODE_ENV !== 'production') console.log('[Dashboard] Real-time event received, refreshing data')
      handleRefreshRef.current()
    }

    const channel = supabase.channel('dashboard-realtime-updates')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'orders' }, triggerUpdate)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'order_items' }, triggerUpdate)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'inventory_items' }, triggerUpdate)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'inventory_transactions' }, triggerUpdate)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'order_dispatches' }, triggerUpdate)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'invoices' }, triggerUpdate)
      .subscribe()

    return () => {
      supabase.removeChannel(channel)
    }
  }, [user]) // Empty dependency array or just 'user' to run once per user session

  const handleRangeChange = (range: RangeType) => {
    setSelectedRange(range)
    lastFetchRange.current = null // Force refetch
  }

  // ─── Loading state ───────────────────────────────────────────────────
  if (!mounted || authLoading || dataLoading) {
    return <ModernLoader label="Loading dashboard..." />
  }

  // Error states
  if (!isSupabaseConfigured() || authError) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 p-4">
        <div className="max-w-md w-full bg-white rounded-2xl shadow-xl p-8 text-center border border-gray-100">
          <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <AlertCircle className="text-red-600" size={32} />
          </div>
          <h1 className="text-xl font-bold text-gray-900 mb-2">
            {authError ? 'Authentication Error' : 'Configuration Required'}
          </h1>
          <p className="text-gray-500 mb-6 text-sm">
            {authError || 'Supabase is not configured. Please check your .env file.'}
          </p>
          <button
            onClick={() => router.push('/login')}
            className="btn btn-primary w-full py-2.5 rounded-xl"
          >
            Back to Login
          </button>
        </div>
      </div>
    )
  }

  if (!user) return null

  const kpis = data?.kpis
  const salesSeries = data?.salesSeries || []
  const topProducts = data?.topProducts || []
  const recentOrders = data?.recentOrders || []

  const rangeLabel = selectedRange === '7d' ? 'Last 7 Days' : selectedRange === '12m' ? 'Last 12 Months' : 'Last 30 Days'

  // ─── KPI Card Sub-Component ──────────────────────────────────────────
  const KPICard = ({
    title, value, change, icon: Icon, iconBg, iconColor, loading: isLoading, onClick, clickable
  }: {
    title: string; value: string; change?: number; icon: any;
    iconBg: string; iconColor: string; loading?: boolean; onClick?: () => void; clickable?: boolean;
  }) => (
    <div
      onClick={onClick}
      className={`group relative bg-white rounded-2xl border border-gray-100 p-5 shadow-sm hover:shadow-lg transition-all duration-300 hover:-translate-y-0.5 overflow-hidden ${clickable ? 'cursor-pointer hover:border-primary-300 ring-primary-500/20 hover:ring-2' : ''}`}
    >
      {/* Decorative gradient accent */}
      <div className={`absolute top-0 left-0 right-0 h-1 ${iconBg} opacity-60 rounded-t-2xl`}></div>

      <div className="flex items-start justify-between">
        <div className="flex-1 min-w-0">
          <p className="text-xs font-semibold uppercase tracking-wider text-gray-400 mb-2">{title}</p>
          {isLoading ? (
            <div className="h-8 w-28 bg-gray-200 rounded-lg animate-pulse"></div>
          ) : (
            <h3 className="text-2xl font-bold text-gray-900 truncate">{value}</h3>
          )}
          {change !== undefined && !isLoading && (
            <div className={`flex items-center gap-1 mt-2 text-xs font-semibold ${change >= 0 ? 'text-emerald-600 ' : 'text-red-500 '}`}>
              {change >= 0 ? (
                <ArrowUpRight size={14} />
              ) : (
                <ArrowDownRight size={14} />
              )}
              <span>{Math.abs(change)}%</span>
              <span className="text-gray-400 font-normal ml-1">vs prev period</span>
            </div>
          )}
        </div>
        <div className={`w-12 h-12 rounded-xl ${iconBg} flex items-center justify-center shrink-0 shadow-sm transition-transform ${clickable ? 'group-hover:scale-110' : ''}`}>
          <Icon size={22} className={iconColor} />
        </div>
      </div>
    </div>
  )

  return (
    <div className="min-h-screen bg-gray-50 transition-colors duration-200">
      <StockBreakdownModal
        isOpen={isStockModalOpen}
        onClose={() => setIsStockModalOpen(false)}
        data={stockBreakdownData}
        loading={stockBreakdownLoading}
        error={stockBreakdownError}
        totalStockValue={kpis ? formatINRFull(kpis.stockValue) : '—'}
      />

      <Sidebar userRole={profile?.role} isOpen={isSidebarOpen} onClose={() => setIsSidebarOpen(false)} />

      <div className="sidebar-offset transition-all duration-300">
        <Header userEmail={user.email} onSignOut={handleSignOut} onMenuClick={() => setIsSidebarOpen(true)} />

        <main className="p-4 md:p-6 lg:p-8 max-w-[1400px] mx-auto">
          {/* ─── Page Header ──────────────────────────────────────── */}
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
            <div>
              <h1 className="text-2xl md:text-3xl font-bold text-gray-900">
                Dashboard
              </h1>
              <p className="text-sm text-gray-500 mt-1">
                Welcome back, {profile?.name || user.email?.split('@')[0] || 'Admin'} — here's your business overview.
              </p>
            </div>
            <div className="flex items-center gap-3">
              {/* Range Selector */}
              <div className="flex bg-white rounded-xl border border-gray-200 p-1 shadow-sm">
                {(['7d', '30d', '12m'] as RangeType[]).map(range => (
                  <button
                    key={range}
                    onClick={() => handleRangeChange(range)}
                    className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all duration-200 ${selectedRange === range
                      ? 'bg-primary-600 text-white shadow-md shadow-primary-500/25'
                      : 'text-gray-500  hover:text-gray-700 :text-gray-200 hover:bg-gray-50 :bg-slate-700'
                      }`}
                  >
                    {range === '7d' ? '7D' : range === '30d' ? '30D' : '12M'}
                  </button>
                ))}
              </div>
              {/* Refresh Button */}
              <button
                onClick={handleRefresh}
                disabled={refreshing || dataLoading}
                className="w-10 h-10 rounded-xl bg-white border border-gray-200 flex items-center justify-center shadow-sm hover:shadow-md hover:bg-gray-50 :bg-slate-700 transition-all duration-200 disabled:opacity-50"
                title="Refresh data"
              >
                <RefreshCw size={16} className={`text-gray-600 ${refreshing ? 'animate-spin' : ''}`} />
              </button>
            </div>
          </div>

          {/* ─── Error Banner ─────────────────────────────────────── */}
          {dataError && (
            <div className="mb-6 bg-red-50 border border-red-200 rounded-xl p-4 flex items-start gap-3">
              <AlertCircle size={18} className="text-red-500 mt-0.5 shrink-0" />
              <div>
                <p className="text-sm font-medium text-red-800">Failed to load dashboard</p>
                <p className="text-xs text-red-600 mt-0.5">{dataError}</p>
              </div>
              <button onClick={handleRefresh} className="ml-auto text-xs font-medium text-red-600 hover:text-red-800 :text-red-200 underline">
                Retry
              </button>
            </div>
          )}

          {/* ─── KPI Cards Row ────────────────────────────────────── */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
            <KPICard
              title="Total Orders"
              value={kpis ? kpis.totalOrders.toLocaleString() : '—'}
              change={kpis?.ordersChangePct}
              icon={ShoppingCart}
              iconBg="bg-gradient-to-br from-blue-500 to-blue-600"
              iconColor="text-white"
              loading={dataLoading}
            />
            <KPICard
              title="Total Revenue"
              value={kpis ? formatINR(kpis.totalRevenue) : '—'}
              change={kpis?.revenueChangePct}
              icon={IndianRupee}
              iconBg="bg-gradient-to-br from-emerald-500 to-emerald-600"
              iconColor="text-white"
              loading={dataLoading}
            />
            <KPICard
              title="Pending Orders"
              value={kpis ? kpis.pendingOrders.toLocaleString() : '—'}
              icon={Clock}
              iconBg="bg-gradient-to-br from-amber-500 to-orange-500"
              iconColor="text-white"
              loading={dataLoading}
            />
            <KPICard
              title="Stock Value (HQ)"
              value={kpis ? formatINR(kpis.stockValue) : '—'}
              icon={Package}
              iconBg="bg-gradient-to-br from-violet-500 to-purple-600"
              iconColor="text-white"
              loading={dataLoading}
              onClick={fetchStockBreakdown}
              clickable={true}
            />
          </div>

          {/* ─── Main Content Grid ────────────────────────────────── */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

            {/* ── Sales Performance (2/3 width) ──────────────────── */}
            <div className="lg:col-span-2 bg-white rounded-2xl border border-gray-100 p-5 shadow-sm">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-lg bg-primary-100 flex items-center justify-center">
                    <BarChart3 size={16} className="text-primary-600" />
                  </div>
                  <div>
                    <h2 className="text-sm font-bold text-gray-900">Sales Performance</h2>
                    <p className="text-xs text-gray-400">{rangeLabel}</p>
                  </div>
                </div>
                {/* Metric toggle */}
                <div className="flex bg-gray-100 rounded-lg p-0.5">
                  <button
                    onClick={() => setChartMetric('revenue')}
                    className={`px-3 py-1 rounded-md text-xs font-semibold transition-all ${chartMetric === 'revenue'
                      ? 'bg-white  text-gray-900  shadow-sm'
                      : 'text-gray-500 '
                      }`}
                  >
                    Revenue
                  </button>
                  <button
                    onClick={() => setChartMetric('orders')}
                    className={`px-3 py-1 rounded-md text-xs font-semibold transition-all ${chartMetric === 'orders'
                      ? 'bg-white  text-gray-900  shadow-sm'
                      : 'text-gray-500 '
                      }`}
                  >
                    Orders
                  </button>
                </div>
              </div>

              {dataLoading ? (
                <div className="h-72 flex items-center justify-center">
                  <div className="flex flex-col items-center gap-3">
                    <div className="animate-spin rounded-full h-8 w-8 border-2 border-primary-600 border-t-transparent"></div>
                    <p className="text-xs text-gray-400">Loading chart...</p>
                  </div>
                </div>
              ) : (
                <SalesPerformanceChart data={salesSeries} metric={chartMetric} />
              )}

              {/* Summary stats below chart — computed from salesSeries */}
              {!dataLoading && salesSeries.length > 0 && (
                <div className="grid grid-cols-2 gap-4 mt-4 pt-4 border-t border-gray-100">
                  <div className="flex items-center gap-3">
                    <div className="w-2 h-8 rounded-full bg-sky-500"></div>
                    <div>
                      <p className="text-xs text-gray-400 font-medium">Total Revenue</p>
                      <p className="text-sm font-bold text-gray-900">
                        {formatINRFull(salesSeries.reduce((s, d) => s + d.revenue, 0))}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="w-2 h-8 rounded-full bg-violet-500"></div>
                    <div>
                      <p className="text-xs text-gray-400 font-medium">Total Orders</p>
                      <p className="text-sm font-bold text-gray-900">
                        {salesSeries.reduce((s, d) => s + d.orders, 0).toLocaleString()}
                      </p>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* ── Top Selling Products (1/3 width) ───────────────── */}
            <div className="bg-white rounded-2xl border border-gray-100 p-5 shadow-sm">
              <div className="flex items-center gap-2 mb-4">
                <div className="w-8 h-8 rounded-lg bg-amber-100 flex items-center justify-center">
                  <TrendingUp size={16} className="text-amber-600" />
                </div>
                <div>
                  <h2 className="text-sm font-bold text-gray-900">Top Products</h2>
                  <p className="text-xs text-gray-400">By revenue</p>
                </div>
              </div>

              {dataLoading ? (
                <div className="space-y-3">
                  {[1, 2, 3, 4, 5].map(i => (
                    <div key={i} className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-lg bg-gray-200 animate-pulse"></div>
                      <div className="flex-1">
                        <div className="h-3 w-24 bg-gray-200 rounded animate-pulse mb-1"></div>
                        <div className="h-2.5 w-16 bg-gray-100 rounded animate-pulse"></div>
                      </div>
                      <div className="h-4 w-14 bg-gray-200 rounded animate-pulse"></div>
                    </div>
                  ))}
                </div>
              ) : topProducts.length > 0 ? (
                <div className="space-y-3">
                  {topProducts.map((product, index) => {
                    const maxRev = topProducts[0]?.revenue || 1
                    const barWidth = (product.revenue / maxRev) * 100
                    return (
                      <div key={product.product_id} className="group relative">
                        <div className="flex items-center gap-3 relative z-10">
                          {/* Rank */}
                          <div className={`w-8 h-8 rounded-lg flex items-center justify-center text-xs font-bold shrink-0 ${index === 0
                            ? 'bg-gradient-to-br from-amber-400 to-amber-500 text-white shadow-sm shadow-amber-500/25'
                            : index === 1
                              ? 'bg-gradient-to-br from-gray-300 to-gray-400 text-white'
                              : index === 2
                                ? 'bg-gradient-to-br from-orange-300 to-orange-400 text-white'
                                : 'bg-gray-100  text-gray-500 '
                            }`}>
                            #{index + 1}
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="text-sm font-semibold text-gray-900 truncate">{product.product_name}</p>
                            <div className="flex items-center gap-2 text-xs text-gray-400">
                              <span className="font-mono">{product.sku}</span>
                              <span>•</span>
                              <span>{product.qty_sold} sold</span>
                            </div>
                          </div>
                          <span className="text-sm font-bold text-gray-900 shrink-0">
                            {formatINR(product.revenue)}
                          </span>
                        </div>
                        {/* Progress bar */}
                        <div className="mt-1.5 h-1 bg-gray-100 rounded-full overflow-hidden">
                          <div
                            className="h-full bg-gradient-to-r from-amber-400 to-amber-500 rounded-full transition-all duration-500"
                            style={{ width: `${barWidth}%` }}
                          ></div>
                        </div>
                      </div>
                    )
                  })}
                </div>
              ) : (
                <div className="h-48 flex flex-col items-center justify-center text-gray-400">
                  <Package size={28} className="mb-2 opacity-50" />
                  <p className="text-xs">No sales data yet</p>
                </div>
              )}
            </div>

            {/* ── Recent Orders (2/3 width) ──────────────────────── */}
            <div className="lg:col-span-2 bg-white rounded-2xl border border-gray-100 p-5 shadow-sm">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-lg bg-blue-100 flex items-center justify-center">
                    <FileText size={16} className="text-blue-600" />
                  </div>
                  <h2 className="text-sm font-bold text-gray-900">Recent Orders</h2>
                </div>
                <button
                  onClick={() => router.push('/orders')}
                  className="text-xs font-semibold text-primary-600 hover:text-primary-700 :text-primary-300 flex items-center gap-1 transition-colors"
                >
                  View all <ChevronRight size={14} />
                </button>
              </div>

              {dataLoading ? (
                <div className="space-y-2">
                  {[1, 2, 3, 4, 5].map(i => (
                    <div key={i} className="h-12 bg-gray-100 rounded-xl animate-pulse"></div>
                  ))}
                </div>
              ) : recentOrders.length > 0 ? (
                <div className="overflow-x-auto -mx-5">
                  <table className="w-full min-w-[600px]">
                    <thead>
                      <tr className="border-b border-gray-100">
                        <th className="text-left text-xs font-semibold text-gray-400 uppercase tracking-wider px-5 py-2.5">Order</th>
                        <th className="text-left text-xs font-semibold text-gray-400 uppercase tracking-wider px-3 py-2.5">Customer</th>
                        <th className="text-left text-xs font-semibold text-gray-400 uppercase tracking-wider px-3 py-2.5">Date</th>
                        <th className="text-left text-xs font-semibold text-gray-400 uppercase tracking-wider px-3 py-2.5">Status</th>
                        <th className="text-right text-xs font-semibold text-gray-400 uppercase tracking-wider px-5 py-2.5">Amount</th>
                      </tr>
                    </thead>
                    <tbody>
                      {recentOrders.map((order, idx) => (
                        <tr
                          key={idx}
                          className="border-b border-gray-50 last:border-0 hover:bg-gray-50/50 :bg-slate-700/20 transition-colors"
                        >
                          <td className="px-5 py-3">
                            <span className="text-sm font-semibold text-primary-600 font-mono">
                              {order.order_number}
                            </span>
                          </td>
                          <td className="px-3 py-3">
                            <div className="flex items-center gap-2">
                              <div className="w-7 h-7 rounded-full bg-gradient-to-br from-gray-200 to-gray-300 flex items-center justify-center text-xs font-bold text-gray-600 shrink-0">
                                {order.customer_name?.charAt(0)?.toUpperCase() || '?'}
                              </div>
                              <span className="text-sm text-gray-700 truncate max-w-[120px]">
                                {order.customer_name}
                              </span>
                            </div>
                          </td>
                          <td className="px-3 py-3">
                            <span className="text-xs text-gray-400">{formatRelativeTime(order.created_at)}</span>
                          </td>
                          <td className="px-3 py-3">
                            <span className={`inline-flex items-center px-2 py-0.5 rounded-md text-xs font-semibold ${getStatusColor(order.dispatch_status === 'dispatched' ? 'dispatched' : order.status)}`}>
                              {order.dispatch_status === 'dispatched' ? 'Dispatched' : order.status?.charAt(0).toUpperCase() + order.status?.slice(1)}
                            </span>
                          </td>
                          <td className="px-5 py-3 text-right">
                            <span className="text-sm font-semibold text-gray-900">
                              {formatINRFull(order.total_amount)}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                <div className="h-40 flex flex-col items-center justify-center text-gray-400">
                  <ShoppingCart size={28} className="mb-2 opacity-50" />
                  <p className="text-xs">No recent orders</p>
                </div>
              )}
            </div>

            {/* ── Quick Actions (1/3 width) ──────────────────────── */}
            <div className="bg-white rounded-2xl border border-gray-100 p-5 shadow-sm">
              <div className="flex items-center gap-2 mb-4">
                <div className="w-8 h-8 rounded-lg bg-violet-100 flex items-center justify-center">
                  <Zap size={16} className="text-violet-600" />
                </div>
                <h2 className="text-sm font-bold text-gray-900">Quick Actions</h2>
              </div>

              <div className="space-y-2">
                {profile?.role === 'superadmin' && (
                  <button
                    onClick={() => router.push('/users')}
                    className="w-full flex items-center gap-3 px-4 py-3 rounded-xl bg-gray-50 hover:bg-primary-50 :bg-primary-900/20 text-gray-700 hover:text-primary-700 :text-primary-300 transition-all duration-200 group"
                  >
                    <Users size={18} className="text-gray-400 group-hover:text-primary-500 transition-colors" />
                    <span className="text-sm font-medium">Manage Users</span>
                    <ChevronRight size={14} className="ml-auto opacity-0 group-hover:opacity-100 transition-opacity" />
                  </button>
                )}

                {['superadmin', 'operations_admin', 'finance_admin'].includes(profile?.role || '') && (
                  <button
                    onClick={() => router.push('/orders')}
                    className="w-full flex items-center gap-3 px-4 py-3 rounded-xl bg-gray-50 hover:bg-blue-50 :bg-blue-900/20 text-gray-700 hover:text-blue-700 :text-blue-300 transition-all duration-200 group"
                  >
                    <ShoppingCart size={18} className="text-gray-400 group-hover:text-blue-500 transition-colors" />
                    <span className="text-sm font-medium">
                      {profile?.role === 'finance_admin' ? 'View Orders' : 'Manage Orders'}
                    </span>
                    <ChevronRight size={14} className="ml-auto opacity-0 group-hover:opacity-100 transition-opacity" />
                  </button>
                )}

                {['superadmin', 'operations_admin', 'finance_admin', 'readonly_admin'].includes(profile?.role || '') && (
                  <>
                    <button
                      onClick={() => router.push('/inventory')}
                      className="w-full flex items-center gap-3 px-4 py-3 rounded-xl bg-gray-50 hover:bg-emerald-50 :bg-emerald-900/20 text-gray-700 hover:text-emerald-700 :text-emerald-300 transition-all duration-200 group"
                    >
                      <Package size={18} className="text-gray-400 group-hover:text-emerald-500 transition-colors" />
                      <span className="text-sm font-medium">
                        {['finance_admin', 'readonly_admin'].includes(profile?.role || '') ? 'View Inventory' : 'Manage Inventory'}
                      </span>
                      <ChevronRight size={14} className="ml-auto opacity-0 group-hover:opacity-100 transition-opacity" />
                    </button>

                    <button
                      onClick={() => router.push('/reports/invoices')}
                      className="w-full flex items-center gap-3 px-4 py-3 rounded-xl bg-gray-50 hover:bg-amber-50 :bg-amber-900/20 text-gray-700 hover:text-amber-700 :text-amber-300 transition-all duration-200 group"
                    >
                      <FileText size={18} className="text-gray-400 group-hover:text-amber-500 transition-colors" />
                      <span className="text-sm font-medium">Invoice Register</span>
                      <ChevronRight size={14} className="ml-auto opacity-0 group-hover:opacity-100 transition-opacity" />
                    </button>

                    <button
                      onClick={() => router.push('/reports/dispatch')}
                      className="w-full flex items-center gap-3 px-4 py-3 rounded-xl bg-gray-50 hover:bg-purple-50 :bg-purple-900/20 text-gray-700 hover:text-purple-700 :text-purple-300 transition-all duration-200 group"
                    >
                      <Truck size={18} className="text-gray-400 group-hover:text-purple-500 transition-colors" />
                      <span className="text-sm font-medium">Dispatch Register</span>
                      <ChevronRight size={14} className="ml-auto opacity-0 group-hover:opacity-100 transition-opacity" />
                    </button>

                    <button
                      onClick={() => router.push('/reports/payments')}
                      className="w-full flex items-center gap-3 px-4 py-3 rounded-xl bg-gray-50 hover:bg-teal-50 :bg-teal-900/20 text-gray-700 hover:text-teal-700 :text-teal-300 transition-all duration-200 group"
                    >
                      <CreditCard size={18} className="text-gray-400 group-hover:text-teal-500 transition-colors" />
                      <span className="text-sm font-medium">Payment Register</span>
                      <ChevronRight size={14} className="ml-auto opacity-0 group-hover:opacity-100 transition-opacity" />
                    </button>
                  </>
                )}

                <div className="pt-3 mt-2 border-t border-gray-100">
                  <p className="text-xs text-center text-gray-300 font-medium">
                    ParWahFin ERP v1.0
                  </p>
                </div>
              </div>
            </div>
          </div>
        </main>
      </div>
    </div>
  )
}
