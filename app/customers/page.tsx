'use client'

/**
 * Customer Management Page - Superadmin Only
 * 
 * Professional ERP-grade customer management with:
 * - Search/filter by name and customer level
 * - Full CRUD operations
 * - Clean, modern UI matching the rest of the application
 */

import { useEffect, useState, useCallback, useRef, useMemo } from 'react'
import { useRouter } from 'next/navigation'
import { useAuth, isSupabaseConfigured, signOut } from '@/lib/auth'
import { useTheme } from '@/lib/theme-context'
import { supabase } from '@/lib/supabase'
import { Sidebar } from '../components/dashboard/Sidebar'
import { Header } from '../components/dashboard/Header'
import {
  UserCircle,
  Plus,
  Search,
  Filter,
  AlertCircle,
  CheckCircle,
  X,
  Edit3,
  Trash2,
  Phone,
  MapPin,
  Building2,
  ChevronDown,
  Users,
  RefreshCw
} from 'lucide-react'

// Global error handler to suppress browser extension errors (React DevTools, etc.)
if (typeof window !== 'undefined') {
  const originalError = window.onerror
  window.onerror = function (message, source, lineno, colno, error) {
    // Suppress extension-related errors
    if (typeof message === 'string' && (
      message.includes('disconnected port') ||
      message.includes('proxy.js') ||
      message.includes('backendManager.js') ||
      message.includes('react_devtools') ||
      message.includes('installHook') ||
      message.includes('Extension context')
    )) {
      return true // Suppress the error
    }
    if (originalError) {
      return originalError.call(this, message, source, lineno, colno, error)
    }
    return false
  }

  // Also catch unhandled promise rejections from extensions
  window.addEventListener('unhandledrejection', (event) => {
    const message = String(event.reason?.message || event.reason || '')
    if (message.includes('disconnected port') ||
      message.includes('Extension') ||
      message.includes('proxy.js')) {
      event.preventDefault() // Suppress
    }
  })
}

interface Customer {
  id: string
  name: string
  phone: string | null
  address: string | null
  status: string
  customer_level?: string | null
  default_price_list_id?: string | null
  gstin?: string | null
  created_at?: string
  updated_at?: string
}

interface PriceList {
  id: string
  name: string
  is_active: boolean
}

// Customer level options with display labels
const CUSTOMER_LEVELS = [
  { value: 'cf', label: 'CF', fullLabel: 'CF (Cash & Carry)' },
  { value: 'ss', label: 'SS', fullLabel: 'SS (Super Stockist)' },
  { value: 'dbr', label: 'DBR', fullLabel: 'DBR (Distributor)' },
  { value: 'retailer', label: 'Retailer', fullLabel: 'Retailer' }
]

// GSTIN validation regex - matches DB constraint
// Format: 2 digits + 5 uppercase letters + 4 digits + 1 uppercase letter + 1 alphanumeric + Z + 1 alphanumeric
const GSTIN_REGEX = /^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z][0-9A-Z]Z[0-9A-Z]$/

// All Indian States and Union Territories (for CF State dropdown fallback)
const INDIAN_STATES = [
  'Andhra Pradesh', 'Arunachal Pradesh', 'Assam', 'Bihar', 'Chhattisgarh',
  'Goa', 'Gujarat', 'Haryana', 'Himachal Pradesh', 'Jharkhand',
  'Karnataka', 'Kerala', 'Madhya Pradesh', 'Maharashtra', 'Manipur',
  'Meghalaya', 'Mizoram', 'Nagaland', 'Odisha', 'Punjab',
  'Rajasthan', 'Sikkim', 'Tamil Nadu', 'Telangana', 'Tripura',
  'Uttar Pradesh', 'Uttarakhand', 'West Bengal',
  // Union Territories
  'Andaman and Nicobar Islands', 'Chandigarh', 'Dadra and Nagar Haveli and Daman and Diu',
  'Delhi', 'Jammu and Kashmir', 'Ladakh', 'Lakshadweep', 'Puducherry'
].map(name => ({ id: name, name }))

export default function CustomersPage() {
  const { user, profile, loading: authLoading, error: authError } = useAuth()
  const { resolvedTheme } = useTheme()
  const router = useRouter()
  const [customers, setCustomers] = useState<Customer[]>([])
  const [priceLists, setPriceLists] = useState<PriceList[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const [success, setSuccess] = useState<string | null>(null)

  // Mobile sidebar state
  const [isSidebarOpen, setIsSidebarOpen] = useState(false)

  // Filters
  const [searchFilter, setSearchFilter] = useState('')
  const [levelFilter, setLevelFilter] = useState('')
  const [statusFilter, setStatusFilter] = useState<'all' | 'active' | 'inactive'>('all')

  // Form state
  const [showForm, setShowForm] = useState(false)
  const [editingCustomer, setEditingCustomer] = useState<Customer | null>(null)
  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    address: '',
    customer_level: '' as string,
    gstin: '',
    status: 'active' as 'active' | 'inactive',
    email: '',
    password: '',
    cf_state_id: '',
    ss_cf_id: '',
    dbr_super_stockist_id: ''
  })
  const [gstinError, setGstinError] = useState<string | null>(null)
  const [formLoading, setFormLoading] = useState(false)

  // Hierarchy lookup data for CF/SS/DBR creation
  const [states, setStates] = useState<{ id: string; name: string }[]>([])
  const [cfList, setCfList] = useState<{ id: string; name: string }[]>([])
  const [ssList, setSsList] = useState<{ id: string; name: string }[]>([])

  // Delete confirmation
  const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null)
  const [deleting, setDeleting] = useState(false)

  // Refs
  const fetchingRef = useRef(false)
  const mountedRef = useRef(true)

  // Check if user is superadmin
  const isSuperadmin = useMemo(() => profile?.role === 'superadmin', [profile?.role])

  // Sign out handler
  const handleSignOut = async () => {
    await signOut()
    router.push('/login')
  }

  // Fetch customers
  const fetchCustomers = useCallback(async () => {
    if (!supabase || !mountedRef.current || fetchingRef.current) return

    fetchingRef.current = true
    setLoading(true)
    setError(null)

    try {
      const { data, error } = await supabase
        .from('customers')
        .select('id, name, phone, address, status, customer_level, default_price_list_id, gstin, created_at, updated_at')
        .order('name')

      if (error) {
        // Fallback without extra columns
        if (error.message.includes('column') && error.message.includes('does not exist')) {
          const { data: fallbackData, error: fallbackError } = await supabase
            .from('customers')
            .select('id, name, phone, address, status, created_at, updated_at')
            .order('name')

          if (fallbackError) {
            console.error('Error fetching customers:', fallbackError)
            if (mountedRef.current) {
              setError(`Failed to fetch customers: ${fallbackError.message}`)
            }
            return
          }

          if (mountedRef.current) {
            setCustomers(fallbackData || [])
          }
          return
        }

        console.error('Error fetching customers:', error)
        if (mountedRef.current) {
          setError(`Failed to fetch customers: ${error.message}`)
        }
        return
      }

      if (mountedRef.current) {
        setCustomers(data || [])
      }
    } catch (err: any) {
      console.error('Error in fetchCustomers:', err)
      if (mountedRef.current) {
        setError(err.message || 'Failed to fetch customers')
      }
    } finally {
      if (mountedRef.current) {
        setLoading(false)
      }
      fetchingRef.current = false
    }
  }, [])

  // Filter customers
  const filteredCustomers = useMemo(() => {
    let filtered = customers

    // Search filter
    if (searchFilter) {
      const searchLower = searchFilter.toLowerCase()
      filtered = filtered.filter(c =>
        c.name.toLowerCase().includes(searchLower) ||
        (c.phone && c.phone.toLowerCase().includes(searchLower)) ||
        (c.address && c.address.toLowerCase().includes(searchLower))
      )
    }

    // Level filter
    if (levelFilter) {
      filtered = filtered.filter(c => c.customer_level === levelFilter)
    }

    // Status filter
    if (statusFilter !== 'all') {
      filtered = filtered.filter(c => c.status === statusFilter)
    }

    return filtered
  }, [customers, searchFilter, levelFilter, statusFilter])

  // Stats
  const stats = useMemo(() => {
    const total = customers.length
    const active = customers.filter(c => c.status === 'active').length
    const byLevel = CUSTOMER_LEVELS.map(level => ({
      ...level,
      count: customers.filter(c => c.customer_level === level.value).length
    }))
    return { total, active, byLevel }
  }, [customers])

  // Initial load
  useEffect(() => {
    mountedRef.current = true

    if (!authLoading && !user) {
      router.push('/login')
      return
    }

    if (!authLoading && profile && profile.status === 'inactive') {
      router.push('/login?error=inactive')
      return
    }

    // Only superadmin can access this page
    if (!authLoading && profile && profile.role !== 'superadmin') {
      router.push('/dashboard')
      return
    }

    if (!authLoading && user && profile && isSuperadmin && !fetchingRef.current) {
      fetchCustomers()
    }

    return () => {
      mountedRef.current = false
    }
  }, [user, profile, authLoading, isSuperadmin, router, fetchCustomers])

  // Load states for CF/SS/DBR when form opens
  useEffect(() => {
    if (!showForm || editingCustomer) return

    if (['cf', 'ss', 'dbr'].includes(formData.customer_level) && states.length === 0) {
      setStates(INDIAN_STATES)
    }
  }, [showForm, formData.customer_level, editingCustomer])

  // Form handlers
  const openCreateForm = () => {
    setEditingCustomer(null)
    setFormData({
      name: '',
      phone: '',
      address: '',
      customer_level: '',
      gstin: '',
      status: 'active',
      email: '',
      password: '',
      cf_state_id: '',
      ss_cf_id: '',
      dbr_super_stockist_id: ''
    })
    setGstinError(null)
    setShowForm(true)
    setError(null)
  }

  const openEditForm = (customer: Customer) => {
    setEditingCustomer(customer)
    setFormData({
      name: customer.name,
      phone: customer.phone || '',
      address: customer.address || '',
      customer_level: customer.customer_level || '',
      gstin: customer.gstin || '',
      status: customer.status as 'active' | 'inactive',
      email: '',
      password: '',
      cf_state_id: '',
      ss_cf_id: '',
      dbr_super_stockist_id: ''
    })
    setGstinError(null)
    setShowForm(true)
    setError(null)
  }

  const closeForm = () => {
    setShowForm(false)
    setEditingCustomer(null)
    setFormData({
      name: '',
      phone: '',
      address: '',
      customer_level: '',
      gstin: '',
      status: 'active',
      email: '',
      password: '',
      cf_state_id: '',
      ss_cf_id: '',
      dbr_super_stockist_id: ''
    })
    setGstinError(null)
    setError(null)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!supabase || !isSuperadmin) {
      setError('You do not have permission to modify customers')
      return
    }

    if (!formData.name.trim()) {
      setError('Customer name is required')
      return
    }

    if (!formData.customer_level) {
      setError('Customer level is required')
      return
    }

    // Validate login credentials for CF/SS/DBR
    const needsLogin = ['cf', 'ss', 'dbr'].includes(formData.customer_level)
    if (needsLogin && !editingCustomer) {
      if (!formData.email.trim() || !formData.password) {
        setError('Login email and password are required')
        return
      }
    }

    // Validate state for CF/SS/DBR
    if (['cf', 'ss', 'dbr'].includes(formData.customer_level) && !editingCustomer) {
      if (!formData.cf_state_id) {
        setError('State is required')
        return
      }
    }



    // Validate GSTIN if provided
    const gstinValue = formData.gstin.trim().toUpperCase()
    if (gstinValue && !GSTIN_REGEX.test(gstinValue)) {
      setGstinError('Invalid GST number format (e.g. 27ABCDE1234F2Z5)')
      return
    }
    setGstinError(null)

    setFormLoading(true)
    setError(null)
    setSuccess(null)

    try {
      const payload: any = {
        name: formData.name.trim(),
        phone: formData.phone.trim() || null,
        address: formData.address.trim() || null,
        customer_level: formData.customer_level,
        gstin: gstinValue || null,
        status: formData.status
      }

      if (editingCustomer) {
        // Update existing customer
        const { error: updateError } = await supabase
          .from('customers')
          .update(payload)
          .eq('id', editingCustomer.id)

        if (updateError) {
          console.error('Error updating customer:', updateError)
          // Check for GSTIN constraint error
          if (updateError.message.includes('gstin') || updateError.code === '23514') {
            setGstinError('Invalid GST number. Please check and try again.')
          } else {
            setError(`Failed to update customer: ${updateError.message}`)
          }
          return
        }

        if (mountedRef.current) {
          setSuccess('Customer updated successfully')
        }
      } else {
        // Create new customer via API
        const res = await fetch('/api/admin/customers/create', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            customer_level: payload.customer_level,
            name: payload.name,
            phone: payload.phone,
            address: payload.address,
            gstin: payload.gstin,
            email: formData.email.trim() || null,
            password: formData.password || null,
            cf_state_id: formData.cf_state_id || null
          })
        })

        const result = await res.json()

        if (!res.ok || result.error) {
          const message = result.error || 'Unknown error'
          console.error('Error creating customer:', message)
          if (message.toLowerCase().includes('gst')) {
            setGstinError('Invalid GST number. Please check and try again.')
          } else {
            setError(`Failed to create customer: ${message}`)
          }
          return
        }

        if (mountedRef.current) {
          setSuccess('Customer created successfully')
        }
      }

      closeForm()
      await fetchCustomers()
    } catch (err: any) {
      console.error('Error in handleSubmit:', err)
      if (mountedRef.current) {
        setError(err.message || 'Failed to save customer')
      }
    } finally {
      if (mountedRef.current) {
        setFormLoading(false)
      }
    }
  }

  const handleDelete = async (customerId: string) => {
    if (!supabase || !isSuperadmin) {
      setError('You do not have permission to delete customers')
      return
    }

    setDeleting(true)
    setError(null)

    try {
      // Check for orders with customer_id reference
      const { data: ordersById, error: ordersByIdError } = await supabase
        .from('orders')
        .select('id')
        .eq('customer_id', customerId)
        .limit(1)

      if (!ordersByIdError && ordersById && ordersById.length > 0) {
        setError('Cannot delete this customer because they have existing orders (by customer_id). Please delete those orders first.')
        setDeleteConfirmId(null)
        return
      }

      // Get customer name to check orders by customer_name as well
      const { data: customerData } = await supabase
        .from('customers')
        .select('name')
        .eq('id', customerId)
        .single()

      if (customerData?.name) {
        // Check for orders with customer_name reference (some orders may reference by name, not id)
        const { data: ordersByName, error: ordersByNameError } = await supabase
          .from('orders')
          .select('id')
          .eq('customer_name', customerData.name)
          .limit(1)

        if (!ordersByNameError && ordersByName && ordersByName.length > 0) {
          setError(`Cannot delete this customer because there are orders with customer_name "${customerData.name}". Please delete those orders first.`)
          setDeleteConfirmId(null)
          return
        }
      }

      // Check for invoices referencing this customer (skip if table doesn't exist)
      try {
        const { data: invoicesCheck, error: invoicesError } = await supabase
          .from('invoices')
          .select('id')
          .eq('customer_id', customerId)
          .limit(1)

        // Only block if we successfully found invoices (ignore errors - table may not exist)
        if (!invoicesError && invoicesCheck && invoicesCheck.length > 0) {
          setError('Cannot delete this customer because they have existing invoices. Please delete those invoices first.')
          setDeleteConfirmId(null)
          return
        }
      } catch {
        // Ignore invoices check errors - table may not exist
      }

      // Use the API route for cascading deletion (handles hierarchy and auth user cleanup)
      const response = await fetch(`/api/admin/customers/${customerId}`, {
        method: 'DELETE',
      })
      const result = await response.json()

      if (!response.ok) {
        const errorMsg = result.error || 'Failed to delete customer'
        console.error('Error deleting customer:', errorMsg)

        if (errorMsg.toLowerCase().includes('foreign key') || errorMsg.toLowerCase().includes('referenced') || errorMsg.toLowerCase().includes('dependent')) {
          setError('Cannot delete this customer because they are referenced in other records (e.g., invoices, orders, or child hierarchy). Please remove those references first.')
        } else {
          setError(errorMsg)
        }
        setDeleteConfirmId(null)
        return
      }

      // Success
      setSuccess('Customer deleted successfully')
      setDeleteConfirmId(null)
      await fetchCustomers() // Refresh list
      return


    } catch (err: any) {
      console.error('Error in handleDelete:', err)
      setError(err.message || 'Failed to delete customer')
      setDeleteConfirmId(null)
    } finally {
      setDeleting(false)
    }
  }

  // Get level badge color
  const getLevelBadgeClass = (level: string | null | undefined) => {
    const isDark = resolvedTheme === 'dark';
    switch (level) {
      case 'cf':
        return isDark ? 'bg-purple-600 text-white border-purple-600' : 'bg-purple-100 text-purple-700 border-purple-200'
      case 'ss':
        return isDark ? 'bg-blue-600 text-white border-blue-600' : 'bg-blue-100 text-blue-700 border-blue-200'
      case 'dbr':
        return isDark ? 'bg-cyan-600 text-white border-cyan-600' : 'bg-cyan-100 text-cyan-700 border-cyan-200'
      case 'retailer':
        return isDark ? 'bg-amber-600 text-white border-amber-600' : 'bg-amber-100 text-amber-700 border-amber-200'
      default:
        return isDark ? 'bg-gray-600 text-white border-gray-600' : 'bg-gray-100 text-gray-600 border-gray-200'
    }
  }

  const getLevelLabel = (level: string | null | undefined) => {
    return CUSTOMER_LEVELS.find(l => l.value === level)?.label || 'N/A'
  }

  // Loading and error states
  if (!isSupabaseConfigured()) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 p-4">
        <div className="max-w-md w-full bg-white rounded-xl shadow-lg p-8 text-center">
          <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <AlertCircle className="text-red-600" size={32} />
          </div>
          <h1 className="text-xl font-bold text-gray-900 mb-2">Configuration Required</h1>
          <p className="text-gray-500 mb-6">Supabase is not configured. Please check your .env.local file.</p>
        </div>
      </div>
    )
  }

  if (authLoading || loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600 mx-auto mb-4"></div>
          <p className="text-gray-500">Loading customers...</p>
        </div>
      </div>
    )
  }

  if (authError) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 p-4">
        <div className="max-w-md w-full bg-white rounded-xl shadow-lg p-8 text-center">
          <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <AlertCircle className="text-red-600" size={32} />
          </div>
          <h1 className="text-xl font-bold text-gray-900 mb-2">Authentication Error</h1>
          <p className="text-gray-500 mb-6">{authError}</p>
          <button onClick={() => router.push('/login')} className="btn btn-primary w-full">Back to Login</button>
        </div>
      </div>
    )
  }

  if (!user || !isSuperadmin) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 p-4">
        <div className="max-w-md w-full bg-white rounded-xl shadow-lg p-8 text-center">
          <div className="w-16 h-16 bg-yellow-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <AlertCircle className="text-yellow-600" size={32} />
          </div>
          <h1 className="text-xl font-bold text-gray-900 mb-2">Access Denied</h1>
          <p className="text-gray-500 mb-6">Only Superadmins can access the Customer Management page.</p>
          <button onClick={() => router.push('/dashboard')} className="bg-primary-600 text-white px-4 py-2 rounded-lg hover:bg-primary-700 transition-colors w-full font-medium">Back to Dashboard</button>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-slate-900">
      <Sidebar userRole={profile?.role} isOpen={isSidebarOpen} onClose={() => setIsSidebarOpen(false)} />

      <div className="sidebar-offset transition-all duration-300">
        <Header userEmail={user.email} onSignOut={handleSignOut} onMenuClick={() => setIsSidebarOpen(true)} />

        <main className="p-6 md:p-8">
          {/* Page Header */}
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-6">
            <div>
              <h1 className="text-2xl md:text-3xl font-bold text-gray-900 dark:text-white flex items-center gap-3">
                <UserCircle className="text-primary-600" size={28} />
                Customer Management
              </h1>
              <p className="text-gray-500 dark:text-gray-400 mt-1">Manage your customers, levels, and contact information</p>
            </div>
            <div className="flex gap-3">
              <button
                onClick={fetchCustomers}
                className="inline-flex items-center gap-2 px-4 py-2.5 bg-white border border-gray-300 rounded-lg font-medium text-gray-700 hover:bg-gray-50 transition-colors"
                disabled={loading}
              >
                <RefreshCw size={18} className={loading ? 'animate-spin' : ''} />
                Refresh
              </button>
              <button
                onClick={openCreateForm}
                className="inline-flex items-center gap-2 px-4 py-2.5 bg-primary-600 text-white rounded-lg font-medium hover:bg-primary-700 transition-colors shadow-md"
              >
                <Plus size={18} />
                Add Customer
              </button>
            </div>
          </div>

          {/* Stats Cards */}
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4 mb-6">
            <div className="bg-white rounded-xl border border-gray-200 p-4 shadow-sm">
              <div className="flex items-center gap-3 mb-2">
                <div className="w-10 h-10 rounded-lg bg-primary-100 flex items-center justify-center">
                  <Users className="text-primary-600" size={20} />
                </div>
                <div>
                  <p className="text-2xl font-bold text-gray-900">{stats.total}</p>
                  <p className="text-xs text-gray-500 uppercase tracking-wider">Total</p>
                </div>
              </div>
            </div>
            <div className="bg-white rounded-xl border border-gray-200 p-4 shadow-sm">
              <div className="flex items-center gap-3 mb-2">
                <div className="w-10 h-10 rounded-lg bg-green-100 flex items-center justify-center">
                  <CheckCircle className="text-green-600" size={20} />
                </div>
                <div>
                  <p className="text-2xl font-bold text-gray-900">{stats.active}</p>
                  <p className="text-xs text-gray-500 uppercase tracking-wider">Active</p>
                </div>
              </div>
            </div>
            {stats.byLevel.map(level => (
              <div key={level.value} className="bg-white dark:bg-slate-800 border border-gray-200 dark:border-slate-700 rounded-xl p-4 shadow-sm">
                <div className="flex items-center gap-3 mb-2">
                  <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${getLevelBadgeClass(level.value)}`}>
                    <span className="text-sm font-bold">{level.label}</span>
                  </div>
                  <div>
                    <p className="text-2xl font-bold text-gray-900 dark:text-white">{level.count}</p>
                    <p className="text-xs text-gray-500 dark:text-gray-400 uppercase tracking-wider">{level.label}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Status Messages */}
          {error && (
            <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg flex items-start gap-3">
              <AlertCircle className="text-red-600 shrink-0 mt-0.5" size={20} />
              <div>
                <p className="text-red-800 font-medium">Error</p>
                <p className="text-red-600 text-sm">{error}</p>
              </div>
              <button onClick={() => setError(null)} className="ml-auto text-red-400 hover:text-red-600">
                <X size={18} />
              </button>
            </div>
          )}

          {success && (
            <div className="mb-6 p-4 bg-green-50 border border-green-200 rounded-lg flex items-start gap-3">
              <CheckCircle className="text-green-600 shrink-0 mt-0.5" size={20} />
              <div>
                <p className="text-green-800 font-medium">Success</p>
                <p className="text-green-600 text-sm">{success}</p>
              </div>
              <button onClick={() => setSuccess(null)} className="ml-auto text-green-400 hover:text-green-600">
                <X size={18} />
              </button>
            </div>
          )}

          {/* Create/Edit Form Modal */}
          {showForm && (
            <div className="fixed inset-0 bg-gray-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4 animate-in fade-in duration-200">
              <div className="bg-white rounded-xl shadow-2xl w-full max-w-lg overflow-hidden animate-in zoom-in-95 duration-200">
                <div className="px-6 py-4 border-b border-gray-100 flex justify-between items-center bg-gradient-to-r from-primary-600 to-primary-700">
                  <h3 className="text-lg font-semibold text-white">
                    {editingCustomer ? 'Edit Customer' : 'Add New Customer'}
                  </h3>
                  <button onClick={closeForm} className="text-white/80 hover:text-white transition-colors bg-white/20 rounded-lg p-1 hover:bg-white/30">
                    <X size={20} />
                  </button>
                </div>

                <form onSubmit={handleSubmit} className="p-6 space-y-5">
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-gray-700">Customer Name *</label>
                    <input
                      type="text"
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      placeholder="Enter customer name"
                      className="w-full h-11 px-3 bg-white border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500 text-sm shadow-sm outline-none"
                      required
                      disabled={formLoading}
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <label className="text-sm font-medium text-gray-700">Phone</label>
                      <div className="relative">
                        <Phone className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
                        <input
                          type="text"
                          value={formData.phone}
                          onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                          placeholder="Phone number"
                          className="w-full h-11 pl-10 pr-3 bg-white border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500 text-sm shadow-sm outline-none"
                          disabled={formLoading}
                        />
                      </div>
                    </div>

                    <div className="space-y-2">
                      <label className="text-sm font-medium text-gray-700">Customer Level *</label>
                      <select
                        value={formData.customer_level}
                        onChange={(e) => setFormData({ ...formData, customer_level: e.target.value })}
                        className="w-full h-11 px-3 bg-white border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500 text-sm shadow-sm outline-none cursor-pointer"
                        required
                        disabled={formLoading}
                      >
                        <option value="">Select level...</option>
                        {CUSTOMER_LEVELS.map(level => (
                          <option key={level.value} value={level.value}>{level.fullLabel}</option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <label className="text-sm font-medium text-gray-700">Address</label>
                    <div className="relative">
                      <MapPin className="absolute left-3 top-3 text-gray-400" size={16} />
                      <textarea
                        value={formData.address}
                        onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                        placeholder="Customer address"
                        rows={3}
                        className="w-full pl-10 pr-3 py-2 bg-white border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500 text-sm shadow-sm outline-none resize-none"
                        disabled={formLoading}
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <label className="text-sm font-medium text-gray-700">GST Number</label>
                    <div className="relative">
                      <Building2 className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
                      <input
                        type="text"
                        value={formData.gstin}
                        onChange={(e) => {
                          // Auto-transform to uppercase while typing
                          setFormData({ ...formData, gstin: e.target.value.toUpperCase() })
                          // Clear error when user starts typing
                          if (gstinError) setGstinError(null)
                        }}
                        onBlur={(e) => {
                          // Trim spaces on blur
                          setFormData({ ...formData, gstin: e.target.value.trim() })
                        }}
                        placeholder="27ABCDE1234F2Z5"
                        className={`w-full h-11 pl-10 pr-3 bg-white border rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500 text-sm shadow-sm outline-none uppercase ${gstinError ? 'border-red-400 focus:ring-red-500/20 focus:border-red-500' : 'border-gray-300'
                          }`}
                        disabled={formLoading}
                      />
                    </div>
                    {gstinError && (
                      <p className="text-xs text-red-600 flex items-center gap-1 mt-1">
                        <AlertCircle size={12} />
                        {gstinError}
                      </p>
                    )}
                    <p className="text-xs text-gray-400">Optional. Enter valid 15-character GSTIN.</p>
                  </div>

                  {/* Login fields - only for CF/SS/DBR when creating */}
                  {!editingCustomer && ['cf', 'ss', 'dbr'].includes(formData.customer_level) && (
                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <label className="text-sm font-medium text-gray-700">Login Email *</label>
                        <input
                          type="email"
                          value={formData.email}
                          onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                          placeholder="user@example.com"
                          className="w-full h-11 px-3 bg-white border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500 text-sm shadow-sm outline-none"
                          disabled={formLoading}
                        />
                      </div>
                      <div className="space-y-2">
                        <label className="text-sm font-medium text-gray-700">Password *</label>
                        <input
                          type="password"
                          value={formData.password}
                          onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                          placeholder="Enter password"
                          className="w-full h-11 px-3 bg-white border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500 text-sm shadow-sm outline-none"
                          disabled={formLoading}
                        />
                      </div>
                    </div>
                  )}

                  {/* State selector - for CF/SS/DBR when creating */}
                  {!editingCustomer && ['cf', 'ss', 'dbr'].includes(formData.customer_level) && (
                    <div className="space-y-2">
                      <label className="text-sm font-medium text-gray-700">State *</label>
                      <select
                        value={formData.cf_state_id}
                        onChange={(e) => setFormData({ ...formData, cf_state_id: e.target.value })}
                        className="w-full h-11 px-3 bg-white border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500 text-sm shadow-sm outline-none cursor-pointer"
                        disabled={formLoading}
                      >
                        <option value="">Select state...</option>
                        {states.map(s => (
                          <option key={s.id} value={s.id}>{s.name}</option>
                        ))}
                      </select>
                    </div>
                  )}



                  {editingCustomer && (
                    <div className="space-y-2">
                      <label className="text-sm font-medium text-gray-700">Status</label>
                      <div className="flex gap-4">
                        <label className="flex items-center gap-2 cursor-pointer">
                          <input
                            type="radio"
                            name="status"
                            value="active"
                            checked={formData.status === 'active'}
                            onChange={(e) => setFormData({ ...formData, status: 'active' })}
                            className="w-4 h-4 text-primary-600 focus:ring-primary-500"
                          />
                          <span className="text-sm text-gray-700">Active</span>
                        </label>
                        <label className="flex items-center gap-2 cursor-pointer">
                          <input
                            type="radio"
                            name="status"
                            value="inactive"
                            checked={formData.status === 'inactive'}
                            onChange={(e) => setFormData({ ...formData, status: 'inactive' })}
                            className="w-4 h-4 text-primary-600 focus:ring-primary-500"
                          />
                          <span className="text-sm text-gray-700">Inactive</span>
                        </label>
                      </div>
                    </div>
                  )}

                  <div className="pt-4 flex gap-3 justify-end">
                    <button
                      type="button"
                      onClick={closeForm}
                      className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 shadow-sm transition-colors"
                      disabled={formLoading}
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      className="px-4 py-2 text-sm font-medium text-white bg-primary-600 rounded-lg hover:bg-primary-700 shadow-md transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
                      disabled={formLoading || !formData.name.trim() || !formData.customer_level}
                    >
                      {formLoading ? (
                        <>
                          <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                          Saving...
                        </>
                      ) : (
                        editingCustomer ? 'Update Customer' : 'Add Customer'
                      )}
                    </button>
                  </div>
                </form>
              </div>
            </div>
          )}

          {/* Delete Confirmation Modal */}
          {deleteConfirmId && (
            <div className="fixed inset-0 bg-gray-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4 animate-in fade-in duration-200">
              <div className="bg-white rounded-xl shadow-2xl w-full max-w-md overflow-hidden animate-in zoom-in-95 duration-200">
                <div className="px-6 py-4 border-b border-gray-100 flex justify-between items-center bg-red-50">
                  <h3 className="text-lg font-semibold text-red-800">Confirm Delete</h3>
                  <button onClick={() => setDeleteConfirmId(null)} className="text-red-400 hover:text-red-600 transition-colors">
                    <X size={20} />
                  </button>
                </div>
                <div className="p-6">
                  <p className="text-gray-700 mb-4">Are you sure you want to delete this customer? This action cannot be undone.</p>
                  <div className="flex gap-3 justify-end">
                    <button
                      onClick={() => setDeleteConfirmId(null)}
                      className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
                      disabled={deleting}
                    >
                      Cancel
                    </button>
                    <button
                      onClick={() => handleDelete(deleteConfirmId)}
                      className="px-4 py-2 text-sm font-medium text-white bg-red-600 rounded-lg hover:bg-red-700 transition-colors flex items-center gap-2 disabled:opacity-50"
                      disabled={deleting}
                    >
                      {deleting ? (
                        <>
                          <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                          Deleting...
                        </>
                      ) : (
                        <>
                          <Trash2 size={16} />
                          Delete
                        </>
                      )}
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Filters & Search */}
          <div className="bg-white dark:bg-slate-800 rounded-xl border border-gray-200 dark:border-slate-700 shadow-sm mb-6 overflow-hidden">
            <div className="px-6 py-4 border-b border-gray-100 dark:border-slate-700 bg-gray-50/50 dark:bg-slate-800/50">
              <div className="flex flex-col md:flex-row gap-4">
                {/* Search */}
                <div className="flex-1 relative">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                  <input
                    type="text"
                    placeholder="Search by name, phone, or address..."
                    value={searchFilter}
                    onChange={(e) => setSearchFilter(e.target.value)}
                    className="w-full pl-10 pr-4 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-primary-500 text-sm transition-all"
                  />
                </div>

                {/* Level Filter */}
                <div className="relative">
                  <Filter className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                  <select
                    value={levelFilter}
                    onChange={(e) => setLevelFilter(e.target.value)}
                    className="pl-10 pr-8 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-primary-500 text-sm bg-white cursor-pointer appearance-none min-w-[160px]"
                  >
                    <option value="">All Levels</option>
                    {CUSTOMER_LEVELS.map(level => (
                      <option key={level.value} value={level.value}>{level.fullLabel}</option>
                    ))}
                  </select>
                  <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" size={16} />
                </div>

                {/* Status Filter */}
                <div className="flex items-center gap-2 bg-gray-100 rounded-lg p-1">
                  <button
                    onClick={() => setStatusFilter('all')}
                    className={`px-3 py-1.5 rounded-md text-sm font-medium transition-all ${statusFilter === 'all' ? 'bg-white text-gray-900 shadow-sm' : 'text-gray-600 hover:text-gray-900'}`}
                  >
                    All
                  </button>
                  <button
                    onClick={() => setStatusFilter('active')}
                    className={`px-3 py-1.5 rounded-md text-sm font-medium transition-all ${statusFilter === 'active' ? 'bg-white text-green-700 shadow-sm' : 'text-gray-600 hover:text-gray-900'}`}
                  >
                    Active
                  </button>
                  <button
                    onClick={() => setStatusFilter('inactive')}
                    className={`px-3 py-1.5 rounded-md text-sm font-medium transition-all ${statusFilter === 'inactive' ? 'bg-white text-red-700 shadow-sm' : 'text-gray-600 hover:text-gray-900'}`}
                  >
                    Inactive
                  </button>
                </div>
              </div>
            </div>

            {/* Results Count */}
            <div className="px-6 py-3 bg-gray-50/30 dark:bg-slate-800/50 border-b border-gray-100 dark:border-slate-700 flex items-center justify-between">
              <p className="text-sm text-gray-600 dark:text-gray-400">
                Showing <span className="font-semibold text-gray-900 dark:text-white">{filteredCustomers.length}</span> of <span className="font-semibold text-gray-900 dark:text-white">{customers.length}</span> customers
              </p>
              {(searchFilter || levelFilter || statusFilter !== 'all') && (
                <button
                  onClick={() => {
                    setSearchFilter('')
                    setLevelFilter('')
                    setStatusFilter('all')
                  }}
                  className="text-sm text-primary-600 hover:text-primary-700 font-medium"
                >
                  Clear filters
                </button>
              )}
            </div>

            {/* Customer Table */}
            {filteredCustomers.length === 0 ? (
              <div className="p-12 text-center">
                <UserCircle className="mx-auto text-gray-300 mb-3" size={48} />
                <p className="text-gray-500 font-medium">No customers found</p>
                <p className="text-gray-400 text-sm mt-1">Try adjusting your search or filters</p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full min-w-[800px]">
                  <thead>
                    <tr className="bg-gray-50/50 dark:bg-slate-700 border-b border-gray-200 dark:border-slate-600 text-xs uppercase tracking-wider text-gray-500 dark:text-gray-300 font-semibold">
                      <th className="px-6 py-4 text-left">Customer</th>
                      <th className="px-6 py-4 text-left">Contact</th>
                      <th className="px-6 py-4 text-left">GSTIN</th>
                      <th className="px-6 py-4 text-center">Level</th>
                      <th className="px-6 py-4 text-center">Status</th>
                      <th className="px-6 py-4 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100 dark:divide-slate-700">
                    {filteredCustomers.map((customer) => (
                      <tr key={customer.id} className="hover:bg-gray-50/50 dark:hover:bg-slate-700/50 transition-colors group">
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-full bg-gradient-to-br from-primary-400 to-primary-600 flex items-center justify-center text-white font-semibold text-sm">
                              {customer.name.charAt(0).toUpperCase()}
                            </div>
                            <div>
                              <p className="font-semibold text-gray-900 dark:text-white">{customer.name}</p>
                              {customer.address && (
                                <p className="text-xs text-gray-500 dark:text-gray-400 truncate max-w-[200px]">{customer.address}</p>
                              )}
                            </div>
                          </div>
                        </td>
                        <td className="px-6 py-4">
                          {customer.phone ? (
                            <div className="flex items-center gap-2 text-sm text-gray-700 dark:text-gray-300">
                              <Phone size={14} className="text-gray-400" />
                              {customer.phone}
                            </div>
                          ) : (
                            <span className="text-sm text-gray-400">No phone</span>
                          )}
                        </td>
                        <td className="px-6 py-4">
                          {customer.gstin ? (
                            <span className="text-sm font-mono text-gray-700 dark:text-gray-300 bg-gray-100 dark:bg-slate-600 px-2 py-1 rounded">
                              {customer.gstin}
                            </span>
                          ) : (
                            <span className="text-sm text-gray-400">—</span>
                          )}
                        </td>
                        <td className="px-6 py-4 text-center">
                          <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold border ${getLevelBadgeClass(customer.customer_level)}`}>
                            {getLevelLabel(customer.customer_level)}
                          </span>
                        </td>
                        <td className="px-6 py-4 text-center">
                          <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold ${customer.status === 'active'
                            ? (resolvedTheme === 'dark' ? 'bg-green-600 text-white border-green-600' : 'bg-green-100 text-green-700 border-green-200')
                            : (resolvedTheme === 'dark' ? 'bg-red-600 text-white border-red-600' : 'bg-red-100 text-red-700 border-red-200')
                            }`}>
                            {customer.status === 'active' ? 'Active' : 'Inactive'}
                          </span>
                        </td>
                        <td className="px-6 py-4">
                          <div className="flex items-center justify-end gap-2">
                            <button
                              onClick={() => openEditForm(customer)}
                              className="p-2 text-gray-500 dark:text-gray-400 hover:text-primary-600 dark:hover:text-white hover:bg-primary-50 dark:hover:bg-primary-600/20 rounded-lg transition-colors"
                              title="Edit"
                            >
                              <Edit3 size={16} />
                            </button>
                            <button
                              onClick={() => setDeleteConfirmId(customer.id)}
                              className="p-2 text-gray-500 dark:text-gray-400 hover:text-red-600 dark:hover:text-white hover:bg-red-50 dark:hover:bg-red-600/20 rounded-lg transition-colors"
                              title="Delete"
                            >
                              <Trash2 size={16} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </main>
      </div>
    </div>
  )
}
