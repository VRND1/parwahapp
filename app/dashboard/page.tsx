'use client'

import { useEffect, useState, useCallback } from 'react'
import { useRouter } from 'next/navigation'
import { useAuth, signOut, isSupabaseConfigured } from '@/lib/auth'
import { useTheme } from '@/lib/theme-context'
import { supabase } from '@/lib/supabase'
import { Sidebar } from '../components/dashboard/Sidebar'
import { Header } from '../components/dashboard/Header'
import { StatCard } from '../components/dashboard/StatCard'
import {
  Users,
  ShoppingCart,
  Package,
  TrendingUp,
  AlertCircle,
  Clock,
  CheckCircle,
  Activity,
  FileText,
  Truck,
  Ban
} from 'lucide-react'

// Dashboard stats interface
interface DashboardStats {
  totalOrders: number
  totalRevenue: number
  pendingOrders: number
  activeUsers: number
  dispatchedOrders: number
  cancelledOrders: number
  // For trend calculations
  lastMonthOrders: number
  lastMonthRevenue: number
}

// Recent activity interface
interface RecentActivity {
  id: string
  type: 'order_created' | 'order_dispatched' | 'order_cancelled' | 'payment_received'
  description: string
  orderNumber?: string
  timestamp: string
  icon: 'order' | 'dispatch' | 'cancel' | 'payment'
}

export default function DashboardPage() {
  const { user, profile, loading, error } = useAuth()
  const { resolvedTheme } = useTheme()
  const router = useRouter()
  const [mounted, setMounted] = useState(false)
  const [isSidebarOpen, setIsSidebarOpen] = useState(false)

  // ... (rest of state) ...

  // Dashboard data state
  const [stats, setStats] = useState<DashboardStats>({
    totalOrders: 0,
    totalRevenue: 0,
    pendingOrders: 0,
    activeUsers: 0,
    dispatchedOrders: 0,
    cancelledOrders: 0,
    lastMonthOrders: 0,
    lastMonthRevenue: 0
  })
  const [recentActivity, setRecentActivity] = useState<RecentActivity[]>([])
  const [statsLoading, setStatsLoading] = useState(true)

  // Fetch dashboard statistics from database
  const fetchDashboardStats = useCallback(async () => {
    if (!supabase || !user) return

    setStatsLoading(true)
    try {
      // Get current date info for trend calculations
      const now = new Date()
      const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1).toISOString()
      const startOfLastMonth = new Date(now.getFullYear(), now.getMonth() - 1, 1).toISOString()
      const endOfLastMonth = new Date(now.getFullYear(), now.getMonth(), 0).toISOString()

      // Fetch all orders
      const { data: ordersData, error: ordersError } = await supabase
        .from('orders')
        .select('id, status, total_amount, dispatch_status, created_at, order_number')
        .order('created_at', { ascending: false })

      if (ordersError) {
        console.error('Error fetching orders:', ordersError)
      }

      const orders = ordersData || []

      // Calculate stats
      const totalOrders = orders.length
      const totalRevenue = orders.reduce((sum, o) => sum + (o.total_amount || 0), 0)
      const pendingOrders = orders.filter(o =>
        o.status === 'pending' || o.status === 'draft' || o.status === 'processing'
      ).length
      const dispatchedOrders = orders.filter(o => o.dispatch_status === 'dispatched').length
      const cancelledOrders = orders.filter(o => o.status === 'cancelled').length

      // Calculate last month stats for trends
      const lastMonthOrders = orders.filter(o => {
        const orderDate = new Date(o.created_at)
        return orderDate >= new Date(startOfLastMonth) && orderDate <= new Date(endOfLastMonth)
      })
      const lastMonthOrdersCount = lastMonthOrders.length
      const lastMonthRevenueTotal = lastMonthOrders.reduce((sum, o) => sum + (o.total_amount || 0), 0)

      // Fetch active users count
      let activeUsersCount = 0
      const { data: usersData, error: usersError } = await supabase
        .from('profiles')
        .select('id')
        .eq('status', 'active')

      if (!usersError && usersData) {
        activeUsersCount = usersData.length
      }

      // Build recent activity from recent orders
      const recentOrders = orders.slice(0, 5)
      const activityItems: RecentActivity[] = recentOrders.map(order => {
        let type: RecentActivity['type'] = 'order_created'
        let icon: RecentActivity['icon'] = 'order'
        let description = `New order ${order.order_number || order.id.slice(0, 8)} created`

        if (order.status === 'cancelled') {
          type = 'order_cancelled'
          icon = 'cancel'
          description = `Order ${order.order_number || order.id.slice(0, 8)} was cancelled`
        } else if (order.dispatch_status === 'dispatched') {
          type = 'order_dispatched'
          icon = 'dispatch'
          description = `Order ${order.order_number || order.id.slice(0, 8)} was dispatched`
        }

        return {
          id: order.id,
          type,
          description,
          orderNumber: order.order_number || order.id.slice(0, 8),
          timestamp: order.created_at,
          icon
        }
      })

      setStats({
        totalOrders,
        totalRevenue,
        pendingOrders,
        activeUsers: activeUsersCount,
        dispatchedOrders,
        cancelledOrders,
        lastMonthOrders: lastMonthOrdersCount,
        lastMonthRevenue: lastMonthRevenueTotal
      })
      setRecentActivity(activityItems)

    } catch (err: any) {
      console.error('Error fetching dashboard stats:', err)
    } finally {
      setStatsLoading(false)
    }
  }, [user])

  useEffect(() => {
    setMounted(true)
    if (!loading && !error && !user) {
      router.push('/login')
      return
    }

    if (!loading && profile && profile.status === 'inactive') {
      signOut().then(() => {
        router.push('/login?error=inactive')
      })
      return
    }

    if (!loading && user && profile && (profile as any).must_set_password === true) {
      router.replace('/set-password')
      return
    }
  }, [user, profile, loading, error, router])

  // Fetch stats when user is authenticated
  useEffect(() => {
    if (user && profile && mounted) {
      fetchDashboardStats()
    }
  }, [user, profile, mounted, fetchDashboardStats])

  const handleSignOut = async () => {
    await signOut()
    router.push('/login')
  }

  // Loading state
  if (!mounted || loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
      </div>
    )
  }

  // Error states
  if (!isSupabaseConfigured() || error) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 p-4">
        <div className="max-w-md w-full bg-white rounded-xl shadow-lg p-8 text-center">
          <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <AlertCircle className="text-red-600" size={32} />
          </div>
          <h1 className="text-xl font-bold text-gray-900 mb-2">
            {error ? 'Authentication Error' : 'Configuration Required'}
          </h1>
          <p className="text-gray-500 mb-6">
            {error || 'Supabase is not configured. Please check your .env.local file.'}
          </p>
          <button
            onClick={() => router.push('/login')}
            className="btn btn-primary w-full"
          >
            Back to Login
          </button>
        </div>
      </div>
    )
  }

  if (!user) return null

  const getRoleDisplayName = (role?: string) => {
    if (!role) return 'User'
    return role.split('_').map(word => word.charAt(0).toUpperCase() + word.slice(1)).join(' ')
  }

  // Calculate trends
  const ordersTrend = stats.lastMonthOrders > 0
    ? Math.round(((stats.totalOrders - stats.lastMonthOrders) / stats.lastMonthOrders) * 100)
    : 0
  const revenueTrend = stats.lastMonthRevenue > 0
    ? Math.round(((stats.totalRevenue - stats.lastMonthRevenue) / stats.lastMonthRevenue) * 100)
    : 0

  // Format timestamp to relative time
  const formatRelativeTime = (timestamp: string) => {
    const date = new Date(timestamp)
    const now = new Date()
    const diffMs = now.getTime() - date.getTime()
    const diffMins = Math.floor(diffMs / 60000)
    const diffHours = Math.floor(diffMs / 3600000)
    const diffDays = Math.floor(diffMs / 86400000)

    if (diffMins < 1) return 'Just now'
    if (diffMins < 60) return `${diffMins} min${diffMins > 1 ? 's' : ''} ago`
    if (diffHours < 24) return `${diffHours} hour${diffHours > 1 ? 's' : ''} ago`
    if (diffDays < 7) return `${diffDays} day${diffDays > 1 ? 's' : ''} ago`
    return date.toLocaleDateString()
  }

  // Get activity icon
  const getActivityIcon = (icon: RecentActivity['icon']) => {
    switch (icon) {
      case 'dispatch':
        return <Truck size={16} className="text-purple-600" />
      case 'cancel':
        return <Ban size={16} className="text-red-600" />
      case 'payment':
        return <FileText size={16} className="text-green-600" />
      default:
        return <CheckCircle size={16} className="text-primary-600" />
    }
  }

  const getActivityIconBg = (icon: RecentActivity['icon']) => {
    switch (icon) {
      case 'dispatch':
        return 'bg-purple-100'
      case 'cancel':
        return 'bg-red-100'
      case 'payment':
        return 'bg-green-100'
      default:
        return 'bg-primary-100'
    }
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-slate-900 transition-colors duration-200">
      <Sidebar userRole={profile?.role} isOpen={isSidebarOpen} onClose={() => setIsSidebarOpen(false)} />

      <div className="sidebar-offset transition-all duration-300">
        <Header userEmail={user.email} onSignOut={handleSignOut} onMenuClick={() => setIsSidebarOpen(true)} />

        <main className="p-6 md:p-8 max-w-7xl mx-auto">
          {/* Welcome Section */}
          <div className="mb-8">
            <h1 className="text-2xl md:text-3xl font-bold text-gray-900 dark:text-white">
              Welcome back, {profile?.name || (user.email ? user.email.split('@')[0].charAt(0).toUpperCase() + user.email.split('@')[0].slice(1) : 'User')}!
            </h1>
            <p className="text-gray-500 dark:text-gray-400 mt-1">
              Here's what's happening with your store today.
            </p>
          </div>

          {/* Quick Stats - Real data from database */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
            <StatCard
              title="Total Orders"
              value={statsLoading ? '...' : stats.totalOrders.toLocaleString()}
              icon={ShoppingCart}
              trend={ordersTrend !== 0 ? `${Math.abs(ordersTrend)}%` : undefined}
              trendUp={ordersTrend >= 0}
              description="vs last month"
              color="primary"
            />
            <StatCard
              title="Total Revenue"
              value={statsLoading ? '...' : `₹${stats.totalRevenue.toLocaleString()}`}
              icon={TrendingUp}
              trend={revenueTrend !== 0 ? `${Math.abs(revenueTrend)}%` : undefined}
              trendUp={revenueTrend >= 0}
              description="vs last month"
              color="success"
            />
            <StatCard
              title="Pending Orders"
              value={statsLoading ? '...' : stats.pendingOrders.toString()}
              icon={Clock}
              description="Requires attention"
              color="warning"
            />
            <StatCard
              title="Active Users"
              value={statsLoading ? '...' : stats.activeUsers.toString()}
              icon={Activity}
              description="System users"
              color="secondary"
            />
          </div>

          {/* Role Specific Actions Area */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Main Content Area */}
            <div className="lg:col-span-2 space-y-6">

              {/* Profile Info Card */}
              <div className="bg-white dark:bg-slate-800 rounded-xl border border-gray-200 dark:border-slate-700 p-6 shadow-sm overflow-hidden">
                <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
                  <Users size={20} className="text-primary-600" />
                  Your Profile Information
                </h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="p-4 bg-gray-50 dark:bg-slate-700/50 rounded-lg">
                    <p className="text-sm text-gray-500 dark:text-gray-400 mb-1">Full Name</p>
                    <p className="font-medium text-gray-900 dark:text-white">
                      {profile?.name || (user.email ? user.email.split('@')[0].charAt(0).toUpperCase() + user.email.split('@')[0].slice(1) : 'N/A')}
                    </p>
                  </div>
                  <div className="p-4 bg-gray-50 dark:bg-slate-700/50 rounded-lg">
                    <p className="text-sm text-gray-500 dark:text-gray-400 mb-1">Email Address</p>
                    <p className="font-medium text-gray-900 dark:text-white">{user.email}</p>
                  </div>
                  <div className="p-4 bg-gray-50 dark:bg-slate-700/50 rounded-lg">
                    <p className="text-sm text-gray-500 dark:text-gray-400 mb-1">Current Role</p>
                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-bold shadow-sm ${resolvedTheme === 'dark'
                      ? 'bg-blue-600 text-white'
                      : 'bg-primary-100 text-primary-800'
                      }`}>
                      {getRoleDisplayName(profile?.role)}
                    </span>
                  </div>
                  <div className="p-4 bg-gray-50 dark:bg-slate-700/50 rounded-lg">
                    <p className="text-sm text-gray-500 dark:text-gray-400 mb-1">Account Status</p>
                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-bold shadow-sm ${profile?.status === 'active'
                      ? (resolvedTheme === 'dark' ? 'bg-green-600 text-white' : 'bg-green-100 text-green-800')
                      : (resolvedTheme === 'dark' ? 'bg-red-600 text-white' : 'bg-red-100 text-red-800')
                      }`}>
                      {profile?.status?.toUpperCase()}
                    </span>
                  </div>
                </div>
              </div>

              {/* Recent Activity - Real data */}
              <div className="bg-white dark:bg-slate-800 rounded-xl border border-gray-200 dark:border-slate-700 p-6 shadow-sm">
                <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Recent Activity</h2>
                <div className="space-y-4">
                  {statsLoading ? (
                    <div className="flex items-center justify-center py-8">
                      <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-primary-600"></div>
                    </div>
                  ) : recentActivity.length > 0 ? (
                    recentActivity.map((activity) => (
                      <div key={activity.id} className="flex items-start gap-4 p-3 hover:bg-gray-50 dark:hover:bg-slate-700/50 rounded-lg transition-colors">
                        <div className={`w-8 h-8 rounded-full ${getActivityIconBg(activity.icon)} flex items-center justify-center shrink-0`}>
                          {getActivityIcon(activity.icon)}
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-medium text-gray-900 dark:text-white truncate">{activity.description}</p>
                          <p className="text-xs text-gray-500 dark:text-gray-400">{formatRelativeTime(activity.timestamp)}</p>
                        </div>
                      </div>
                    ))
                  ) : (
                    <div className="text-center py-8 text-gray-500">
                      <ShoppingCart size={32} className="mx-auto mb-2 opacity-50" />
                      <p className="text-sm">No recent activity</p>
                    </div>
                  )}
                </div>
              </div>

              {/* Order Stats Summary */}
              <div className="bg-white dark:bg-slate-800 rounded-xl border border-gray-200 dark:border-slate-700 p-6 shadow-sm">
                <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Order Summary</h2>
                <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                  <div className="text-center p-4 bg-purple-50 rounded-lg">
                    <div className="flex items-center justify-center mb-2">
                      <Truck size={24} className="text-purple-600" />
                    </div>
                    <p className="text-2xl font-bold text-purple-600">
                      {statsLoading ? '...' : stats.dispatchedOrders}
                    </p>
                    <p className="text-xs text-purple-600/70">Dispatched</p>
                  </div>
                  <div className="text-center p-4 bg-yellow-50 rounded-lg">
                    <div className="flex items-center justify-center mb-2">
                      <Clock size={24} className="text-yellow-600" />
                    </div>
                    <p className="text-2xl font-bold text-yellow-600">
                      {statsLoading ? '...' : stats.pendingOrders}
                    </p>
                    <p className="text-xs text-yellow-600/70">Pending</p>
                  </div>
                  <div className="text-center p-4 bg-red-50 rounded-lg">
                    <div className="flex items-center justify-center mb-2">
                      <Ban size={24} className="text-red-600" />
                    </div>
                    <p className="text-2xl font-bold text-red-600">
                      {statsLoading ? '...' : stats.cancelledOrders}
                    </p>
                    <p className="text-xs text-red-600/70">Cancelled</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Sidebar / Actions Panel */}
            <div className="space-y-6">
              <div className="bg-white dark:bg-slate-800 rounded-xl border border-gray-200 dark:border-slate-700 p-6 shadow-sm sticky top-24">
                <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Quick Actions</h2>
                <div className="space-y-3">
                  {profile?.role === 'superadmin' && (
                    <button
                      onClick={() => router.push('/users')}
                      className="w-full text-left px-4 py-3 bg-gray-50 dark:bg-slate-700/50 hover:bg-primary-50 dark:hover:bg-primary-900/20 hover:text-primary-700 dark:hover:text-primary-300 rounded-lg transition-colors flex items-center gap-3 font-medium text-gray-700 dark:text-gray-200"
                    >
                      <Users size={18} />
                      Manage Users
                    </button>
                  )}

                  {(['superadmin', 'operations_admin', 'finance_admin'].includes(profile?.role || '')) && (
                    <button
                      onClick={() => router.push('/orders')}
                      className="w-full text-left px-4 py-3 bg-gray-50 dark:bg-slate-700/50 hover:bg-primary-50 dark:hover:bg-primary-900/20 hover:text-primary-700 dark:hover:text-primary-300 rounded-lg transition-colors flex items-center gap-3 font-medium text-gray-700 dark:text-gray-200"
                    >
                      <ShoppingCart size={18} />
                      {(profile?.role === 'finance_admin' || profile?.role === 'readonly_admin') ? 'View Orders' : 'Manage Orders'}
                    </button>
                  )}

                  {(['superadmin', 'operations_admin', 'finance_admin', 'readonly_admin'].includes(profile?.role || '')) && (
                    <button
                      onClick={() => router.push('/inventory')}
                      className="w-full text-left px-4 py-3 bg-gray-50 dark:bg-slate-700/50 hover:bg-primary-50 dark:hover:bg-primary-900/20 hover:text-primary-700 dark:hover:text-primary-300 rounded-lg transition-colors flex items-center gap-3 font-medium text-gray-700 dark:text-gray-200"
                    >
                      <Package size={18} />
                      {(profile?.role === 'finance_admin' || profile?.role === 'readonly_admin') ? 'View Inventory' : 'Manage Inventory'}
                    </button>
                  )}

                  <div className="pt-4 border-t border-gray-100 mt-4">
                    <p className="text-xs text-center text-gray-400">
                      System Version 1.0.0
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </main>
      </div>
    </div>
  )
}
