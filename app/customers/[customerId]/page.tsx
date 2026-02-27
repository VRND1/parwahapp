'use client'

/**
 * Customer Detail Page
 * 
 * Shows comprehensive information about a specific customer:
 * - Customer profile info (hero card)
 * - Customer inventory (from customer_inventory table)
 * - Order history
 * - Payment history
 * - Sales summary
 */

import { useEffect, useState, useCallback, useRef, useMemo } from 'react'
import { useRouter, useParams } from 'next/navigation'
import { useAuth, isSupabaseConfigured, signOut } from '@/lib/auth'
import { supabase } from '@/lib/supabase'
import { getProductConversions, fetchProducts, fetchProductCategories, type Product, type ProductCategory } from '@/lib/product-data'
import { Sidebar } from '../../components/dashboard/Sidebar'
import { Header } from '../../components/dashboard/Header'
import {
    UserCircle,
    Package,
    ShoppingCart,
    CreditCard,
    TrendingUp,
    AlertCircle,
    ArrowLeft,
    Phone,
    MapPin,
    Building2,
    Calendar,
    ChevronDown,
    ChevronUp,
    ChevronRight,
    Search,
    RefreshCw,
    Layers,
    IndianRupee,
    FileText,
    Ban,
    Mail,
    Hash,
    Clock,
    BarChart3,
    ArrowUpRight
} from 'lucide-react'

// ─── Types ────────────────────────────────────────────────────────────────────

interface CustomerDetail {
    id: string
    name: string
    phone: string | null
    address: string | null
    status: string
    customer_level: string | null
    parent_id: string | null
    default_price_list_id: string | null
    gstin: string | null
    email: string | null
    created_at: string
    updated_at: string
}

interface CustomerInventoryItem {
    id: string
    customer_id: string
    product_id: string
    sku: string
    product_name: string
    quantity: number
    updated_at: string
    category_name?: string
}

interface CustomerOrder {
    id: string
    order_number: string
    status: string
    total_amount: number
    paid_amount: number
    payment_status: string
    dispatch_status: string
    created_at: string
    item_count?: number
}

interface CustomerPayment {
    id: string
    order_id: string
    amount: number
    payment_mode: string
    receipt_no: string | null
    payment_date: string
    status: string
    reference_note: string | null
    remarks: string | null
    created_at: string
    order_number?: string
}

// ─── Config ───────────────────────────────────────────────────────────────────

const LEVEL_CONFIG: Record<string, { label: string; fullLabel: string; gradient: string; textColor: string; bgClass: string; dotColor: string }> = {
    cf: { label: 'CF', fullLabel: 'C&F Agent', gradient: 'from-purple-500 to-purple-600', textColor: 'text-purple-700', bgClass: 'bg-purple-50 text-purple-700 border-purple-200', dotColor: 'bg-purple-500' },
    ss: { label: 'SS', fullLabel: 'Super Stockist', gradient: 'from-blue-500 to-blue-600', textColor: 'text-blue-700', bgClass: 'bg-blue-50 text-blue-700 border-blue-200', dotColor: 'bg-blue-500' },
    dbr: { label: 'DBR', fullLabel: 'Distributor', gradient: 'from-cyan-500 to-teal-600', textColor: 'text-teal-700', bgClass: 'bg-teal-50 text-teal-700 border-teal-200', dotColor: 'bg-teal-500' },
    retailer: { label: 'Retailer', fullLabel: 'Retailer', gradient: 'from-amber-500 to-orange-500', textColor: 'text-amber-700', bgClass: 'bg-amber-50 text-amber-700 border-amber-200', dotColor: 'bg-amber-500' },
}

type TabId = 'inventory' | 'orders' | 'payments' | 'sales'

// ─── Helpers ──────────────────────────────────────────────────────────────────

function formatINR(value: number): string {
    if (value >= 10000000) return `₹${(value / 10000000).toFixed(2)}Cr`
    if (value >= 100000) return `₹${(value / 100000).toFixed(2)}L`
    return `₹${value.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`
}

function formatDate(d: string): string {
    return new Date(d).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })
}

function formatRelativeTime(timestamp: string): string {
    const date = new Date(timestamp)
    const now = new Date()
    const diffMs = now.getTime() - date.getTime()
    const diffDays = Math.floor(diffMs / 86400000)
    if (diffDays < 1) return 'Today'
    if (diffDays === 1) return 'Yesterday'
    if (diffDays < 7) return `${diffDays}d ago`
    return date.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })
}

function getStatusStyle(status: string): string {
    const map: Record<string, string> = {
        confirmed: 'bg-emerald-50 text-emerald-700 border-emerald-200',
        processing: 'bg-blue-50 text-blue-700 border-blue-200',
        dispatched: 'bg-purple-50 text-purple-700 border-purple-200',
        completed: 'bg-emerald-50 text-emerald-700 border-emerald-200',
        cancelled: 'bg-red-50 text-red-700 border-red-200',
        draft: 'bg-gray-50 text-gray-600 border-gray-200',
        pending: 'bg-amber-50 text-amber-700 border-amber-200',
        submitted: 'bg-orange-50 text-orange-700 border-orange-200',
        new: 'bg-amber-50 text-amber-700 border-amber-200',
    }
    return map[status] || 'bg-gray-50 text-gray-600 border-gray-200'
}

function getPaymentStatusStyle(ps: string): string {
    if (ps === 'paid') return 'bg-emerald-50 text-emerald-700 border-emerald-200'
    if (ps === 'partial') return 'bg-amber-50 text-amber-700 border-amber-200'
    return 'bg-red-50 text-red-700 border-red-200'
}

// ─── Main Component ───────────────────────────────────────────────────────────

export default function CustomerDetailPage() {
    const { user, profile, loading: authLoading } = useAuth()
    const router = useRouter()
    const params = useParams()
    const customerId = params?.customerId as string

    const [isSidebarOpen, setIsSidebarOpen] = useState(false)

    // Data states
    const [customer, setCustomer] = useState<CustomerDetail | null>(null)
    const [parentCustomer, setParentCustomer] = useState<{ id: string; name: string; customer_level: string | null } | null>(null)
    const [inventory, setInventory] = useState<CustomerInventoryItem[]>([])
    const [orders, setOrders] = useState<CustomerOrder[]>([])
    const [payments, setPayments] = useState<CustomerPayment[]>([])
    const [invoices, setInvoices] = useState<any[]>([])

    // Product/UOM states
    const [products, setProducts] = useState<Product[]>([])
    const [categories, setCategories] = useState<ProductCategory[]>([])
    const [uomConversions, setUomConversions] = useState<Record<string, Record<string, number>>>({})
    const [categoryDisplayUom, setCategoryDisplayUom] = useState<Record<string, string>>({})

    // UI states
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState<string | null>(null)
    const [activeTab, setActiveTab] = useState<TabId>('orders')
    const [inventorySearch, setInventorySearch] = useState('')
    const [expandedCategories, setExpandedCategories] = useState<Record<string, boolean>>({})
    const [refreshing, setRefreshing] = useState(false)
    const conversionsFetchedRef = useRef(false)

    const mountedRef = useRef(true)
    const isSuperadmin = useMemo(() => profile?.role === 'superadmin' || profile?.role === 'operations_admin', [profile?.role])

    const handleSignOut = async () => {
        await signOut()
        router.push('/login')
    }

    // ─── Data Fetching ────────────────────────────────────────────────────

    const fetchCustomer = useCallback(async () => {
        if (!supabase || !customerId) return null
        const { data, error } = await supabase
            .from('customers')
            .select('*')
            .eq('id', customerId)
            .single()
        if (error) throw new Error(`Failed to fetch customer: ${error.message}`)
        return data as CustomerDetail
    }, [customerId])

    const fetchParentCustomer = useCallback(async (parentId: string) => {
        if (!supabase || !parentId) return null
        const { data } = await supabase
            .from('customers')
            .select('id, name, customer_level')
            .eq('id', parentId)
            .single()
        return data
    }, [])

    const fetchInventory = useCallback(async () => {
        if (!supabase || !customerId) return []
        const { data, error } = await supabase
            .from('customer_inventory')
            .select('id, customer_id, product_id, sku, product_name, quantity, updated_at')
            .eq('customer_id', customerId)
            .gt('quantity', 0)
            .order('product_name')

        if (error) {
            if (error.code === '42P01' || error.message?.includes('does not exist')) return []
            console.error('Error fetching customer inventory:', error)
            return []
        }

        if (data && data.length > 0) {
            const productIds = Array.from(new Set(data.map(item => item.product_id)))
            const { data: products } = await supabase
                .from('products').select('id, category_id').in('id', productIds)
            const categoryIds = Array.from(new Set((products || []).map((p: any) => p.category_id).filter(Boolean)))
            let categoriesMap: Record<string, string> = {}
            if (categoryIds.length > 0) {
                const { data: categories } = await supabase
                    .from('product_categories').select('id, name').in('id', categoryIds)
                if (categories) categories.forEach(c => { categoriesMap[c.id] = c.name })
            }
            const productCategoryMap: Record<string, string | undefined> = {}
                ; (products || []).forEach((p: any) => {
                    productCategoryMap[p.id] = p.category_id ? categoriesMap[p.category_id] : undefined
                })
            return data.map(item => ({
                ...item,
                category_name: productCategoryMap[item.product_id] || 'Uncategorized'
            })) as CustomerInventoryItem[]
        }
        return (data || []) as CustomerInventoryItem[]
    }, [customerId])

    const fetchOrders = useCallback(async () => {
        if (!supabase || !customerId) return []

        // Try to fetch with soft-delete filter
        const result = await supabase
            .from('orders')
            .select('id, order_number, status, total_amount, paid_amount, payment_status, dispatch_status, created_at, order_items(id)')
            .eq('customer_id', customerId)
            .is('deleted_at', null)
            .order('created_at', { ascending: false })
            .limit(100)

        // Fallback if deleted_at column doesn't exist
        const isColumnMissing = result.error && (result.error.code === '42703' || result.error.message?.includes('deleted_at'))

        let finalData = result.data
        if (isColumnMissing) {
            const fallback = await supabase
                .from('orders')
                .select('id, order_number, status, total_amount, paid_amount, payment_status, dispatch_status, created_at, order_items(id)')
                .eq('customer_id', customerId)
                .order('created_at', { ascending: false })
                .limit(100)
            finalData = fallback.data
            if (fallback.error) console.error('Error fetching orders (fallback):', fallback.error)
        } else if (result.error) {
            console.error('Error fetching orders:', result.error)
        }

        return (finalData || []).map((order: any) => ({
            ...order, item_count: order.order_items?.length || 0, order_items: undefined
        }))
    }, [customerId])

    const fetchPayments = useCallback(async () => {
        if (!supabase || !customerId) return []
        const { data: customerOrders } = await supabase
            .from('orders').select('id, order_number').eq('customer_id', customerId)
        if (!customerOrders || customerOrders.length === 0) return []
        const orderIds = customerOrders.map(o => o.id)
        const orderNumberMap: Record<string, string> = {}
        customerOrders.forEach(o => { orderNumberMap[o.id] = o.order_number })
        const { data, error } = await supabase
            .from('order_payments')
            .select('id, order_id, amount, payment_mode, receipt_no, payment_date, status, reference_note, remarks, created_at')
            .in('order_id', orderIds)
            .order('created_at', { ascending: false })
            .limit(100)
        if (error) { console.error('Error fetching payments:', error); return [] }
        return (data || []).map(p => ({ ...p, order_number: orderNumberMap[p.order_id] || 'N/A' }))
    }, [customerId])

    const fetchInvoices = useCallback(async () => {
        if (!supabase || !customerId) return []
        const { data: customerOrders } = await supabase
            .from('orders').select('id').eq('customer_id', customerId)
        if (!customerOrders || customerOrders.length === 0) return []
        const orderIds = customerOrders.map(o => o.id)
        const { data, error } = await supabase
            .from('invoices')
            .select('order_id, total_amount')
            .in('order_id', orderIds)
            .neq('status', 'cancelled')
        if (error) { console.error('Error fetching invoices:', error); return [] }
        return data || []
    }, [customerId])

    const loadAllData = useCallback(async () => {
        if (!mountedRef.current) return
        setLoading(true); setError(null)
        try {
            const customerData = await fetchCustomer()
            if (!customerData) { setError('Customer not found'); setLoading(false); return }
            if (mountedRef.current) setCustomer(customerData)
            if (customerData.parent_id) {
                const parent = await fetchParentCustomer(customerData.parent_id)
                if (mountedRef.current && parent) setParentCustomer(parent)
            }
            const [inventoryData, ordersData, paymentsData, invoicesData, productsData, categoriesData] = await Promise.all([
                fetchInventory(), fetchOrders(), fetchPayments(), fetchInvoices(),
                fetchProducts(false), fetchProductCategories()
            ])
            if (mountedRef.current) {
                setInventory(inventoryData); setOrders(ordersData); setPayments(paymentsData)
                setInvoices(invoicesData); setProducts(productsData); setCategories(categoriesData)
                const cats: Record<string, boolean> = {}
                inventoryData.forEach(item => { cats[item.category_name || 'Uncategorized'] = true })
                setExpandedCategories(cats)
                // Initialize UOM display to CARTON for all categories
                const uomDefaults: Record<string, string> = {}
                categoriesData.forEach(c => { uomDefaults[c.name] = 'CARTON' })
                uomDefaults['Uncategorized'] = 'CARTON'
                setCategoryDisplayUom(uomDefaults)
            }
        } catch (err: any) {
            console.error('Error loading customer data:', err)
            if (mountedRef.current) setError(err.message || 'Failed to load customer data')
        } finally {
            if (mountedRef.current) setLoading(false)
        }
    }, [fetchCustomer, fetchParentCustomer, fetchInventory, fetchOrders, fetchPayments, fetchInvoices])

    const handleRefresh = async () => { setRefreshing(true); await loadAllData(); setRefreshing(false) }

    useEffect(() => {
        mountedRef.current = true
        if (!authLoading && !user) { router.push('/login'); return }
        if (!authLoading && profile && profile.status === 'inactive') { router.push('/login?error=inactive'); return }
        if (!authLoading && user && profile && isSuperadmin && customerId) loadAllData()
        return () => { mountedRef.current = false }
    }, [user, profile, authLoading, isSuperadmin, customerId, router, loadAllData])

    // ─── Batch fetch UOM conversions ──────────────────────────────────────
    useEffect(() => {
        if (inventory.length === 0 || products.length === 0 || conversionsFetchedRef.current) return
        conversionsFetchedRef.current = true
        const productIds = new Set<string>()
        inventory.forEach(item => {
            const product = products.find(p => p.sku === item.sku || p.id === item.product_id)
            if (product) productIds.add(product.id)
        })
        if (productIds.size > 0) {
            Promise.all(Array.from(productIds).map(async pid => {
                const conv = await getProductConversions(pid)
                return { pid, conv }
            })).then(results => {
                if (mountedRef.current) {
                    const newConversions: Record<string, Record<string, number>> = {}
                    results.forEach(r => { newConversions[r.pid] = r.conv })
                    setUomConversions(newConversions)
                }
            })
        }
    }, [inventory, products])

    // ─── UOM Helpers ──────────────────────────────────────────────────────
    const formatQuantityForDisplay = useCallback((pcsQuantity: number, productId: string | undefined, displayUom: string = 'CARTON'): { value: number; formatted: string; uom: string } => {
        if (!productId || displayUom === 'PCS') return { value: pcsQuantity, uom: 'PCS', formatted: pcsQuantity.toLocaleString() }
        const conversions = uomConversions[productId] || {}
        let factor = conversions[displayUom] || 1
        if (factor <= 0) factor = 1
        const converted = pcsQuantity / factor
        const rounded = Math.round(converted * 100) / 100
        const display = Number.isInteger(rounded) ? rounded.toString() : rounded.toFixed(2).replace(/\.?0+$/, '')
        return { value: rounded, uom: displayUom, formatted: display }
    }, [uomConversions])

    const getCategoryUoms = useCallback((categoryName: string): string[] => {
        const categoryItems = inventory.filter(i => (i.category_name || 'Uncategorized') === categoryName)
        const uomSet = new Set<string>(['PCS'])
        categoryItems.forEach(item => {
            const product = products.find(p => p.sku === item.sku || p.id === item.product_id)
            if (product) {
                const conv = uomConversions[product.id]
                if (conv) Object.keys(conv).forEach(uom => { if (uom !== 'PCS') uomSet.add(uom) })
            }
        })
        const priority = ['PCS', 'SHEET', 'JAR', 'BOX', 'CARTON']
        return Array.from(uomSet).sort((a, b) => {
            const iA = priority.indexOf(a), iB = priority.indexOf(b)
            if (iA !== -1 && iB !== -1) return iA - iB
            if (iA !== -1) return -1
            if (iB !== -1) return 1
            return a.localeCompare(b)
        })
    }, [inventory, products, uomConversions])

    // ─── Computed Values ──────────────────────────────────────────────────

    const stats = useMemo(() => {
        let totalOrderValue = 0
        orders.forEach(order => {
            const orderInvoices = invoices.filter(i => i.order_id === order.id)
            if (orderInvoices.length > 0) {
                totalOrderValue += orderInvoices.reduce((sum, inv) => sum + (Number(inv.total_amount) || 0), 0)
            } else {
                totalOrderValue += (Number(order.total_amount) || 0)
            }
        })
        const totalPaid = payments.reduce((sum, p) => sum + (p.amount || 0), 0)
        const outstanding = totalOrderValue - totalPaid
        // Calculate total cartons
        let totalCartons = 0
        inventory.forEach(item => {
            const product = products.find(p => p.sku === item.sku || p.id === item.product_id)
            if (product) {
                const conv = uomConversions[product.id]
                const cartonFactor = conv?.['CARTON'] || 1
                totalCartons += item.quantity / cartonFactor
            } else {
                totalCartons += item.quantity
            }
        })
        return {
            totalOrderValue, totalPaid,
            totalCartons: Math.round(totalCartons * 100) / 100,
            uniqueProducts: inventory.length,
            totalOrders: orders.length,
            outstanding: outstanding > 0 ? outstanding : 0
        }
    }, [orders, payments, inventory, invoices, products, uomConversions])

    const groupedInventory = useMemo(() => {
        let filtered = inventory
        if (inventorySearch) {
            const s = inventorySearch.toLowerCase()
            filtered = filtered.filter(i => i.product_name.toLowerCase().includes(s) || i.sku.toLowerCase().includes(s))
        }
        const groups: Record<string, CustomerInventoryItem[]> = {}
        filtered.forEach(item => {
            const cat = item.category_name || 'Uncategorized'
            if (!groups[cat]) groups[cat] = []
            groups[cat].push(item)
        })
        return groups
    }, [inventory, inventorySearch])

    // ─── Loading / Error States ───────────────────────────────────────────

    if (!isSupabaseConfigured()) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-gray-50 p-4">
                <div className="max-w-md w-full bg-white rounded-2xl shadow-xl p-8 text-center border border-gray-100">
                    <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
                        <AlertCircle className="text-red-600" size={32} />
                    </div>
                    <h1 className="text-xl font-bold text-gray-900 mb-2">Configuration Required</h1>
                    <p className="text-gray-500 mb-6 text-sm">Supabase is not configured.</p>
                </div>
            </div>
        )
    }

    if (authLoading || loading) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-gray-50">
                <div className="text-center">
                    <div className="relative w-16 h-16 mx-auto mb-4">
                        <div className="absolute inset-0 rounded-full border-4 border-primary-200"></div>
                        <div className="absolute inset-0 rounded-full border-4 border-primary-600 border-t-transparent animate-spin"></div>
                    </div>
                    <p className="text-gray-500 text-sm font-medium">Loading customer details...</p>
                </div>
            </div>
        )
    }

    if (!user || !isSuperadmin) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-gray-50 p-4">
                <div className="max-w-md w-full bg-white rounded-2xl shadow-xl p-8 text-center border border-gray-100">
                    <div className="w-16 h-16 bg-yellow-100 rounded-full flex items-center justify-center mx-auto mb-4">
                        <Ban className="text-yellow-600" size={32} />
                    </div>
                    <h1 className="text-xl font-bold text-gray-900 mb-2">Access Denied</h1>
                    <p className="text-gray-500 mb-6 text-sm">Only Superadmins can access this page.</p>
                    <button onClick={() => router.push('/dashboard')} className="btn btn-primary w-full py-2.5 rounded-xl">Back to Dashboard</button>
                </div>
            </div>
        )
    }

    if (error || !customer) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-gray-50 p-4">
                <div className="max-w-md w-full bg-white rounded-2xl shadow-xl p-8 text-center border border-gray-100">
                    <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
                        <AlertCircle className="text-red-600" size={32} />
                    </div>
                    <h1 className="text-xl font-bold text-gray-900 mb-2">Error</h1>
                    <p className="text-gray-500 mb-6 text-sm">{error || 'Customer not found'}</p>
                    <button onClick={() => router.push('/customers')} className="btn btn-primary w-full py-2.5 rounded-xl">Back to Customers</button>
                </div>
            </div>
        )
    }

    const levelInfo = LEVEL_CONFIG[customer.customer_level || ''] || { label: 'N/A', fullLabel: 'Unknown', gradient: 'from-gray-400 to-gray-500', textColor: 'text-gray-600', bgClass: 'bg-gray-50 text-gray-600 border-gray-200', dotColor: 'bg-gray-400' }

    const tabs: { id: TabId; label: string; icon: any; count?: number }[] = [
        { id: 'orders', label: 'Orders', icon: ShoppingCart, count: stats.totalOrders },
        { id: 'payments', label: 'Payments', icon: CreditCard, count: payments.length },
        { id: 'inventory', label: 'Inventory', icon: Package, count: stats.uniqueProducts },
        { id: 'sales', label: 'Sales Summary', icon: TrendingUp },
    ]

    return (
        <div className="min-h-screen bg-gray-50 transition-colors duration-200">
            <Sidebar userRole={profile?.role} isOpen={isSidebarOpen} onClose={() => setIsSidebarOpen(false)} />

            <div className="sidebar-offset transition-all duration-300">
                <Header userEmail={user.email} onSignOut={handleSignOut} onMenuClick={() => setIsSidebarOpen(true)} />

                <main className="p-4 md:p-6 lg:p-8 max-w-[1400px] mx-auto">

                    {/* ─── Page Header ──────────────────────────────────────────── */}
                    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
                        <div className="flex items-center gap-4">
                            <button
                                onClick={() => router.push('/customers')}
                                className="w-10 h-10 rounded-xl bg-white border border-gray-200 flex items-center justify-center shadow-sm hover:shadow-md hover:bg-gray-50 transition-all duration-200"
                                title="Back to Customers"
                            >
                                <ArrowLeft size={16} className="text-gray-600" />
                            </button>
                            <div className="flex items-center gap-3">
                                {/* Customer Avatar */}
                                <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${levelInfo.gradient} flex items-center justify-center text-white font-bold text-lg shadow-lg shadow-${customer.customer_level === 'cf' ? 'purple' : customer.customer_level === 'ss' ? 'blue' : 'teal'}-500/25`}>
                                    {customer.name.charAt(0).toUpperCase()}
                                </div>
                                <div>
                                    <h1 className="text-xl md:text-2xl font-bold text-gray-900">{customer.name}</h1>
                                    <div className="flex items-center gap-2 mt-0.5">
                                        <span className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-md text-xs font-semibold border ${levelInfo.bgClass}`}>
                                            <span className={`w-1.5 h-1.5 rounded-full ${levelInfo.dotColor}`}></span>
                                            {levelInfo.fullLabel}
                                        </span>
                                        <span className={`inline-flex items-center px-2 py-0.5 rounded-md text-xs font-semibold border ${customer.status === 'active' ? 'bg-emerald-50 text-emerald-700 border-emerald-200' : 'bg-red-50 text-red-700 border-red-200'}`}>
                                            {customer.status}
                                        </span>
                                    </div>
                                </div>
                            </div>
                        </div>
                        <button
                            onClick={handleRefresh}
                            disabled={refreshing}
                            className="w-10 h-10 rounded-xl bg-white border border-gray-200 flex items-center justify-center shadow-sm hover:shadow-md hover:bg-gray-50 transition-all duration-200 disabled:opacity-50"
                            title="Refresh data"
                        >
                            <RefreshCw size={16} className={`text-gray-600 ${refreshing ? 'animate-spin' : ''}`} />
                        </button>
                    </div>

                    {/* ─── Customer Info Card ───────────────────────────────────── */}
                    <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden mb-6">
                        {/* Decorative gradient accent */}
                        <div className={`h-1 bg-gradient-to-r ${levelInfo.gradient} opacity-60`}></div>

                        <div className="p-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
                            {/* Contact */}
                            <div className="space-y-2.5">
                                <p className="text-xs font-semibold uppercase tracking-wider text-gray-400">Contact</p>
                                {customer.phone && (
                                    <div className="flex items-center gap-2.5 text-sm text-gray-700">
                                        <div className="w-7 h-7 rounded-lg bg-blue-50 flex items-center justify-center shrink-0">
                                            <Phone size={13} className="text-blue-500" />
                                        </div>
                                        <span className="font-medium">{customer.phone}</span>
                                    </div>
                                )}
                                {customer.email && (
                                    <div className="flex items-center gap-2.5 text-sm text-gray-700">
                                        <div className="w-7 h-7 rounded-lg bg-violet-50 flex items-center justify-center shrink-0">
                                            <Mail size={13} className="text-violet-500" />
                                        </div>
                                        <span className="truncate">{customer.email}</span>
                                    </div>
                                )}
                            </div>

                            {/* Address */}
                            <div className="space-y-2.5">
                                <p className="text-xs font-semibold uppercase tracking-wider text-gray-400">Address</p>
                                {customer.address ? (
                                    <div className="flex items-start gap-2.5 text-sm text-gray-700">
                                        <div className="w-7 h-7 rounded-lg bg-emerald-50 flex items-center justify-center shrink-0 mt-0.5">
                                            <MapPin size={13} className="text-emerald-500" />
                                        </div>
                                        <span className="line-clamp-3 leading-relaxed">{customer.address}</span>
                                    </div>
                                ) : (
                                    <p className="text-sm text-gray-400 italic">No address added</p>
                                )}
                            </div>

                            {/* Business Info */}
                            <div className="space-y-2.5">
                                <p className="text-xs font-semibold uppercase tracking-wider text-gray-400">Business Info</p>
                                {customer.gstin ? (
                                    <div className="flex items-center gap-2.5 text-sm text-gray-700">
                                        <div className="w-7 h-7 rounded-lg bg-amber-50 flex items-center justify-center shrink-0">
                                            <Hash size={13} className="text-amber-500" />
                                        </div>
                                        <span className="font-mono font-medium text-xs bg-gray-50 px-2 py-1 rounded-md border border-gray-100">{customer.gstin}</span>
                                    </div>
                                ) : (
                                    <p className="text-sm text-gray-400 italic">No GSTIN</p>
                                )}
                                {parentCustomer && (
                                    <div className="flex items-center gap-2.5 text-sm text-gray-700">
                                        <div className="w-7 h-7 rounded-lg bg-indigo-50 flex items-center justify-center shrink-0">
                                            <Building2 size={13} className="text-indigo-500" />
                                        </div>
                                        <div>
                                            <span className="text-gray-400 text-xs">Parent: </span>
                                            <button
                                                onClick={() => router.push(`/customers/${parentCustomer.id}`)}
                                                className="text-primary-600 hover:text-primary-700 font-semibold text-xs hover:underline"
                                            >
                                                {parentCustomer.name}
                                            </button>
                                        </div>
                                    </div>
                                )}
                            </div>

                            {/* Account */}
                            <div className="space-y-2.5">
                                <p className="text-xs font-semibold uppercase tracking-wider text-gray-400">Account</p>
                                <div className="flex items-center gap-2.5 text-sm text-gray-700">
                                    <div className="w-7 h-7 rounded-lg bg-gray-100 flex items-center justify-center shrink-0">
                                        <Calendar size={13} className="text-gray-500" />
                                    </div>
                                    <div>
                                        <span className="text-gray-400 text-xs block">Member since</span>
                                        <span className="font-medium text-xs">{formatDate(customer.created_at)}</span>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* ─── KPI Stats Row ────────────────────────────────────────── */}
                    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3 mb-6">
                        {[
                            { title: 'Orders', value: stats.totalOrders.toString(), icon: ShoppingCart, iconBg: 'bg-gradient-to-br from-blue-500 to-blue-600', showArrow: false },
                            { title: 'Total Value', value: formatINR(stats.totalOrderValue), icon: IndianRupee, iconBg: 'bg-gradient-to-br from-emerald-500 to-emerald-600', showArrow: false },
                            { title: 'Paid', value: formatINR(stats.totalPaid), icon: CreditCard, iconBg: 'bg-gradient-to-br from-teal-500 to-teal-600', showArrow: false },
                            { title: 'Outstanding', value: formatINR(stats.outstanding), icon: Clock, iconBg: stats.outstanding > 0 ? 'bg-gradient-to-br from-red-500 to-red-600' : 'bg-gradient-to-br from-gray-400 to-gray-500', showArrow: stats.outstanding > 0, isAlert: stats.outstanding > 0 },
                            { title: 'Stock (CTN)', value: stats.totalCartons.toLocaleString(), icon: Package, iconBg: 'bg-gradient-to-br from-violet-500 to-purple-600', showArrow: false },
                        ].map((kpi) => (
                            <div key={kpi.title} className="group relative bg-white rounded-2xl border border-gray-100 p-4 shadow-sm hover:shadow-lg transition-all duration-300 hover:-translate-y-0.5 overflow-hidden">
                                <div className={`absolute top-0 left-0 right-0 h-0.5 ${kpi.iconBg} opacity-60 rounded-t-2xl`}></div>
                                <div className="flex items-start justify-between">
                                    <div className="flex-1 min-w-0">
                                        <p className="text-[10px] font-semibold uppercase tracking-wider text-gray-400 mb-1.5">{kpi.title}</p>
                                        <h3 className={`text-lg font-bold truncate ${kpi.isAlert ? 'text-red-600' : 'text-gray-900'}`}>{kpi.value}</h3>
                                    </div>
                                    <div className={`w-9 h-9 rounded-xl ${kpi.iconBg} flex items-center justify-center shrink-0 shadow-sm`}>
                                        <kpi.icon size={16} className="text-white" />
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>

                    {/* ─── Tabs Content ─────────────────────────────────────────── */}
                    <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
                        {/* Tab Bar */}
                        <div className="border-b border-gray-100 px-5">
                            <div className="flex gap-1 overflow-x-auto">
                                {tabs.map(tab => (
                                    <button
                                        key={tab.id}
                                        onClick={() => setActiveTab(tab.id)}
                                        className={`flex items-center gap-2 px-4 py-3.5 text-sm font-semibold border-b-2 transition-all duration-200 whitespace-nowrap ${activeTab === tab.id
                                            ? 'border-primary-600 text-primary-600'
                                            : 'border-transparent text-gray-400 hover:text-gray-600 hover:border-gray-200'
                                            }`}
                                    >
                                        <tab.icon size={15} />
                                        {tab.label}
                                        {tab.count !== undefined && (
                                            <span className={`ml-0.5 text-[10px] font-bold px-1.5 py-0.5 rounded-full ${activeTab === tab.id ? 'bg-primary-100 text-primary-700' : 'bg-gray-100 text-gray-500'}`}>
                                                {tab.count}
                                            </span>
                                        )}
                                    </button>
                                ))}
                            </div>
                        </div>

                        <div className="p-5">

                            {/* ═══════ ORDERS TAB ═══════ */}
                            {activeTab === 'orders' && (
                                <div>
                                    {orders.length === 0 ? (
                                        <div className="flex flex-col items-center justify-center py-16 text-gray-400">
                                            <div className="w-16 h-16 rounded-2xl bg-gray-100 flex items-center justify-center mb-3">
                                                <ShoppingCart size={24} className="opacity-40" />
                                            </div>
                                            <p className="text-sm font-medium">No orders found</p>
                                            <p className="text-xs mt-1 opacity-60">Orders will appear here once placed</p>
                                        </div>
                                    ) : (
                                        <div className="overflow-x-auto -mx-5">
                                            <table className="w-full min-w-[700px]">
                                                <thead>
                                                    <tr className="border-b border-gray-100">
                                                        <th className="text-left text-xs font-semibold text-gray-400 uppercase tracking-wider px-5 py-3">Order</th>
                                                        <th className="text-left text-xs font-semibold text-gray-400 uppercase tracking-wider px-3 py-3">Date</th>
                                                        <th className="text-left text-xs font-semibold text-gray-400 uppercase tracking-wider px-3 py-3">Status</th>
                                                        <th className="text-right text-xs font-semibold text-gray-400 uppercase tracking-wider px-3 py-3">Amount</th>
                                                        <th className="text-left text-xs font-semibold text-gray-400 uppercase tracking-wider px-3 py-3">Payment</th>
                                                        <th className="text-left text-xs font-semibold text-gray-400 uppercase tracking-wider px-3 py-3">Dispatch</th>
                                                        <th className="text-center text-xs font-semibold text-gray-400 uppercase tracking-wider px-5 py-3">Items</th>
                                                    </tr>
                                                </thead>
                                                <tbody>
                                                    {orders.map(order => {
                                                        const orderInvoices = invoices.filter(i => i.order_id === order.id)
                                                        const displayAmount = orderInvoices.length > 0
                                                            ? orderInvoices.reduce((sum, inv) => sum + (Number(inv.total_amount) || 0), 0)
                                                            : (Number(order.total_amount) || 0)

                                                        return (
                                                            <tr
                                                                key={order.id}
                                                                className="border-b border-gray-50 last:border-0 hover:bg-gray-50/50 transition-colors cursor-pointer"
                                                                onClick={() => router.push(`/orders?highlight=${order.id}`)}
                                                            >
                                                                <td className="px-5 py-3.5">
                                                                    <span className="text-sm font-semibold text-primary-600 font-mono">{order.order_number}</span>
                                                                </td>
                                                                <td className="px-3 py-3.5">
                                                                    <span className="text-xs text-gray-500">{formatRelativeTime(order.created_at)}</span>
                                                                </td>
                                                                <td className="px-3 py-3.5">
                                                                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-md text-[11px] font-semibold border ${getStatusStyle(order.status)}`}>
                                                                        {order.status?.charAt(0).toUpperCase() + order.status?.slice(1)}
                                                                    </span>
                                                                </td>
                                                                <td className="px-3 py-3.5 text-right">
                                                                    <span className="text-sm font-bold text-gray-900">{formatINR(displayAmount)}</span>
                                                                </td>
                                                                <td className="px-3 py-3.5">
                                                                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-md text-[11px] font-semibold border ${getPaymentStatusStyle(order.payment_status || 'unpaid')}`}>
                                                                        {(order.payment_status || 'unpaid').charAt(0).toUpperCase() + (order.payment_status || 'unpaid').slice(1)}
                                                                    </span>
                                                                </td>
                                                                <td className="px-3 py-3.5">
                                                                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-md text-[11px] font-semibold border ${getStatusStyle(order.dispatch_status || 'not_dispatched')}`}>
                                                                        {(order.dispatch_status || 'pending').replace('_', ' ')}
                                                                    </span>
                                                                </td>
                                                                <td className="px-5 py-3.5 text-center">
                                                                    <span className="text-xs font-medium text-gray-500 bg-gray-100 px-2 py-0.5 rounded-full">{order.item_count}</span>
                                                                </td>
                                                            </tr>
                                                        )
                                                    })}
                                                </tbody>
                                            </table>
                                        </div>
                                    )}
                                </div>
                            )}

                            {/* ═══════ PAYMENTS TAB ═══════ */}
                            {activeTab === 'payments' && (
                                <div>
                                    {payments.length === 0 ? (
                                        <div className="flex flex-col items-center justify-center py-16 text-gray-400">
                                            <div className="w-16 h-16 rounded-2xl bg-gray-100 flex items-center justify-center mb-3">
                                                <CreditCard size={24} className="opacity-40" />
                                            </div>
                                            <p className="text-sm font-medium">No payments found</p>
                                            <p className="text-xs mt-1 opacity-60">Payments will appear here once recorded</p>
                                        </div>
                                    ) : (
                                        <div className="overflow-x-auto -mx-5">
                                            <table className="w-full min-w-[700px]">
                                                <thead>
                                                    <tr className="border-b border-gray-100">
                                                        <th className="text-left text-xs font-semibold text-gray-400 uppercase tracking-wider px-5 py-3">Receipt</th>
                                                        <th className="text-left text-xs font-semibold text-gray-400 uppercase tracking-wider px-3 py-3">Order</th>
                                                        <th className="text-left text-xs font-semibold text-gray-400 uppercase tracking-wider px-3 py-3">Date</th>
                                                        <th className="text-right text-xs font-semibold text-gray-400 uppercase tracking-wider px-3 py-3">Amount</th>
                                                        <th className="text-left text-xs font-semibold text-gray-400 uppercase tracking-wider px-3 py-3">Mode</th>
                                                        <th className="text-left text-xs font-semibold text-gray-400 uppercase tracking-wider px-3 py-3">Status</th>
                                                        <th className="text-left text-xs font-semibold text-gray-400 uppercase tracking-wider px-5 py-3">Reference</th>
                                                    </tr>
                                                </thead>
                                                <tbody>
                                                    {payments.map(payment => (
                                                        <tr key={payment.id} className="border-b border-gray-50 last:border-0 hover:bg-gray-50/50 transition-colors">
                                                            <td className="px-5 py-3.5">
                                                                <span className="text-sm font-mono font-medium text-gray-800">{payment.receipt_no || '—'}</span>
                                                            </td>
                                                            <td className="px-3 py-3.5">
                                                                <span className="text-sm font-semibold text-primary-600 font-mono">{payment.order_number}</span>
                                                            </td>
                                                            <td className="px-3 py-3.5">
                                                                <span className="text-xs text-gray-500">{formatDate(payment.payment_date || payment.created_at)}</span>
                                                            </td>
                                                            <td className="px-3 py-3.5 text-right">
                                                                <span className="text-sm font-bold text-emerald-700">{formatINR(payment.amount)}</span>
                                                            </td>
                                                            <td className="px-3 py-3.5">
                                                                <span className="text-xs font-medium px-2 py-1 bg-gray-50 text-gray-700 rounded-md border border-gray-100">{payment.payment_mode}</span>
                                                            </td>
                                                            <td className="px-3 py-3.5">
                                                                <span className={`inline-flex items-center px-2.5 py-0.5 rounded-md text-[11px] font-semibold border ${payment.status === 'POSTED' ? 'bg-emerald-50 text-emerald-700 border-emerald-200' : 'bg-amber-50 text-amber-700 border-amber-200'}`}>
                                                                    {payment.status}
                                                                </span>
                                                            </td>
                                                            <td className="px-5 py-3.5">
                                                                <span className="text-xs text-gray-400 max-w-[180px] truncate block">{payment.reference_note || payment.remarks || '—'}</span>
                                                            </td>
                                                        </tr>
                                                    ))}
                                                </tbody>
                                            </table>
                                        </div>
                                    )}
                                </div>
                            )}

                            {/* ═══════ INVENTORY TAB ═══════ */}
                            {activeTab === 'inventory' && (
                                <div>
                                    {inventory.length === 0 ? (
                                        <div className="flex flex-col items-center justify-center py-16 text-gray-400">
                                            <div className="w-16 h-16 rounded-2xl bg-gray-100 flex items-center justify-center mb-3">
                                                <Package size={24} className="opacity-40" />
                                            </div>
                                            <p className="text-sm font-medium">No inventory found</p>
                                            <p className="text-xs mt-1 opacity-60">Stock will appear here after dispatches are processed</p>
                                        </div>
                                    ) : (
                                        <>
                                            {/* Search */}
                                            <div className="mb-5">
                                                <div className="relative max-w-xs">
                                                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={15} />
                                                    <input
                                                        type="text"
                                                        value={inventorySearch}
                                                        onChange={e => setInventorySearch(e.target.value)}
                                                        placeholder="Search products..."
                                                        className="w-full h-9 pl-9 pr-3 border border-gray-200 rounded-xl text-sm focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500 outline-none transition-all"
                                                    />
                                                </div>
                                            </div>

                                            {/* Category Groups */}
                                            <div className="space-y-3">
                                                {Object.entries(groupedInventory).sort(([a], [b]) => a.localeCompare(b)).map(([categoryName, items]) => {
                                                    const availableUoms = getCategoryUoms(categoryName)
                                                    const currentUom = categoryDisplayUom[categoryName] || 'CARTON'

                                                    return (
                                                        <div key={categoryName} className="border border-gray-100 rounded-xl overflow-hidden">
                                                            <button
                                                                onClick={() => setExpandedCategories(prev => ({ ...prev, [categoryName]: !prev[categoryName] }))}
                                                                className="w-full flex items-center justify-between px-4 py-3 bg-gray-50/80 hover:bg-gray-100/80 transition-colors"
                                                            >
                                                                <div className="flex items-center gap-2.5">
                                                                    <div className="w-7 h-7 rounded-lg bg-white border border-gray-200 flex items-center justify-center">
                                                                        <Layers size={13} className="text-gray-500" />
                                                                    </div>
                                                                    <span className="font-semibold text-sm text-gray-700">{categoryName}</span>
                                                                    <span className="text-[10px] font-bold bg-gray-200 text-gray-600 px-1.5 py-0.5 rounded-full">{items.length}</span>
                                                                </div>
                                                                {expandedCategories[categoryName] ? <ChevronUp size={15} className="text-gray-400" /> : <ChevronDown size={15} className="text-gray-400" />}
                                                            </button>
                                                            {expandedCategories[categoryName] && (
                                                                <div className="overflow-x-auto border-t border-gray-100">
                                                                    {/* Per-Category UOM Selector */}
                                                                    <div className="px-4 py-2 bg-white flex items-center justify-end gap-2 border-b border-gray-50">
                                                                        <span className="text-xs text-gray-500 font-medium tracking-wide">View as:</span>
                                                                        <select
                                                                            value={currentUom}
                                                                            onClick={(e) => e.stopPropagation()}
                                                                            onChange={(e) => {
                                                                                e.stopPropagation()
                                                                                setCategoryDisplayUom(prev => ({ ...prev, [categoryName]: e.target.value }))
                                                                            }}
                                                                            className="px-2 py-1 text-xs font-semibold border border-blue-200 bg-blue-50 text-blue-700 rounded-lg focus:outline-none cursor-pointer"
                                                                        >
                                                                            {availableUoms.map(uom => (
                                                                                <option key={uom} value={uom}>{uom}</option>
                                                                            ))}
                                                                        </select>
                                                                    </div>
                                                                    <table className="w-full text-sm">
                                                                        <thead>
                                                                            <tr className="bg-gray-50/50 border-b border-gray-100">
                                                                                <th className="text-left py-2.5 px-4 text-[10px] font-semibold text-gray-400 uppercase tracking-wider">Product</th>
                                                                                <th className="text-left py-2.5 px-3 text-[10px] font-semibold text-gray-400 uppercase tracking-wider">SKU</th>
                                                                                <th className="text-right py-2.5 px-3 text-[10px] font-semibold text-gray-400 uppercase tracking-wider">Qty <span className="text-blue-600">({currentUom})</span></th>
                                                                                <th className="text-right py-2.5 px-4 text-[10px] font-semibold text-gray-400 uppercase tracking-wider">Updated</th>
                                                                            </tr>
                                                                        </thead>
                                                                        <tbody>
                                                                            {items.map(item => {
                                                                                const product = products.find(p => p.sku === item.sku || p.id === item.product_id)
                                                                                const displayData = formatQuantityForDisplay(item.quantity, product?.id, currentUom)

                                                                                return (
                                                                                    <tr key={item.id} className="border-b border-gray-50 last:border-0 hover:bg-gray-50/80 transition-colors">
                                                                                        <td className="py-2.5 px-4 font-semibold text-gray-800">{item.product_name}</td>
                                                                                        <td className="py-2.5 px-3 text-gray-400 font-mono text-xs">{item.sku}</td>
                                                                                        <td className="py-2.5 px-3 text-right">
                                                                                            <div className="flex flex-col items-end">
                                                                                                <span className="font-bold text-gray-900">{displayData.formatted}</span>
                                                                                                {currentUom !== 'PCS' && (
                                                                                                    <span className="text-[10px] text-gray-400 mt-0.5">({item.quantity.toLocaleString()} PCS)</span>
                                                                                                )}
                                                                                            </div>
                                                                                        </td>
                                                                                        <td className="py-2.5 px-4 text-right text-gray-400 text-xs">{formatRelativeTime(item.updated_at)}</td>
                                                                                    </tr>
                                                                                )
                                                                            })}
                                                                        </tbody>
                                                                    </table>
                                                                </div>
                                                            )}
                                                        </div>
                                                    )
                                                })}
                                            </div>
                                        </>
                                    )}
                                </div>
                            )}

                            {/* ═══════ SALES SUMMARY TAB ═══════ */}
                            {activeTab === 'sales' && (
                                <div>
                                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
                                        {/* Sales Overview */}
                                        <div className="relative bg-white rounded-xl border border-gray-100 p-5 overflow-hidden">
                                            <div className="absolute top-0 left-0 right-0 h-0.5 bg-gradient-to-r from-blue-500 to-blue-600 opacity-60"></div>
                                            <div className="flex items-center gap-2 mb-4">
                                                <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-blue-500 to-blue-600 flex items-center justify-center">
                                                    <BarChart3 size={14} className="text-white" />
                                                </div>
                                                <h3 className="text-xs font-bold text-gray-900 uppercase tracking-wider">Sales Overview</h3>
                                            </div>
                                            <div className="space-y-3">
                                                <div className="flex justify-between items-center">
                                                    <span className="text-sm text-gray-500">Total Orders</span>
                                                    <span className="text-sm font-bold text-gray-900">{stats.totalOrders}</span>
                                                </div>
                                                <div className="flex justify-between items-center">
                                                    <span className="text-sm text-gray-500">Total Value</span>
                                                    <span className="text-sm font-bold text-gray-900">{formatINR(stats.totalOrderValue)}</span>
                                                </div>
                                                <div className="flex justify-between items-center">
                                                    <span className="text-sm text-gray-500">Avg. Order</span>
                                                    <span className="text-sm font-bold text-gray-900">{stats.totalOrders > 0 ? formatINR(stats.totalOrderValue / stats.totalOrders) : '₹0.00'}</span>
                                                </div>
                                            </div>
                                        </div>

                                        {/* Payment Summary */}
                                        <div className="relative bg-white rounded-xl border border-gray-100 p-5 overflow-hidden">
                                            <div className="absolute top-0 left-0 right-0 h-0.5 bg-gradient-to-r from-emerald-500 to-emerald-600 opacity-60"></div>
                                            <div className="flex items-center gap-2 mb-4">
                                                <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-emerald-500 to-emerald-600 flex items-center justify-center">
                                                    <CreditCard size={14} className="text-white" />
                                                </div>
                                                <h3 className="text-xs font-bold text-gray-900 uppercase tracking-wider">Payment Summary</h3>
                                            </div>
                                            <div className="space-y-3">
                                                <div className="flex justify-between items-center">
                                                    <span className="text-sm text-gray-500">Total Paid</span>
                                                    <span className="text-sm font-bold text-emerald-700">{formatINR(stats.totalPaid)}</span>
                                                </div>
                                                <div className="flex justify-between items-center">
                                                    <span className="text-sm text-gray-500">Outstanding</span>
                                                    <span className={`text-sm font-bold ${stats.outstanding > 0 ? 'text-red-600' : 'text-gray-900'}`}>{formatINR(stats.outstanding)}</span>
                                                </div>
                                                <div className="flex justify-between items-center">
                                                    <span className="text-sm text-gray-500">Payments</span>
                                                    <span className="text-sm font-bold text-gray-900">{payments.length}</span>
                                                </div>
                                            </div>
                                        </div>

                                        {/* Inventory Summary */}
                                        <div className="relative bg-white rounded-xl border border-gray-100 p-5 overflow-hidden">
                                            <div className="absolute top-0 left-0 right-0 h-0.5 bg-gradient-to-r from-violet-500 to-purple-600 opacity-60"></div>
                                            <div className="flex items-center gap-2 mb-4">
                                                <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-violet-500 to-purple-600 flex items-center justify-center">
                                                    <Package size={14} className="text-white" />
                                                </div>
                                                <h3 className="text-xs font-bold text-gray-900 uppercase tracking-wider">Inventory Summary</h3>
                                            </div>
                                            <div className="space-y-3">
                                                <div className="flex justify-between items-center">
                                                    <span className="text-sm text-gray-500">Products</span>
                                                    <span className="text-sm font-bold text-gray-900">{stats.uniqueProducts}</span>
                                                </div>
                                                <div className="flex justify-between items-center">
                                                    <span className="text-sm text-gray-500">Total Stock</span>
                                                    <span className="text-sm font-bold text-gray-900">{stats.totalCartons.toLocaleString()} CTN</span>
                                                </div>
                                                <div className="flex justify-between items-center">
                                                    <span className="text-sm text-gray-500">Categories</span>
                                                    <span className="text-sm font-bold text-gray-900">{Object.keys(groupedInventory).length}</span>
                                                </div>
                                            </div>
                                        </div>
                                    </div>

                                    {/* Order Status Breakdown */}
                                    <div className="bg-white rounded-xl border border-gray-100 p-5">
                                        <div className="flex items-center gap-2 mb-4">
                                            <div className="w-8 h-8 rounded-lg bg-gray-100 flex items-center justify-center">
                                                <Layers size={14} className="text-gray-600" />
                                            </div>
                                            <h3 className="text-xs font-bold text-gray-900 uppercase tracking-wider">Order Status Breakdown</h3>
                                        </div>
                                        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
                                            {['draft', 'confirmed', 'processing', 'dispatched', 'completed', 'cancelled'].map(status => {
                                                const count = orders.filter(o => o.status === status).length
                                                return (
                                                    <div key={status} className="relative bg-gray-50 border border-gray-100 rounded-xl p-3 text-center overflow-hidden hover:shadow-sm transition-all">
                                                        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-md text-[11px] font-semibold border ${getStatusStyle(status)}`}>
                                                            {status.charAt(0).toUpperCase() + status.slice(1)}
                                                        </span>
                                                        <p className="text-2xl font-bold text-gray-900 mt-2">{count}</p>
                                                    </div>
                                                )
                                            })}
                                        </div>
                                    </div>
                                </div>
                            )}

                        </div>
                    </div>

                </main>
            </div>
        </div>
    )
}
