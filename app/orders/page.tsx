'use client'

/**
 * Orders Management Page
 * 
 * RLS Testing:
 * - Superadmin: Can view all orders and order items (full access)
 * - Operations Admin: Can view, create, and update orders and order items
 * - Finance Admin: Can view orders and order items (read-only)
 * - MIS Admin: Can view orders and order items (read-only)
 * - Read-only Admin: Can view orders and order items (read-only)
 * 
 * TEST CHECKLIST:
 * 1) Create or pick customer with level+default price list
 * 2) Select category -> product -> quantity -> Add Item
 * 3) Verify unit_price pulled from DB based on customer level
 * 4) Verify stock shown from inventory and dispatch still works
 */

import React, { useEffect, useState, useCallback, useRef, useMemo } from 'react'
import { useRouter } from 'next/navigation'
import { useAuth, isSupabaseConfigured, signOut } from '@/lib/auth'
import { useTheme } from '@/lib/theme-context'
import { supabase } from '@/lib/supabase'
import type { Order, OrderItem, OrderWithItems, Payment } from '@/lib/types'
import {
  fetchProductCategories,
  fetchProducts,
  fetchInventoryItems,
  buildInventoryBySkuMap,
  buildInventoryIdBySkuMap,
  getOrCreateInventoryItemBySku,
  fetchAvailableUOMsForProduct,
  getChainedConversionToPcs,
  type ProductCategory,
  type Product,
  type InventoryItem
} from '@/lib/product-data'
import { Sidebar } from '../components/dashboard/Sidebar'
import { Header } from '../components/dashboard/Header'
import {
  ShoppingCart,
  Plus,
  ArrowLeft,
  AlertCircle,
  CheckCircle,
  Clock,
  Package,
  FileText,
  CreditCard,
  X,
  ChevronDown,
  ChevronUp,
  Truck,
  Ban,
  FilePlus,
  RotateCcw,
  ChevronRight,
  Search,
  Trash2,
  User,
  ShoppingBag,
  Layers,
  Box,
  Hash,
  Pencil,
  Edit2,
  Archive,
  AlertTriangle,
  Undo2,
  Loader2
} from 'lucide-react'



// GSTIN validation regex - matches DB constraint
// Format: 2 digits + 5 uppercase letters + 4 digits + 1 uppercase letter + 1 alphanumeric + Z + 1 alphanumeric
const GSTIN_REGEX = /^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z][0-9A-Z]Z[0-9A-Z]$/


export default function OrdersPage() {
  const { user, profile, loading: authLoading, error: authError } = useAuth()
  const { resolvedTheme } = useTheme()
  const router = useRouter()
  const [orders, setOrders] = useState<OrderWithItems[]>([])
  const [payments, setPayments] = useState<Record<string, Payment[]>>({}) // order_id -> payments[]
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState<string | null>(null)
  const [isSidebarOpen, setIsSidebarOpen] = useState(false)
  const [showCreateForm, setShowCreateForm] = useState(false)
  const [customerName, setCustomerName] = useState('')
  const [selectedCustomerId, setSelectedCustomerId] = useState<string | null>(null)

  const [newOrderItems, setNewOrderItems] = useState<Array<{
    category_id: string;
    product_id: string;
    order_uom: string; // 'CARTON' | 'JAR' | 'PCS'
    quantity: number; // quantity in order_uom
    product_sku?: string;
    product_name?: string;
  }>>([
    { category_id: '', product_id: '', order_uom: 'CARTON', quantity: 1 }
  ])

  // Product catalog state
  const [categories, setCategories] = useState<ProductCategory[]>([])
  const [products, setProducts] = useState<Product[]>([])
  const [inventoryItems, setInventoryItems] = useState<InventoryItem[]>([])
  const [inventoryBySku, setInventoryBySku] = useState<Record<string, number>>({})
  const [inventoryIdBySku, setInventoryIdBySku] = useState<Record<string, string>>({})
  const [productSearchFilter, setProductSearchFilter] = useState<Record<number, string>>({}) // index -> search term
  const [catalogLoaded, setCatalogLoaded] = useState(false)

  // Legacy inventory items map (for display)
  const [inventoryItemsMap, setInventoryItemsMap] = useState<Record<string, string>>({})

  // Customers state
  const [customers, setCustomers] = useState<Array<{
    id: string;
    name: string;
    phone: string | null;
    status: string;
    customer_level?: string | null;
  }>>([])
  const [customersLoaded, setCustomersLoaded] = useState(false)
  const [customerSearchFilter, setCustomerSearchFilter] = useState('')
  const [showAddCustomerModal, setShowAddCustomerModal] = useState(false)
  const [newCustomerData, setNewCustomerData] = useState({ name: '', phone: '', customer_level: '', gstin: '' })
  const [newCustomerGstinError, setNewCustomerGstinError] = useState<string | null>(null)
  const [addingCustomer, setAddingCustomer] = useState(false)



  // Priceable products per order from v_order_priceable_products view
  const [priceableProducts, setPriceableProducts] = useState<Record<string, Array<{
    sku: string;
    product_name: string;
    category_name: string;
    price_uom: string;
    unit_price?: number;
  }>>>({})
  const [loadingPriceableProducts, setLoadingPriceableProducts] = useState<Record<string, boolean>>({})

  // Add item to existing order state
  const [showAddItemForm, setShowAddItemForm] = useState<Record<string, boolean>>({}) // order_id -> boolean
  const [addItemData, setAddItemData] = useState<Record<string, {
    category_id: string;
    product_id: string;
    order_uom: string;
    quantity: number;
  }>>({}) // order_id -> form data
  const [addItemProductSearch, setAddItemProductSearch] = useState<Record<string, string>>({}) // order_id -> search term
  const [addingItem, setAddingItem] = useState<Record<string, boolean>>({}) // order_id -> boolean

  // Edit/Delete order item state (before invoice is generated)
  const [editingOrderItem, setEditingOrderItem] = useState<string | null>(null) // order_item_id being edited
  const [editItemQuantity, setEditItemQuantity] = useState<number>(0) // new quantity for editing
  const [editItemUom, setEditItemUom] = useState<string>('') // new UOM for editing
  const [deletingOrderItem, setDeletingOrderItem] = useState<string | null>(null) // order_item_id being deleted
  const [orderItemLoading, setOrderItemLoading] = useState<Record<string, boolean>>({}) // order_item_id -> loading state

  // Note: Order item editing/deletion only allowed before invoice is generated

  // Add payment form state
  const [showPaymentForm, setShowPaymentForm] = useState<Record<string, boolean>>({}) // order_id -> boolean
  const [paymentFormData, setPaymentFormData] = useState<Record<string, { amount: number; payment_mode: string; reference_note: string }>>({}) // order_id -> form data

  // Reverse dispatch modal state
  const [showReverseDispatchModal, setShowReverseDispatchModal] = useState<Record<string, boolean>>({}) // order_id -> boolean
  const [dispatches, setDispatches] = useState<Record<string, Array<{ id: string; inventory_item_id: string; quantity: number; created_at: string; is_reversed: boolean }>>>({}) // order_id -> dispatches[]
  const [reverseDispatchData, setReverseDispatchData] = useState<Record<string, { dispatchId: string; reason: string }>>({}) // order_id -> { dispatchId, reason }
  const [reverseDispatchLoading, setReverseDispatchLoading] = useState<Record<string, boolean>>({}) // order_id -> boolean

  // Cancel order modal state
  const [showCancelOrderModal, setShowCancelOrderModal] = useState<Record<string, boolean>>({}) // order_id -> boolean
  const [cancelOrderData, setCancelOrderData] = useState<Record<string, { reason: string }>>({}) // order_id -> { reason }
  const [cancelOrderLoading, setCancelOrderLoading] = useState<Record<string, boolean>>({}) // order_id -> boolean

  // Delete order modal state (superadmin only)
  const [showDeleteOrderModal, setShowDeleteOrderModal] = useState<Record<string, boolean>>({}) // order_id -> boolean
  const [deleteOrderData, setDeleteOrderData] = useState<Record<string, { reason: string }>>({}) // order_id -> { reason }
  const [deleteOrderLoading, setDeleteOrderLoading] = useState<Record<string, boolean>>({}) // order_id -> boolean

  // Invoice generation state
  const [generatingInvoice, setGeneratingInvoice] = useState<Record<string, boolean>>({}) // order_id -> boolean
  const [invoices, setInvoices] = useState<Record<string, any>>({}) // order_id -> invoice info (including _all for array of all invoices)

  // Expanded orders state for UI
  const [expandedOrders, setExpandedOrders] = useState<Record<string, boolean>>({})

  // Customer search filter for orders list
  const [orderCustomerSearchFilter, setOrderCustomerSearchFilter] = useState('')

  // ─── Recycle Bin state ────────────────────────────────────────────────
  const [activeTab, setActiveTab] = useState<'orders' | 'received_orders' | 'recyclebin'>('orders')
  const [deletedOrders, setDeletedOrders] = useState<any[]>([])         // soft-deleted orders
  const [loadingDeletedOrders, setLoadingDeletedOrders] = useState(false)
  const [deletedOrderSearchFilter, setDeletedOrderSearchFilter] = useState('')
  const [restoringOrder, setRestoringOrder] = useState<Record<string, boolean>>({})     // order_id -> loading
  const [showPermanentDeleteModal, setShowPermanentDeleteModal] = useState<Record<string, boolean>>({}) // order_id -> boolean
  const [permanentDeleteLoading, setPermanentDeleteLoading] = useState<Record<string, boolean>>({})    // order_id -> loading
  const fetchedDeletedRef = useRef(false)
  const [softDeleteConfigured, setSoftDeleteConfigured] = useState<boolean | null>(null) // null = unknown, true = column exists, false = missing

  // Subcategory selection for product filtering (index -> subcategory)
  const [selectedSubcategory, setSelectedSubcategory] = useState<Record<number, string>>({})

  // Available UOMs per product SKU (cached after fetch)
  const [productAvailableUoms, setProductAvailableUoms] = useState<Record<string, string[]>>({})

  // Refs to prevent duplicate fetches
  const fetchingRef = useRef(false)
  const lastProfileRoleRef = useRef<string | undefined>(undefined)
  const openingReverseDispatchRef = useRef<Record<string, boolean>>({}) // order_id -> boolean
  const mountedRef = useRef(true) // Track if component is mounted

  // Memoize role checks to prevent unnecessary re-renders
  const canModifyOrders = useMemo(() =>
    profile?.role === 'operations_admin' || profile?.role === 'superadmin',
    [profile?.role]
  )

  const canViewOrders = useMemo(() =>
    profile?.role === 'superadmin' ||
    profile?.role === 'operations_admin' ||
    profile?.role === 'finance_admin' ||
    profile?.role === 'mis_admin' ||
    profile?.role === 'readonly_admin',
    [profile?.role]
  )

  // Superadmin check for delete functionality
  const isSuperadmin = useMemo(() => profile?.role === 'superadmin', [profile?.role])

  // Filter orders by customer name search
  const filteredOrders = useMemo(() => {
    if (!orderCustomerSearchFilter.trim()) {
      return orders
    }
    const searchTerm = orderCustomerSearchFilter.toLowerCase().trim()
    return orders.filter(order =>
      (order as any).customer_name?.toLowerCase().includes(searchTerm)
    )
  }, [orders, orderCustomerSearchFilter])

  // Filter received orders (e.g. status is pending or submitted from app)
  const receivedOrders = useMemo(() => {
    return orders.filter(order =>
      (order.status as any) === 'pending' || (order.status as any) === 'submitted' || (order.status as any) === 'new'
    )
  }, [orders])

  // Fetch product catalog (categories, products, inventory)
  const fetchProductCatalog = useCallback(async () => {
    if (!mountedRef.current || catalogLoaded) return

    try {
      const [categoriesData, productsData, inventoryData] = await Promise.all([
        fetchProductCategories(),
        fetchProducts(true), // active only
        fetchInventoryItems()
      ])

      if (mountedRef.current) {
        setCategories(categoriesData)
        setProducts(productsData)
        setInventoryItems(inventoryData)

        // Build maps
        setInventoryBySku(buildInventoryBySkuMap(inventoryData))
        setInventoryIdBySku(buildInventoryIdBySkuMap(inventoryData))

        // Build legacy inventory map for display
        const inventoryMap = Object.fromEntries(
          inventoryData.map((i: any) => [
            i.id,
            i.sku ? `${i.sku} - ${i.product_name} (stock: ${i.quantity})` : `${i.product_name} (stock: ${i.quantity})`
          ])
        )
        setInventoryItemsMap(inventoryMap)
        setCatalogLoaded(true)
      }
    } catch (err: any) {
      console.error('Error fetching product catalog:', err)
      if (mountedRef.current) {
        setError('Failed to load product catalog')
      }
    }
  }, [catalogLoaded])
  const fetchCustomers = useCallback(async () => {
    if (!supabase || !mountedRef.current) return

    try {
      // Fetch active customers with their level
      let query = supabase
        .from('customers')
        .select('id, name, phone, status, customer_level')
        .eq('status', 'active')
        .order('name')

      const { data, error } = await query

      if (error) {
        // Fallback if columns don't exist
        if (error.message.includes('column') && error.message.includes('does not exist')) {
          const { data: fallbackData, error: fallbackError } = await supabase
            .from('customers')
            .select('id, name, phone, status')
            .eq('status', 'active')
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
            setCustomersLoaded(true)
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
        setCustomersLoaded(true)
      }
    } catch (err: any) {
      console.error('Error in fetchCustomers:', err)
      if (mountedRef.current) {
        setError(err.message || 'Failed to fetch customers')
      }
    }
  }, [])



  // Memoize fetchOrders to prevent recreation on every render
  const fetchOrders = useCallback(async () => {
    if (!supabase || !user || fetchingRef.current) return

    fetchingRef.current = true
    setLoading(true)
    setError(null)

    try {
      // Ensure catalog is loaded for display
      if (!catalogLoaded) {
        await fetchProductCatalog()
      }

      // Fetch orders with order_items (exclude soft-deleted)
      // First try with deleted_at filter; if column doesn't exist yet, fall back
      let ordersData: any[] | null = null
      let ordersError: any = null

      const result = await supabase
        .from('orders')
        .select('*, order_items(*)')
        .is('deleted_at', null)
        .order('created_at', { ascending: false })

      ordersData = result.data
      ordersError = result.error

      // If deleted_at column doesn't exist (code 42703), retry without the filter
      if (ordersError && (ordersError.code === '42703' || ordersError.message?.includes('deleted_at'))) {
        console.warn('[Orders] deleted_at column not found, fetching all orders without soft-delete filter')
        if (mountedRef.current) setSoftDeleteConfigured(false)
        const fallback = await supabase
          .from('orders')
          .select('*, order_items(*)')
          .order('created_at', { ascending: false })

        ordersData = fallback.data
        ordersError = fallback.error
      } else if (!ordersError) {
        // Column exists and query succeeded
        if (mountedRef.current) setSoftDeleteConfigured(true)
      }

      if (ordersError) {
        console.error('Error fetching orders:', ordersError)
        setError(`Failed to fetch orders: ${ordersError.message}`)
        setLoading(false)
        fetchingRef.current = false
        return
      }

      // Fetch all UOMs for lookup
      const { data: uomsData } = await supabase.from('uoms').select('id, code')
      const uomsMap: Record<string, string> = {}
      if (uomsData) {
        uomsData.forEach((uom: any) => { uomsMap[uom.id] = uom.code })
      }

      const ordersWithItems: OrderWithItems[] = []
      const paymentsMap: Record<string, Payment[]> = {}

      // Process orders first
      const orderIds = (ordersData || []).map(o => o.id)

      for (const order of ordersData || []) {
        const itemsData = (order as any).order_items || []
        // Add UOM code to each item
        const itemsWithUom = itemsData.map((item: any) => ({
          ...item,
          order_uom: uomsMap[item.order_uom_id] ? { code: uomsMap[item.order_uom_id] } : null
        }))
        const totalQuantity = itemsData.reduce((sum: number, item: any) => sum + (item.quantity || 0), 0)

        ordersWithItems.push({
          ...order,
          order_items: itemsWithUom,
          total_quantity: totalQuantity
        })
      }

      // Fetch ALL payments in parallel (only for Finance Admin and Superadmin)
      if ((profile?.role === 'finance_admin' || profile?.role === 'superadmin') && orderIds.length > 0) {
        // Try order_payments first
        const { data: orderPaymentsData, error: orderPaymentsError } = await supabase
          .from('order_payments')
          .select('*')
          .in('order_id', orderIds)
          .order('created_at', { ascending: true })

        if (!orderPaymentsError && orderPaymentsData) {
          // Group payments by order_id
          orderPaymentsData.forEach((payment: any) => {
            if (!paymentsMap[payment.order_id]) {
              paymentsMap[payment.order_id] = []
            }
            paymentsMap[payment.order_id].push(payment)
          })
        } else {
          // Fallback to payments table
          const { data: paymentsData, error: paymentsError } = await supabase
            .from('payments')
            .select('*')
            .in('order_id', orderIds)
            .order('created_at', { ascending: true })

          if (!paymentsError && paymentsData) {
            paymentsData.forEach((payment: any) => {
              if (!paymentsMap[payment.order_id]) {
                paymentsMap[payment.order_id] = []
              }
              paymentsMap[payment.order_id].push(payment)
            })
          } else {
            console.error('Error fetching payments:', orderPaymentsError || paymentsError)
          }
        }
      }

      // Fetch invoice info for orders that have invoices
      const invoicedOrders = ordersWithItems.filter(o =>
        (o as any).invoice_status === 'invoiced'
      )

      if (invoicedOrders.length > 0) {
        const orderIdsForInvoices = invoicedOrders.map(o => o.id)
        const { data: invoicesData, error: invoicesError } = await supabase
          .from('invoices')
          .select('id, invoice_number, order_id, total_amount, category_name, gst_rate, discount_amount')
          .in('order_id', orderIdsForInvoices)
          .order('created_at', { ascending: true })

        if (!invoicesError && invoicesData) {
          // Group invoices by order_id to support multiple invoices per order
          const invoicesMap: Record<string, any> = {}
          const invoicesByOrder: Record<string, any[]> = {}

          invoicesData.forEach((inv: any) => {
            // Store first invoice for backwards compatibility
            if (!invoicesMap[inv.order_id]) {
              invoicesMap[inv.order_id] = {
                id: inv.id,
                invoice_number: inv.invoice_number,
                total_amount: inv.total_amount,
                category_name: inv.category_name,
                gst_rate: inv.gst_rate,
                discount_amount: inv.discount_amount
              }
            }
            // Collect all invoices for each order
            if (!invoicesByOrder[inv.order_id]) {
              invoicesByOrder[inv.order_id] = []
            }
            invoicesByOrder[inv.order_id].push(inv)
          })

          // Merge _all arrays into invoicesMap
          Object.keys(invoicesByOrder).forEach(orderId => {
            invoicesMap[`${orderId}_all`] = invoicesByOrder[orderId]
          })

          if (mountedRef.current) {
            setInvoices(invoicesMap)
          }

          // ORPHAN DETECTION: Find orders marked as 'invoiced' but with no actual invoice
          const orphanedOrderIds = invoicedOrders
            .filter(o => !invoicesMap[o.id])
            .map(o => o.id)

          if (orphanedOrderIds.length > 0) {
            console.log('[Orders] Detected orphaned orders (invoice_status=invoiced but no invoice):', orphanedOrderIds)

            // Fix orphaned orders by resetting their invoice_status
            const { error: fixError } = await supabase
              .from('orders')
              .update({
                invoice_id: null,
                invoice_status: 'pending',
                dispatch_status: 'not_dispatched'
              })
              .in('id', orphanedOrderIds)

            if (fixError) {
              console.error('[Orders] Error fixing orphaned orders:', fixError.message)
            } else {
              console.log('[Orders] Fixed orphaned orders successfully')
              // Update local state to reflect the fix
              ordersWithItems.forEach(order => {
                if (orphanedOrderIds.includes(order.id)) {
                  (order as any).invoice_status = 'pending';
                  (order as any).invoice_id = null;
                  (order as any).dispatch_status = 'not_dispatched'
                }
              })
            }
          }
        } else if (invoicesError) {
          console.error('Error fetching invoices:', invoicesError)
        }
      }

      if (mountedRef.current) {
        setOrders(ordersWithItems)
        setPayments(paymentsMap)
        lastProfileRoleRef.current = profile?.role
      }
    } catch (err: any) {
      console.error('Error in fetchOrders:', err)
      if (mountedRef.current) {
        setError(err.message || 'Failed to fetch orders')
      }
    } finally {
      if (mountedRef.current) {
        setLoading(false)
      }
      fetchingRef.current = false
    }
  }, [user, profile?.role, fetchProductCatalog, catalogLoaded])

  // Use ref to avoid dependency issues
  const fetchOrdersRef = useRef(fetchOrders)
  fetchOrdersRef.current = fetchOrders

  // Targeted refetch: reload only a single order's row + its order_items from DB
  // This avoids refetching ALL orders after add/update actions
  const refetchSingleOrder = useCallback(async (orderId: string) => {
    if (!supabase) return

    try {
      // 1. Refetch the order row (includes DB-computed total_amount)
      const { data: orderRow, error: orderError } = await supabase
        .from('orders')
        .select('*, order_items(*)')
        .eq('id', orderId)
        .single()

      if (orderError || !orderRow) {
        console.error('[refetchSingleOrder] Failed to refetch order:', orderError)
        // Fall back to full refetch
        await fetchOrders()
        return
      }

      // 2. Fetch UOMs for code lookup
      const { data: uomsData } = await supabase.from('uoms').select('id, code')
      const uomsMap: Record<string, string> = {}
      if (uomsData) {
        uomsData.forEach((uom: any) => { uomsMap[uom.id] = uom.code })
      }

      // 3. Enrich order_items with UOM code
      const itemsData = (orderRow as any).order_items || []
      const itemsWithUom = itemsData.map((item: any) => ({
        ...item,
        order_uom: uomsMap[item.order_uom_id] ? { code: uomsMap[item.order_uom_id] } : null
      }))
      const totalQuantity = itemsData.reduce((sum: number, item: any) => sum + (item.quantity || 0), 0)

      // 4. Merge into existing orders state
      if (mountedRef.current) {
        setOrders(prev => prev.map(o => {
          if (o.id !== orderId) return o
          return {
            ...o,
            ...orderRow,
            order_items: itemsWithUom,
            total_quantity: totalQuantity
          }
        }))
      }
    } catch (err) {
      console.error('[refetchSingleOrder] Unexpected error:', err)
      await fetchOrders()
    }
  }, [fetchOrders])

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

    // Fetch when user and profile are ready, or when role changes
    const roleChanged = lastProfileRoleRef.current !== profile?.role
    if (!authLoading && user && profile && canViewOrders && (roleChanged || !lastProfileRoleRef.current) && !fetchingRef.current) {
      fetchOrdersRef.current()
    }

    return () => {
      mountedRef.current = false
    }
  }, [user, profile, authLoading, canViewOrders, router])

  // Load product catalog on mount (once)
  useEffect(() => {
    if (!catalogLoaded && user) {
      fetchProductCatalog()
    }
  }, [catalogLoaded, user, fetchProductCatalog])

  // Fetch catalog when form opens (refresh if needed)
  useEffect(() => {
    if (showCreateForm && canModifyOrders && !catalogLoaded) {
      fetchProductCatalog()
    }
  }, [showCreateForm, canModifyOrders, catalogLoaded, fetchProductCatalog])

  // Fetch customers on mount or when form opens
  useEffect(() => {
    if (!customersLoaded && supabase && user) {
      fetchCustomers()
    }
  }, [customersLoaded, supabase, user, fetchCustomers])

  // Fetch customers when form opens (refresh if needed)
  useEffect(() => {
    if (showCreateForm && canModifyOrders && !customersLoaded) {
      fetchCustomers()
    }
  }, [showCreateForm, canModifyOrders, customersLoaded, fetchCustomers])



  // Fetch priceable products for an order from v_order_priceable_products view
  const fetchPriceableProducts = useCallback(async (orderId: string) => {
    if (!supabase || !orderId) return

    if (loadingPriceableProducts[orderId]) return // Already loading

    setLoadingPriceableProducts(prev => ({ ...prev, [orderId]: true }))

    try {
      const { data, error } = await supabase
        .from('v_order_priceable_products')
        .select('sku, product_name, category_name, price_uom')
        .eq('order_id', orderId)
        .order('category_name')
        .order('product_name')

      if (error) {
        console.error('Error fetching priceable products:', error)
        // Fallback: if view doesn't exist, use all products
        if (error.code === 'PGRST204' || error.message?.includes('does not exist')) {
          console.warn('v_order_priceable_products view not found, using fallback')
        }
        return
      }

      if (data && mountedRef.current) {
        setPriceableProducts(prev => ({ ...prev, [orderId]: data }))
      }
    } catch (err: any) {
      console.error('Error in fetchPriceableProducts:', err)
    } finally {
      if (mountedRef.current) {
        setLoadingPriceableProducts(prev => ({ ...prev, [orderId]: false }))
      }
    }
  }, [supabase, loadingPriceableProducts])

  // Set order's universal margin via RPC (5%, 7%, or 8%)
  const setOrderMargin = useCallback(async (orderId: string, marginPercent: 5 | 7 | 8) => {
    if (!supabase || !orderId) return false

    try {
      const { error } = await supabase.rpc('set_order_universal_margin', {
        p_order_id: orderId,
        p_margin_percent: marginPercent
      })

      if (error) {
        console.error('Error setting order margin:', error)
        // If RPC doesn't exist, it's fine - DB default will apply
        if (error.code === 'PGRST202' || error.message?.includes('does not exist')) {
          console.warn('set_order_universal_margin RPC not found, using DB default')
          return true // Proceed anyway
        }
        setError(`Failed to set margin: ${error.message}`)
        return false
      }

      // Refresh priceable products after margin change
      await fetchPriceableProducts(orderId)
      return true
    } catch (err: any) {
      console.error('Error in setOrderMargin:', err)
      setError(err.message || 'Failed to set margin')
      return false
    }
  }, [supabase, fetchPriceableProducts])

  const handleCreateOrder = async () => {
    if (!supabase || !user || !canModifyOrders) {
      setError('You do not have permission to create orders')
      return
    }

    // Validate form - customer_name is required
    if (!customerName.trim()) {
      if (mountedRef.current) {
        setError('Customer name is required')
      }
      return
    }

    // Check if order has Confectionery/Vinsa items (for margin application)
    const hasMarginCategories = newOrderItems.some(item => {
      const category = categories.find(c => c.id === item.category_id)
      if (!category) return false
      const name = category.name.toLowerCase()
      return name.includes('confectionery') || name.includes('vinsa')
    })

    // Validate order items (no unit_price validation - DB pricing engine handles it)
    const validItems = newOrderItems.filter(item =>
      item.product_id && item.order_uom && item.quantity > 0
    )

    if (validItems.length === 0) {
      if (mountedRef.current) {
        setError('Please add at least one valid order item with a product and UOM selected')
      }
      return
    }

    // Additional validation: product, UOM, and quantity > 0
    for (const item of validItems) {
      if (!item.product_id) {
        if (mountedRef.current) {
          setError('Please select a product for all order items')
        }
        return
      }
      if (!item.order_uom) {
        if (mountedRef.current) {
          setError('Please select a UOM for all order items')
        }
        return
      }
      if (item.quantity <= 0) {
        if (mountedRef.current) {
          setError('Quantity must be greater than 0')
        }
        return
      }
    }

    setError(null)
    setSuccess(null)

    try {
      // Get customer level snapshot if customer is selected
      const selectedCustomer = selectedCustomerId ? customers.find(c => c.id === selectedCustomerId) : null
      const customerLevelSnapshot = selectedCustomer?.customer_level || null

      // Step 1: Create order - DO NOT send price_list_id, let DB default to Universal 5%
      // Database will handle: id, order_number (trigger), created_at, created_by, payment_status, dispatch_status
      // status defaults to 'draft', price_list_id defaults to Universal 5% in database
      const orderPayload: {
        customer_name: string;
        customer_id?: string | null;
        customer_level_snapshot?: string | null;
      } = {
        customer_name: customerName.trim()
      }

      // Include customer_id if a customer is selected
      if (selectedCustomerId) {
        orderPayload.customer_id = selectedCustomerId
      }

      // Include customer_level_snapshot if available
      if (customerLevelSnapshot) {
        orderPayload.customer_level_snapshot = customerLevelSnapshot
      }

      if (!mountedRef.current) return

      const { data: orderData, error: orderError } = await supabase
        .from('orders')
        .insert(orderPayload)
        .select()
        .single()

      if (!mountedRef.current) return

      if (orderError) {
        console.error('Error creating order:', orderError)
        if (mountedRef.current) {
          setError(`Failed to create order: ${orderError.message}`)
        }
        return
      }

      if (!orderData || !orderData.id) {
        if (mountedRef.current) {
          setError('Order was created but no ID was returned')
        }
        return
      }

      // Step 1.5: ALWAYS force 8% margin for Confectionery/Vinsa items (no user selection)
      // The margin is fixed and cannot be changed for these categories
      if (hasMarginCategories) {
        await setOrderMargin(orderData.id, 8) // Always 8% for VINSA/Confectionery
      }

      if (!mountedRef.current) return

      // Step 2: Map products to inventory_item_id and create order items using DB pricing engine (RPC)
      // Database will set unit_price based on customer level and price list

      await createOrderItems(orderData.id, validItems)
    } catch (err: any) {
      // Silently handle extension-related errors
      if (err?.message && (
        err.message.includes('disconnected port') ||
        err.message.includes('proxy.js') ||
        err.message.includes('backendManager.js')
      )) {
        // Extension error, ignore but continue
        return
      }

      console.error('Error in handleCreateOrder:', err)
      if (mountedRef.current) {
        setError(err.message || 'Failed to create order')
      }
    }
  }

  const createOrderItems = async (orderId: string, validItems: Array<{
    product_id: string;
    order_uom: string;
    quantity: number;
    product_sku?: string;
    product_name?: string;
  }>) => {
    if (!supabase) return

    // Create order items using new RPC add_order_item_priced_v2
    let itemsError: any = null

    for (const item of validItems) {
      const product = products.find(p => p.id === item.product_id)
      if (!product) {
        if (mountedRef.current) {
          setError(`Product not found for item: ${item.product_name || item.product_id}`)
        }
        return
      }

      // Try new RPC function first (v2 with UOM support)
      try {
        const { error: rpcError } = await supabase.rpc('add_order_item_priced_v2', {
          p_order_id: orderId || '',
          p_product_sku: product.sku || '',
          p_order_uom_code: item.order_uom || 'CARTON',
          p_order_qty: item.quantity || 1
        })

        if (rpcError) {
          // If new RPC doesn't exist (PGRST202 = function not found, PGRST204 = no rows), try old one as fallback
          if (rpcError.code === 'PGRST202' || rpcError.code === 'PGRST204' ||
            rpcError.message?.includes('does not exist') ||
            rpcError.message?.includes('Could not find the function') ||
            rpcError.message?.includes('no matches were found in the schema cache')) {
            console.warn('add_order_item_priced_v2 not found, trying legacy RPC add_order_item_priced')

            // Fallback to old RPC (requires inventory_item_id, no UOM support)
            let inventoryItemId = inventoryIdBySku[product.sku]

            if (!inventoryItemId) {
              const newInventoryId = await getOrCreateInventoryItemBySku(product.sku, product.product_name, product.id)
              if (!newInventoryId) {
                itemsError = new Error(`Failed to create inventory item for product: ${product.product_name} (SKU: ${product.sku})`)
                break
              }
              inventoryItemId = newInventoryId
              setInventoryIdBySku(prev => ({ ...prev, [product.sku]: newInventoryId }))
            }

            // Try old RPC (quantity is in base UOM, typically JAR)
            // Note: Old RPC expects INTEGER quantity, so we round it
            const { error: oldRpcError } = await supabase.rpc('add_order_item_priced', {
              p_order_id: orderId,
              p_inventory_item_id: inventoryItemId,
              p_quantity: Math.round(item.quantity) // Convert to integer for legacy RPC
            })

            if (oldRpcError) {
              itemsError = oldRpcError
              break
            }
          } else {
            // Other error (pricing, RLS, etc.)
            itemsError = rpcError
            break
          }
        }
      } catch (err: any) {
        itemsError = err
        break
      }

      // FIX PRICE: Correct the price if backend failed to apply UOM conversion
      if (!itemsError && product) {
        await fixOrderItemPrice(
          orderId,
          product.id,
          product.product_name,
          item.order_uom
        )
      }
    }

    if (itemsError) {
      // Silently handle extension-related errors
      if (itemsError?.message && (
        itemsError.message.includes('disconnected port') ||
        itemsError.message.includes('proxy.js') ||
        itemsError.message.includes('backendManager.js')
      )) {
        // Extension error, ignore but continue
        if (mountedRef.current) {
          await fetchOrders()
        }
        return
      }

      console.error('Error creating order items:', itemsError)
      if (mountedRef.current) {
        // Extract clean error message from RPC error
        let errorMessage = 'Failed to add order item'

        // Supabase RPC errors have the message in itemsError.message
        const errorMsg = itemsError?.message || itemsError?.error?.message || String(itemsError)

        if (errorMsg) {
          // Handle price list errors (most common)
          if (errorMsg.includes('not in price list') || errorMsg.includes('price list')) {
            // Extract product name and price list info if available
            const productMatch = errorMsg.match(/Product\s+([^\s]+)/i)
            const productName = productMatch ? productMatch[1] : 'the selected product'
            errorMessage = `Product "${productName}" is not available in the customer's price list. Please check the product configuration or assign a different price list to the customer.`
          } else if (errorMsg.includes('price list') || errorMsg.includes('pricing')) {
            errorMessage = 'Pricing error: ' + errorMsg
          } else if (errorMsg.includes('stock') || errorMsg.includes('inventory') || errorMsg.includes('insufficient')) {
            errorMessage = 'Inventory error: ' + errorMsg
          } else if (errorMsg.includes('customer') || errorMsg.includes('level')) {
            errorMessage = 'Customer configuration error: ' + errorMsg
          } else if (errorMsg.includes('not found') || errorMsg.includes('does not exist')) {
            errorMessage = 'Product not found: ' + errorMsg
          } else {
            errorMessage = errorMsg
          }
        }

        setError(`Order created but failed to add items: ${errorMessage}`)
      }
      if (mountedRef.current) {
        await fetchOrders()
      }
      return
    }

    if (mountedRef.current) {
      setSuccess('Order created successfully with priced items')
      setShowCreateForm(false)
      setCustomerName('')
      setSelectedCustomerId(null)
      setNewOrderItems([{ category_id: '', product_id: '', order_uom: 'CARTON', quantity: 1 }])
    }

    if (mountedRef.current) {
      await fetchOrders()
    }
  }

  // Add item to existing order using pricing engine
  const handleAddOrderItem = async (orderId: string) => {
    if (!supabase || !canModifyOrders) {
      setError('You do not have permission to add order items')
      return
    }

    const itemData = addItemData[orderId]
    if (!itemData || !itemData.product_id || !itemData.order_uom || itemData.quantity <= 0) {
      setError('Please select a product, UOM, and enter a valid quantity')
      return
    }

    if (mountedRef.current) {
      setAddingItem(prev => ({ ...prev, [orderId]: true }))
      setError(null)
      setSuccess(null)
    }

    try {
      // itemData.product_id now contains the SKU directly (from v_order_priceable_products view)
      const productSku = itemData.product_id

      // Call RPC with SKU directly
      try {
        const { data: rpcData, error: rpcError } = await supabase.rpc('add_order_item_priced_v2', {
          p_order_id: orderId || '',
          p_product_sku: productSku || '',
          p_order_uom_code: itemData.order_uom || 'CARTON',
          p_order_qty: itemData.quantity || 1
        })

        if (rpcError) {
          // Log full RPC error details for debugging
          console.error('[RPC add_order_item_priced_v2] Error:', {
            code: rpcError.code,
            message: rpcError.message,
            details: (rpcError as any).details,
            hint: (rpcError as any).hint
          })

          // If new RPC doesn't exist (PGRST202 = function not found, PGRST204 = no rows), try old one as fallback
          if (rpcError.code === 'PGRST202' || rpcError.code === 'PGRST204' ||
            rpcError.message?.includes('does not exist') ||
            rpcError.message?.includes('Could not find the function') ||
            rpcError.message?.includes('no matches were found in the schema cache')) {
            console.warn('add_order_item_priced_v2 not found, trying legacy RPC add_order_item_priced')

            // Fallback to old RPC (requires inventory_item_id, no UOM support)
            let inventoryItemId = inventoryIdBySku[productSku]

            if (!inventoryItemId) {
              // Look up product from priceable products or products array
              const priceableProduct = priceableProducts[orderId]?.find(p => p.sku === productSku)
              const catalogProduct = products.find(p => p.sku === productSku)
              const productName = priceableProduct?.product_name || catalogProduct?.product_name || productSku
              const productId = catalogProduct?.id || ''

              const newInventoryId = await getOrCreateInventoryItemBySku(productSku, productName, productId)
              if (!newInventoryId) {
                throw new Error(`Failed to create inventory item for product: ${productName} (SKU: ${productSku})`)
              }
              inventoryItemId = newInventoryId
              setInventoryIdBySku(prev => ({ ...prev, [productSku]: newInventoryId }))
            }

            // Try old RPC (quantity is in base UOM, typically JAR)
            // Note: Old RPC expects INTEGER quantity, so we round it
            const { error: oldRpcError } = await supabase.rpc('add_order_item_priced', {
              p_order_id: orderId,
              p_inventory_item_id: inventoryItemId,
              p_quantity: Math.round(itemData.quantity) // Convert to integer for legacy RPC
            })

            if (oldRpcError) {
              console.error('[RPC add_order_item_priced] Legacy fallback error:', {
                code: oldRpcError.code,
                message: oldRpcError.message,
                details: (oldRpcError as any).details
              })
              throw oldRpcError
            }
          } else {
            // Other error (pricing, RLS, etc.)
            throw rpcError
          }
        } else {
          console.log('[RPC add_order_item_priced_v2] Success:', rpcData)
        }
      } catch (err: any) {
        throw err
      }

      if (mountedRef.current) {
        setSuccess('Order item added successfully with pricing')
        setShowAddItemForm(prev => ({ ...prev, [orderId]: false }))
        setAddItemData(prev => ({
          ...prev,
          [orderId]: { category_id: '', product_id: '', order_uom: 'CARTON', quantity: 1 }
        }))
        setAddItemProductSearch(prev => ({ ...prev, [orderId]: '' }))
      }

      // AUTO-SYNC INVOICE: If order has invoices, regenerate them to reflect changes
      // This fixes the issue where added items don't show up in the existing invoice
      const existingOrder = orders.find(o => o.id === orderId) as any
      const hasInvoice = existingOrder?.invoice_status === 'invoiced'

      if (hasInvoice) {
        console.log('[Invoice Sync] Order has existing invoices - Starting sync...')
        try {
          // Step 1: Get all invoices for this order
          const { data: existingInvoices, error: fetchError } = await supabase
            .from('invoices')
            .select('id')
            .eq('order_id', orderId)

          if (fetchError) {
            console.error('[Invoice Sync] Failed to fetch existing invoices:', fetchError)
          } else if (existingInvoices && existingInvoices.length > 0) {
            const invoiceIds = existingInvoices.map(inv => inv.id)
            console.log('[Invoice Sync] Found invoices to delete:', invoiceIds)

            // Step 2: Delete invoice_items for ALL invoices (child records - FK constraint)
            const { error: itemsDeleteError } = await supabase
              .from('invoice_items')
              .delete()
              .in('invoice_id', invoiceIds)

            if (itemsDeleteError) {
              console.error('[Invoice Sync] Failed to delete invoice_items:', itemsDeleteError)
            } else {
              console.log('[Invoice Sync] Deleted invoice_items successfully')
            }

            // Step 3: Delete ALL invoice records for this order
            const { error: invoiceDeleteError } = await supabase
              .from('invoices')
              .delete()
              .eq('order_id', orderId)

            if (invoiceDeleteError) {
              console.error('[Invoice Sync] Failed to delete invoices:', invoiceDeleteError)
              if (mountedRef.current) {
                setSuccess('Item added, but could not update existing invoices. Please delete and regenerate manually.')
              }
            } else {
              console.log('[Invoice Sync] Deleted all invoices for order successfully')

              // Step 4: Reset order status to 'pending' to allow regeneration
              const { error: resetError } = await supabase
                .from('orders')
                .update({ invoice_status: 'pending', invoice_id: null })
                .eq('id', orderId)

              if (resetError) {
                console.error('[Invoice Sync] Failed to reset order status:', resetError)
              } else {
                console.log('[Invoice Sync] Reset order status to pending')
              }

              // Step 5: Regenerate invoices with all current order items (using category-based generation)
              let genData: any = null
              let genError: any = null

              // Try new category-based RPC first
              const result = await supabase.rpc('generate_invoices_by_category', {
                p_order_id: orderId
              })
              genData = result.data
              genError = result.error

              // Fallback to legacy RPC if new one doesn't exist
              if (genError && (genError.code === 'PGRST202' || genError.message?.includes('does not exist'))) {
                console.log('[Invoice Sync] Falling back to legacy generate_invoice_for_order')
                const legacyResult = await supabase.rpc('generate_invoice_for_order', {
                  p_order_id: orderId
                })
                genData = legacyResult.data
                genError = legacyResult.error
              }

              if (genError) {
                console.error('[Invoice Sync] Failed to regenerate invoices:', genError)
                if (mountedRef.current) {
                  setSuccess('Item added, but invoice regeneration failed. Please generate new invoices manually.')
                }
              } else {
                const invoicesCount = genData?.invoices_count || 1
                console.log('[Invoice Sync] Invoice(s) regenerated successfully:', genData)
                if (mountedRef.current) {
                  if (invoicesCount > 1) {
                    setSuccess(`Order item added and ${invoicesCount} invoices updated (one per category)!`)
                  } else {
                    setSuccess('Order item added and invoice updated successfully!')
                  }
                }

                // Refresh invoice data in state
                await fetchInvoiceForOrder(orderId)
              }
            }
          } else {
            console.log('[Invoice Sync] No existing invoices found, skipping sync')
          }
        } catch (syncErr) {
          console.error('[Invoice Sync] Unexpected error:', syncErr)
          if (mountedRef.current) {
            setSuccess('Item added. Invoice sync encountered an error - please check the invoices.')
          }
        }
      }

      // Targeted refetch: reload this order's items + total_amount from DB
      await refetchSingleOrder(orderId)

      // FIX PRICE: Correct the price if backend failed to apply UOM conversion
      if (mountedRef.current && itemData.product_id) {
        // itemData.product_id is holding SKU in this context (see line 1195)
        const productSku = itemData.product_id
        const catalogProduct = products.find(p => p.sku === productSku)
        if (catalogProduct) {
          await fixOrderItemPrice(
            orderId,
            catalogProduct.id,
            catalogProduct.product_name,
            itemData.order_uom
          )
        }
      }

    } catch (err: any) {
      console.error('Error adding order item:', err)
      if (mountedRef.current) {
        // Extract clean error message from RPC error
        let errorMessage = 'Failed to add order item'

        // Supabase RPC errors have the message in err.message
        const errorMsg = err?.message || err?.error?.message || String(err)

        if (errorMsg) {
          // Handle price list errors (most common)
          if (errorMsg.includes('not in price list') || errorMsg.includes('price list')) {
            // Extract product SKU from error message
            const skuMatch = errorMsg.match(/Product\s+([^\s]+)/i)
            const productSku = skuMatch ? skuMatch[1] : 'the selected product'
            errorMessage = `Product "${productSku}" is not configured in the customer's price list for the selected UOM (${itemData.order_uom}). To fix this:\n• Add this product/UOM to the customer's price list in the database, OR\n• Select a different UOM that has pricing configured, OR\n• Assign a different price list to this customer.`
          } else if (errorMsg.includes('price list') || errorMsg.includes('pricing')) {
            errorMessage = 'Pricing error: ' + errorMsg
          } else if (errorMsg.includes('stock') || errorMsg.includes('inventory') || errorMsg.includes('insufficient')) {
            errorMessage = 'Inventory error: ' + errorMsg
          } else if (errorMsg.includes('customer') || errorMsg.includes('level')) {
            errorMessage = 'Customer configuration error: ' + errorMsg
          } else if (errorMsg.includes('not found') || errorMsg.includes('does not exist')) {
            errorMessage = 'Product not found: ' + errorMsg
          } else {
            errorMessage = errorMsg
          }
        }

        setError(errorMessage)
      }
    } finally {
      if (mountedRef.current) {
        setAddingItem(prev => ({ ...prev, [orderId]: false }))
      }
    }
  }

  /**
   * Helper to verify and fix order item price if backend RPC failed to apply UOM conversion.
   * This handles cases where 1 CARTON = 100 PCS, but price comes as 1 PCS price.
   */
  const fixOrderItemPrice = async (orderId: string, productId: string, productName: string, uomCode: string) => {
    if (!supabase) return

    try {
      // 1. Get conversion factor
      const factor = await getChainedConversionToPcs(productId, uomCode);

      // If check for factor 1 is skipped, we might fix base price errors too.
      // But let's keep it robust. If factor is 0 or null, default to 1 for safety.
      const safeFactor = factor || 1;


      // 2. Fetch Order Data to get Price List & Level
      const { data: order } = await supabase
        .from('orders')
        .select('price_list_id, customer_level_snapshot')
        .eq('id', orderId)
        .single();

      if (!order || !order.price_list_id) return;

      // 3. Fetch Base Price for Product + Price List
      const { data: pli } = await supabase
        .from('price_list_items')
        .select('id, base_price')
        .eq('price_list_id', order.price_list_id)
        .eq('product_id', productId)
        .maybeSingle();

      if (!pli) return;

      // 4. Calculate Expected Unit Price (with Level override)
      let finalBasePrice = pli.base_price || 0;

      if (order.customer_level_snapshot) {
        const { data: levelPrice } = await supabase
          .from('price_list_item_levels')
          .select('landed_price')
          .eq('price_list_item_id', pli.id)
          .eq('customer_level', order.customer_level_snapshot.toLowerCase()) // ensure lowercase match
          .maybeSingle();

        if (levelPrice) {
          finalBasePrice = levelPrice.landed_price;
        }
      }

      const expectedUnitPrice = finalBasePrice * safeFactor;

      // 5. Check actual inserted item price
      const { data: items } = await supabase
        .from('order_items')
        .select('id, unit_price, quantity, inventory_items!inner(product_name)')
        .eq('order_id', orderId)
        .ilike('inventory_items.product_name', `%${productName}%`) // Use fuzzy match on inventory name
        .order('created_at', { ascending: false })
        .limit(1);

      if (items && items.length > 0) {
        const item = items[0];

        // Check for discrepancy (> 1% diff)
        if (Math.abs(item.unit_price - expectedUnitPrice) > (expectedUnitPrice * 0.01)) {
          console.log(`[Price Fix] Correcting price for ${productName}. found: ${item.unit_price}, expected: ${expectedUnitPrice} (Factor: ${safeFactor})`);

          await supabase
            .from('order_items')
            .update({
              unit_price: expectedUnitPrice
            })
            .eq('id', item.id);

          // Force a refetch to update UI
          await refetchSingleOrder(orderId);
        }
      }

    } catch (err) {
      console.error('Error in fixOrderItemPrice:', err);
    }
  }

  const handleAddCustomer = async () => {
    if (!supabase || !canModifyOrders) {
      if (mountedRef.current) {
        setError('You do not have permission to add customers')
      }
      return
    }

    if (!newCustomerData.name.trim()) {
      if (mountedRef.current) {
        setError('Customer name is required')
      }
      return
    }

    if (!newCustomerData.customer_level) {
      if (mountedRef.current) {
        setError('Customer level is required')
      }
      return
    }

    // Validate GSTIN if provided
    const gstinValue = newCustomerData.gstin.trim().toUpperCase()
    if (gstinValue && !GSTIN_REGEX.test(gstinValue)) {
      setNewCustomerGstinError('Invalid GST number format (e.g. 27ABCDE1234F2Z5)')
      return
    }
    setNewCustomerGstinError(null)

    if (mountedRef.current) {
      setAddingCustomer(true)
      setError(null)
    }

    try {
      const { data, error: insertError } = await supabase
        .from('customers')
        .insert({
          name: newCustomerData.name.trim(),
          phone: newCustomerData.phone.trim() || null,
          status: 'active',
          customer_level: newCustomerData.customer_level,
          gstin: gstinValue || null
        })
        .select()
        .single()

      if (insertError) {
        console.error('Error creating customer:', insertError, {
          payload: {
            name: newCustomerData.name.trim(),
            phone: newCustomerData.phone.trim() || null,
            status: 'active',
            customer_level: newCustomerData.customer_level,
            gstin: gstinValue || null
          }
        })
        // Check for GSTIN constraint error
        if (insertError.message.includes('gstin') || insertError.code === '23514') {
          setNewCustomerGstinError('Invalid GST number. Please check and try again.')
        } else {
          if (mountedRef.current) {
            setError(`Failed to create customer: ${insertError.message}`)
          }
        }
        return
      }

      // Refresh customers list
      await fetchCustomers()

      // Auto-select the newly created customer
      if (mountedRef.current && data) {
        setSelectedCustomerId(data.id)
        setCustomerName(data.name)
        setShowAddCustomerModal(false)
        setNewCustomerData({ name: '', phone: '', customer_level: '', gstin: '' })
        setNewCustomerGstinError(null)
        setSuccess('Customer added successfully')
      }
    } catch (err: any) {
      console.error('Error in handleAddCustomer:', err)
      if (mountedRef.current) {
        setError(err.message || 'Failed to add customer')
      }
    } finally {
      if (mountedRef.current) {
        setAddingCustomer(false)
      }
    }
  }

  // Handle customer selection - auto-fill customer_name
  const handleCustomerSelect = (customerId: string) => {
    if (customerId === '') {
      setSelectedCustomerId(null)
      setCustomerName('')
      return
    }

    const customer = customers.find(c => c.id === customerId)
    if (customer) {
      setSelectedCustomerId(customerId)
      setCustomerName(customer.name)
    }
  }

  // Filter customers based on search
  const filteredCustomers = customers.filter(customer =>
    customer.name.toLowerCase().includes(customerSearchFilter.toLowerCase())
  )

  // ─── Recycle Bin: Fetch deleted (soft-deleted) orders ──────────────────
  const fetchDeletedOrders = useCallback(async () => {
    if (!supabase || !user || !isSuperadmin) return

    // If we already know the column doesn't exist, don't make a failing request
    if (softDeleteConfigured === false) {
      if (mountedRef.current) setDeletedOrders([])
      return
    }

    setLoadingDeletedOrders(true)
    try {
      const { data, error: fetchErr } = await supabase
        .from('orders')
        .select('*')
        .not('deleted_at', 'is', null)
        .order('deleted_at', { ascending: false })

      if (fetchErr) {
        // If deleted_at column doesn't exist yet, mark as unconfigured
        if (fetchErr.code === '42703' || fetchErr.message?.includes('deleted_at') || fetchErr.message?.includes('does not exist')) {
          console.warn('[Recycle Bin] deleted_at column not found, soft-delete not configured')
          if (mountedRef.current) {
            setSoftDeleteConfigured(false)
            setDeletedOrders([])
          }
        } else {
          console.error('Error fetching deleted orders:', fetchErr)
          if (mountedRef.current) setError(`Failed to fetch deleted orders: ${fetchErr.message}`)
        }
      } else if (mountedRef.current) {
        setSoftDeleteConfigured(true)
        setDeletedOrders(data || [])
      }
    } catch (err: any) {
      console.error('Error in fetchDeletedOrders:', err)
    } finally {
      if (mountedRef.current) setLoadingDeletedOrders(false)
    }
  }, [supabase, user, isSuperadmin, softDeleteConfigured])

  // Fetch deleted orders when switching to recycle bin tab
  useEffect(() => {
    if (activeTab === 'recyclebin' && isSuperadmin) {
      fetchDeletedOrders()
    }
  }, [activeTab, isSuperadmin, fetchDeletedOrders])

  // Filtered deleted orders by search
  const filteredDeletedOrders = useMemo(() => {
    if (!deletedOrderSearchFilter.trim()) return deletedOrders
    const term = deletedOrderSearchFilter.toLowerCase().trim()
    return deletedOrders.filter(o =>
      (o.customer_name?.toLowerCase().includes(term)) ||
      (o.order_number?.toLowerCase().includes(term))
    )
  }, [deletedOrders, deletedOrderSearchFilter])

  // ─── Recycle Bin: Restore a soft-deleted order ────────────────────────
  const handleRestoreOrder = async (orderId: string) => {
    if (!supabase || !isSuperadmin) {
      setError('Only superadmins can restore orders')
      return
    }

    setRestoringOrder(prev => ({ ...prev, [orderId]: true }))
    setError(null)

    try {
      const { error: restoreErr } = await supabase
        .from('orders')
        .update({ deleted_at: null })
        .eq('id', orderId)

      if (restoreErr) {
        console.error('Error restoring order:', restoreErr)
        if (mountedRef.current) setError(`Failed to restore order: ${restoreErr.message}`)
        return
      }

      if (mountedRef.current) {
        setSuccess('Order restored successfully')
        // Remove from deleted list locally
        setDeletedOrders(prev => prev.filter(o => o.id !== orderId))
        // Refresh the main orders list so the restored order appears there
        fetchOrders()
      }
    } catch (err: any) {
      console.error('Error in handleRestoreOrder:', err)
      if (mountedRef.current) setError(err.message || 'Failed to restore order')
    } finally {
      if (mountedRef.current) setRestoringOrder(prev => ({ ...prev, [orderId]: false }))
    }
  }

  // ─── Recycle Bin: Permanently delete an order ─────────────────────────
  const handlePermanentDeleteOrder = async (orderId: string) => {
    if (!supabase || !isSuperadmin) {
      setError('Only superadmins can permanently delete orders')
      return
    }

    setPermanentDeleteLoading(prev => ({ ...prev, [orderId]: true }))
    setError(null)

    try {
      // Full cascade hard-delete (same steps as the old handleDeleteOrder)

      // 1. Check / delete invoices
      const { data: orderInvoices } = await supabase
        .from('invoices')
        .select('id')
        .eq('order_id', orderId)

      if (orderInvoices && orderInvoices.length > 0) {
        const invoiceIds = orderInvoices.map(inv => inv.id)
        // Delete invoice_items
        await supabase.from('invoice_items').delete().in('invoice_id', invoiceIds)
        // Delete invoices
        await supabase.from('invoices').delete().eq('order_id', orderId)
      }

      // 2. Clear invoice refs
      await supabase
        .from('orders')
        .update({ invoice_id: null, invoice_status: 'pending' })
        .eq('id', orderId)
        .then(() => { }) // ignore errors for missing columns

      // 3. Delete order_items
      await supabase.from('order_items').delete().eq('order_id', orderId)

      // 4. Delete payments
      await supabase.from('order_payments').delete().eq('order_id', orderId).then(() => { })

      // 5. Delete dispatches from order_dispatches table (ignore errors if table/rows don't exist)
      const { error: dispatchDeleteErr } = await supabase
        .from('order_dispatches')
        .delete()
        .eq('order_id', orderId)
      if (dispatchDeleteErr) {
        // Only log as info, not an error — table may not exist or have no rows
        console.info('[Permanent Delete] order_dispatches cleanup:', dispatchDeleteErr.message)
      }

      // 6. Delete the order itself
      const { error: orderDeleteError } = await supabase
        .from('orders')
        .delete()
        .eq('id', orderId)

      if (orderDeleteError) {
        console.error('Error permanently deleting order:', orderDeleteError)
        if (mountedRef.current) setError(`Failed to permanently delete order: ${orderDeleteError.message}`)
        return
      }

      console.log(`[Recycle Bin] Order ${orderId} permanently deleted by superadmin`)

      if (mountedRef.current) {
        setSuccess('Order permanently deleted')
        setShowPermanentDeleteModal(prev => ({ ...prev, [orderId]: false }))
        setDeletedOrders(prev => prev.filter(o => o.id !== orderId))
      }
    } catch (err: any) {
      console.error('Error in handlePermanentDeleteOrder:', err)
      if (mountedRef.current) setError(err.message || 'Failed to permanently delete order')
    } finally {
      if (mountedRef.current) setPermanentDeleteLoading(prev => ({ ...prev, [orderId]: false }))
    }
  }

  // Handle delete order — now SOFT-DELETE (moves to recycle bin)
  // Superadmin only — sets deleted_at = NOW() instead of removing from DB
  const handleDeleteOrder = async (orderId: string, reason: string) => {
    if (!supabase || !isSuperadmin) {
      setError('Only superadmins can delete orders')
      return
    }

    if (!reason.trim()) {
      setError('Please provide a reason for deleting this order')
      return
    }

    setDeleteOrderLoading(prev => ({ ...prev, [orderId]: true }))
    setError(null)

    try {
      // Soft-delete: set deleted_at timestamp and save reason
      const now = new Date().toISOString()
      let softDeleteError: any = null

      // Try with deletion_reason column first
      const result1 = await supabase
        .from('orders')
        .update({ deleted_at: now, deletion_reason: reason.trim() })
        .eq('id', orderId)

      softDeleteError = result1.error

      // If deletion_reason column doesn't exist, retry with just deleted_at
      if (softDeleteError && (softDeleteError.code === '42703' || softDeleteError.message?.includes('does not exist'))) {
        console.warn('[Soft Delete] deletion_reason column not found, saving without reason')
        const result2 = await supabase
          .from('orders')
          .update({ deleted_at: now })
          .eq('id', orderId)

        softDeleteError = result2.error
      }

      if (softDeleteError) {
        setError(`Failed to delete order: ${softDeleteError.message}`)
        return
      }

      // Log the deletion reason
      console.log(`[Soft Delete] Order ${orderId} moved to recycle bin. Reason: ${reason}`)

      if (mountedRef.current) {
        setSuccess('Order moved to Recycle Bin')
        setShowDeleteOrderModal(prev => ({ ...prev, [orderId]: false }))
        setDeleteOrderData(prev => ({ ...prev, [orderId]: { reason: '' } }))
      }

      // Refresh orders list (will exclude soft-deleted)
      await fetchOrders()
    } catch (err: any) {
      // Suppress browser-extension errors
      if (err?.message && (
        err.message.includes('disconnected port') ||
        err.message.includes('proxy.js') ||
        err.message.includes('backendManager.js')
      )) return

      console.error('Error in handleDeleteOrder:', err)
      if (mountedRef.current) {
        setError(err.message || 'Failed to delete order')
      }
    } finally {
      if (mountedRef.current) {
        setDeleteOrderLoading(prev => ({ ...prev, [orderId]: false }))
      }
    }
  }

  // Handle deleting an order item (only allowed before invoice is generated)
  const handleDeleteOrderItem = async (orderId: string, orderItemId: string) => {
    if (!supabase || !canModifyOrders) {
      setError('You do not have permission to modify order items')
      return
    }

    setOrderItemLoading(prev => ({ ...prev, [orderItemId]: true }))
    setError(null)

    try {
      // Get the order item to know the total_price to subtract
      const { data: orderItem, error: fetchError } = await supabase
        .from('order_items')
        .select('total_price')
        .eq('id', orderItemId)
        .single()

      if (fetchError || !orderItem) {
        setError('Failed to fetch order item')
        return
      }

      // Delete the order item
      const { error: deleteError } = await supabase
        .from('order_items')
        .delete()
        .eq('id', orderItemId)

      if (deleteError) {
        console.error('Error deleting order item:', deleteError)
        setError(`Failed to delete order item: ${deleteError.message}`)
        return
      }

      // Recalculate order total from remaining items
      const { data: remainingItems } = await supabase
        .from('order_items')
        .select('total_price')
        .eq('order_id', orderId)

      const newTotal = (remainingItems || []).reduce((sum: number, item: any) => sum + (item.total_price || 0), 0)

      await supabase
        .from('orders')
        .update({ total_amount: newTotal, updated_at: new Date().toISOString() })
        .eq('id', orderId)

      if (mountedRef.current) {
        setSuccess('Order item deleted successfully')
        setDeletingOrderItem(null)
        await fetchOrders()
      }
    } catch (err: any) {
      console.error('Error in handleDeleteOrderItem:', err)
      if (mountedRef.current) {
        setError(err.message || 'Failed to delete order item')
      }
    } finally {
      if (mountedRef.current) {
        setOrderItemLoading(prev => ({ ...prev, [orderItemId]: false }))
      }
    }
  }

  // Handle updating order item quantity and/or UOM via DB RPC (no client-side pricing)
  const handleUpdateOrderItem = async (orderId: string, orderItemId: string, newQuantity: number, newUom: string) => {
    if (!supabase || !canModifyOrders) {
      setError('You do not have permission to modify order items')
      return
    }

    if (newQuantity <= 0) {
      setError('Quantity must be greater than 0')
      return
    }

    const selectedUomCode = (newUom || 'CARTON').toUpperCase()

    // --- Duplicate SKU+UOM guard ---
    // Check if another line in this order already has the same SKU + UOM
    const order = orders.find(o => o.id === orderId)
    if (order) {
      // Find the item being edited to get its inventory_item_id
      const editedItem = order.order_items.find((it: any) => it.id === orderItemId) as any
      if (editedItem) {
        const duplicate = order.order_items.find((it: any) => {
          if (it.id === orderItemId) return false // skip self
          const itUom = typeof it.order_uom === 'object' ? it.order_uom?.code : it.order_uom
          return it.inventory_item_id === editedItem.inventory_item_id
            && (itUom || '').toUpperCase() === selectedUomCode
        })
        if (duplicate) {
          setError(
            `Another line for the same product already uses UOM "${selectedUomCode}". ` +
            `Please update the existing line's quantity instead of creating a duplicate.`
          )
          return
        }
      }
    }

    setOrderItemLoading(prev => ({ ...prev, [orderItemId]: true }))
    setError(null)

    try {
      // Let the DB handle pricing, UOM resolution, and total_price + order total_amount
      console.log('[reprice_order_item_v1] Calling RPC:', {
        p_order_item_id: orderItemId,
        p_new_uom_code: selectedUomCode,
        p_new_qty: newQuantity
      })

      const { data: rpcData, error: rpcError } = await supabase.rpc('reprice_order_item_v1', {
        p_order_item_id: orderItemId,
        p_new_uom_code: selectedUomCode,
        p_new_qty: newQuantity
      })

      if (rpcError) {
        console.error('[reprice_order_item_v1] RPC error:', {
          code: rpcError.code,
          message: rpcError.message,
          details: (rpcError as any).details,
          hint: (rpcError as any).hint
        })
        if (mountedRef.current) {
          setError(`Failed to update order item: ${rpcError.message}`)
        }
        return
      }

      console.log('[reprice_order_item_v1] Success:', rpcData)

      if (mountedRef.current) {
        setSuccess('Order item updated successfully')
        setEditingOrderItem(null)
        setEditItemQuantity(0)
        setEditItemUom('')
        // Refetch this order's items + total_amount from DB
        await refetchSingleOrder(orderId)
      }
    } catch (err: any) {
      console.error('Error in handleUpdateOrderItem:', err)
      if (mountedRef.current) {
        setError(err.message || 'Failed to update order item')
      }
    } finally {
      if (mountedRef.current) {
        setOrderItemLoading(prev => ({ ...prev, [orderItemId]: false }))
      }
    }
  }


  const handleAddPayment = async (orderId: string) => {
    if (!supabase || !canModifyOrders) {
      setError('You do not have permission to add payments')
      return
    }

    const formData = paymentFormData[orderId]
    if (!formData) {
      setError('Payment form data is missing')
      return
    }

    // Validate form
    if (!formData.amount || formData.amount <= 0) {
      setError('Amount must be greater than 0')
      return
    }

    if (!formData.payment_mode) {
      setError('Payment mode is required')
      return
    }

    setError(null)
    setSuccess(null)

    try {
      // Insert into order_payments table
      const { error: insertError } = await supabase
        .from('order_payments')
        .insert({
          order_id: orderId,
          amount: formData.amount,
          payment_mode: formData.payment_mode,
          reference_note: formData.reference_note?.trim() || null
        })

      if (insertError) {
        console.error('Error adding payment:', insertError)
        setError(`Failed to add payment: ${insertError.message}`)
        return
      }

      setSuccess('Payment added successfully')

      // Reset form
      setShowPaymentForm(prev => ({ ...prev, [orderId]: false }))
      setPaymentFormData(prev => ({
        ...prev,
        [orderId]: { amount: 0, payment_mode: '', reference_note: '' }
      }))

      // Re-fetch orders to show new payment
      await fetchOrders()
    } catch (err: any) {
      console.error('Error in handleAddPayment:', err)
      setError(err.message || 'Failed to add payment')
    }
  }

  const fetchDispatchesForOrder = useCallback(async (orderId: string) => {
    if (!supabase || !mountedRef.current) return

    try {
      const { data, error } = await supabase
        .from('order_dispatches')
        .select('id, inventory_item_id, quantity, created_at, is_reversed')
        .eq('order_id', orderId)
        .order('created_at', { ascending: false })

      if (error) {
        console.error('Error fetching dispatches:', error)
        if (mountedRef.current) {
          setError(`Failed to fetch dispatches: ${error.message}`)
        }
        return
      }

      if (mountedRef.current) {
        setDispatches(prev => ({
          ...prev,
          [orderId]: data || []
        }))
      }
    } catch (err: any) {
      console.error('Error in fetchDispatchesForOrder:', err)
      if (mountedRef.current) {
        setError(err.message || 'Failed to fetch dispatches')
      }
    }
  }, [])

  const handleReverseDispatch = async (orderId: string, dispatchId: string, reason: string) => {
    if (!supabase || !canModifyOrders) {
      setError('You do not have permission to reverse dispatches')
      return
    }

    if (!reason.trim()) {
      setError('Reason is required')
      return
    }

    setReverseDispatchLoading(prev => ({ ...prev, [orderId]: true }))
    setError(null)
    setSuccess(null)

    try {
      // Call RPC function
      const { data, error: rpcError } = await supabase.rpc('reverse_dispatch', {
        p_dispatch_id: dispatchId,
        p_reason: reason.trim()
      })

      if (rpcError) {
        console.error('Error reversing dispatch:', rpcError)
        if (mountedRef.current) {
          setError(`Failed to reverse dispatch: ${rpcError.message}`)
          setReverseDispatchLoading(prev => ({ ...prev, [orderId]: false }))
        }
        return
      }

      if (mountedRef.current) {
        setSuccess('Dispatch reversed successfully')

        // Reset form
        setReverseDispatchData(prev => ({
          ...prev,
          [orderId]: { dispatchId: '', reason: '' }
        }))

        // Close modal
        setShowReverseDispatchModal(prev => ({ ...prev, [orderId]: false }))
        openingReverseDispatchRef.current[orderId] = false
      }

      // Re-fetch orders, inventory, and dispatches to reflect backend changes
      await fetchInventoryItems()
      await fetchOrders()
      await fetchDispatchesForOrder(orderId)

      setReverseDispatchLoading(prev => ({ ...prev, [orderId]: false }))
    } catch (err: any) {
      console.error('Error in handleReverseDispatch:', err)
      if (mountedRef.current) {
        setError(err.message || 'Failed to reverse dispatch')
        setReverseDispatchLoading(prev => ({ ...prev, [orderId]: false }))
      }
    }
  }

  const handleOpenReverseDispatchModal = useCallback(async (orderId: string) => {
    // Prevent multiple simultaneous calls using ref
    if (openingReverseDispatchRef.current[orderId] || !mountedRef.current) {
      return
    }

    openingReverseDispatchRef.current[orderId] = true

    try {
      // Set modal state first
      if (mountedRef.current) {
        setShowReverseDispatchModal(prev => ({ ...prev, [orderId]: true }))

        setReverseDispatchData(prev => ({
          ...prev,
          [orderId]: { dispatchId: '', reason: '' }
        }))
      }

      // Then fetch dispatches
      await fetchDispatchesForOrder(orderId)
    } catch (err: any) {
      console.error('Error opening reverse dispatch modal:', err)
      if (mountedRef.current) {
        setError(err.message || 'Failed to open reverse dispatch modal')
        // Close modal on error
        setShowReverseDispatchModal(prev => ({ ...prev, [orderId]: false }))
      }
    } finally {
      openingReverseDispatchRef.current[orderId] = false
    }
  }, [fetchDispatchesForOrder])

  const handleCancelOrder = async (orderId: string, reason: string) => {
    if (!supabase || !canModifyOrders) {
      setError('You do not have permission to cancel orders')
      return
    }

    if (!reason.trim()) {
      setError('Cancel reason is required')
      return
    }

    if (mountedRef.current) {
      setCancelOrderLoading(prev => ({ ...prev, [orderId]: true }))
      setError(null)
      setSuccess(null)
    }

    try {
      // Call RPC function
      const { data, error: rpcError } = await supabase.rpc('cancel_order', {
        p_order_id: orderId,
        p_reason: reason.trim()
      })

      if (rpcError) {
        console.error('Error cancelling order:', rpcError)
        if (mountedRef.current) {
          setError(`Failed to cancel order: ${rpcError.message}`)
          setCancelOrderLoading(prev => ({ ...prev, [orderId]: false }))
        }
        return
      }

      setSuccess('Order cancelled successfully')

      // Reset form
      setCancelOrderData(prev => ({
        ...prev,
        [orderId]: { reason: '' }
      }))

      // Close modal
      setShowCancelOrderModal(prev => ({ ...prev, [orderId]: false }))

      // Re-fetch orders to reflect backend changes
      await fetchOrders()

      setCancelOrderLoading(prev => ({ ...prev, [orderId]: false }))
    } catch (err: any) {
      console.error('Error in handleCancelOrder:', err)
      setError(err.message || 'Failed to cancel order')
      setCancelOrderLoading(prev => ({ ...prev, [orderId]: false }))
    }
  }

  const handleGenerateInvoice = async (orderId: string) => {
    if (!supabase || !canModifyOrders) {
      setError('You do not have permission to generate invoices')
      return
    }

    setError(null)
    setSuccess(null)
    setGeneratingInvoice(prev => ({ ...prev, [orderId]: true }))

    try {
      // Try new category-based invoice generation first
      let data: any = null
      let rpcError: any = null

      // Call category-based RPC (generates separate invoices per category)
      const result = await supabase.rpc('generate_invoices_by_category', {
        p_order_id: orderId
      })

      data = result.data
      rpcError = result.error

      // Fallback to legacy RPC if new one doesn't exist
      if (rpcError && (rpcError.code === 'PGRST202' || rpcError.message?.includes('does not exist'))) {
        console.warn('generate_invoices_by_category not found, using legacy generate_invoice_for_order')
        const legacyResult = await supabase.rpc('generate_invoice_for_order', {
          p_order_id: orderId
        })
        data = legacyResult.data
        rpcError = legacyResult.error
      }

      if (rpcError) {
        console.error('Error generating invoice:', rpcError)
        setError(`Failed to generate invoice: ${rpcError.message}`)
        setGeneratingInvoice(prev => ({ ...prev, [orderId]: false }))
        return
      }

      if (mountedRef.current) {
        // Show appropriate success message
        const invoicesCount = data?.invoices_count || 1
        if (invoicesCount > 1) {
          setSuccess(`${invoicesCount} invoices generated successfully (one per category)`)
        } else {
          setSuccess('Invoice generated successfully')
        }

        // Optimistically update local state to reflect invoiced status
        setOrders(prev => prev.map(o => o.id === orderId ? { ...o, invoice_status: 'invoiced' } : o));
      }

      // Re-fetch orders to get updated invoice_status and invoice_id
      if (mountedRef.current) {
        // Fetch invoice info for the newly created invoice BEFORE general fetch 
        // to ensure invoices state has the data if orphan detection runs
        if (data) {
          await fetchInvoiceForOrder(orderId)
        }
        await refetchSingleOrder(orderId)
      }
    } catch (err: any) {
      console.error('Error in handleGenerateInvoice:', err)
      if (mountedRef.current) {
        setError(err.message || 'Failed to generate invoice')
      }
    } finally {
      if (mountedRef.current) {
        setGeneratingInvoice(prev => ({ ...prev, [orderId]: false }))
      }
    }
  }

  const fetchInvoiceForOrder = useCallback(async (orderId: string) => {
    if (!supabase) return

    try {
      // Fetch ALL invoices for the order (may have multiple per category)
      const { data, error } = await supabase
        .from('invoices')
        .select('id, invoice_number, category_name, gst_rate, total_amount')
        .eq('order_id', orderId)
        .order('created_at', { ascending: true })

      if (error) {
        console.error('Error fetching invoices:', error)
        return
      }

      if (mountedRef.current) {
        if (data && data.length > 0) {
          // Store the first invoice for backwards compatibility, but also store all
          setInvoices(prev => ({
            ...prev,
            [orderId]: data[0],
            [`${orderId}_all`]: data  // Store all invoices with special key
          }))
        } else {
          // No invoices - remove from state
          setInvoices(prev => {
            const newState = { ...prev }
            delete newState[orderId]
            delete newState[`${orderId}_all`]
            return newState
          })
        }
      }
    } catch (err: any) {
      console.error('Error in fetchInvoiceForOrder:', err)
    }
  }, [supabase])

  const handleDispatchOrder = async (orderId: string) => {
    if (!supabase || !canModifyOrders) {
      setError('You do not have permission to dispatch orders')
      return
    }

    setError(null)
    setSuccess(null)

    try {
      // Get the order to check invoice and payment status
      const order = orders.find(o => o.id === orderId)
      if (!order) {
        setError('Order not found')
        return
      }

      // Dispatch gating: require invoice_status == 'invoiced' AND payment_status IN ('partial', 'paid')
      const invoiceStatus = (order as any).invoice_status
      const paymentStatus = (order as any).payment_status

      if (invoiceStatus !== 'invoiced') {
        setError('Generate invoice and record payment before dispatch.')
        return
      }

      if (paymentStatus !== 'partial' && paymentStatus !== 'paid') {
        setError('Generate invoice and record payment before dispatch.')
        return
      }

      const orderItems = order.order_items || []
      if (orderItems.length === 0) {
        setError('Order has no items to dispatch')
        return
      }

      // Build dispatch records for each order item
      // Each dispatch record needs: order_id, inventory_item_id, quantity (in PCS)
      // IMPORTANT: Convert order quantity (in order UOM) to base unit (PCS) for inventory deduction
      const dispatchRecords: Array<{ order_id: string; inventory_item_id: string; quantity: number }> = []

      for (const item of orderItems as any[]) {
        if (!item.inventory_item_id) {
          throw new Error(`Order item ${item.id} is missing inventory_item_id`)
        }

        // Get the UOM code from order_uom (which is enriched during fetch)
        const orderUomCode = item.order_uom?.code || 'PCS'
        const orderQuantity = item.quantity || 0

        // Find the product for this order item to get product_id for UOM conversion
        // We need to find product by inventory_item's SKU
        const inventoryItem = inventoryItems.find(inv => inv.id === item.inventory_item_id)
        const product = inventoryItem?.sku ? products.find(p => p.sku === inventoryItem.sku) : null

        let quantityInPcs = orderQuantity

        // If we have a product and the UOM is not PCS, convert to PCS
        if (product && orderUomCode !== 'PCS') {
          try {
            const conversionFactor = await getChainedConversionToPcs(product.id, orderUomCode)
            quantityInPcs = Math.round(orderQuantity * conversionFactor)
            console.log(`[Dispatch] Converting ${orderQuantity} ${orderUomCode} to ${quantityInPcs} PCS (factor: ${conversionFactor}) for ${product.product_name}`)
          } catch (convErr) {
            console.error(`[Dispatch] Error converting UOM for ${item.id}:`, convErr)
            // Fall back to using the raw quantity as a safety measure
            // This shouldn't happen if UOM conversions are properly set up
            quantityInPcs = orderQuantity
          }
        }

        dispatchRecords.push({
          order_id: orderId,
          inventory_item_id: item.inventory_item_id,
          quantity: quantityInPcs
        })
      }

      // Insert dispatch records into order_dispatches
      // Backend triggers will handle:
      // - inventory_items.quantity deduction
      // - orders.dispatched_quantity
      // - orders.dispatch_status
      const { error: dispatchError } = await supabase
        .from('order_dispatches')
        .insert(dispatchRecords)

      if (dispatchError) {
        console.error('Error creating order dispatches:', dispatchError)
        setError(`Failed to create dispatch records: ${dispatchError.message}`)
        return
      }

      if (mountedRef.current) {
        setSuccess('Order dispatched successfully')
      }

      // Re-fetch orders, order_items, and inventory_items to reflect backend changes
      if (mountedRef.current) {
        await fetchInventoryItems()
        await fetchOrders()
      }
    } catch (err: any) {
      console.error('Error in handleDispatchOrder:', err)
      if (mountedRef.current) {
        setError(err.message || 'Failed to dispatch order')
      }
    }
  }

  // Sign out handler
  const handleSignOut = async () => {
    await signOut()
    router.push('/login')
  }

  // Toggle order expansion
  const toggleOrderExpanded = (orderId: string) => {
    setExpandedOrders(prev => ({ ...prev, [orderId]: !prev[orderId] }))
  }

  if (!isSupabaseConfigured()) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 p-4">
        <div className="max-w-md w-full bg-white rounded-xl shadow-lg p-8 text-center">
          <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <AlertCircle className="text-red-600" size={32} />
          </div>
          <h1 className="text-xl font-bold text-gray-900 mb-2">Configuration Required</h1>
          <p className="text-gray-500 mb-6">Supabase is not configured. Please check your .env file.</p>
        </div>
      </div>
    )
  }

  if (authLoading || loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600 mx-auto mb-4"></div>
          <p className="text-gray-500">Loading orders...</p>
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

  if (!user || !canViewOrders) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 p-4">
        <div className="max-w-md w-full bg-white rounded-xl shadow-lg p-8 text-center">
          <div className="w-16 h-16 bg-yellow-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <Ban className="text-yellow-600" size={32} />
          </div>
          <h1 className="text-xl font-bold text-gray-900 mb-2">Access Denied</h1>
          <p className="text-gray-500 mb-6">You do not have permission to view orders.</p>
          <button onClick={() => router.push('/dashboard')} className="btn btn-primary w-full">Back to Dashboard</button>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Sidebar userRole={profile?.role} isOpen={isSidebarOpen} onClose={() => setIsSidebarOpen(false)} />

      <div className="sidebar-offset transition-all duration-300">
        <Header userEmail={user.email} onSignOut={handleSignOut} onMenuClick={() => setIsSidebarOpen(true)} />

        <main className="p-4 md:p-8 w-full max-w-[1920px] mx-auto">
          {/* Page Header */}
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-6">
            <div>
              <h1 className="text-2xl md:text-3xl font-bold text-gray-900 flex items-center gap-3">
                <ShoppingCart className="text-primary-600" size={28} />
                Orders Management
              </h1>
              <p className="text-gray-500 mt-1">
                {canModifyOrders ? 'Create and manage your orders' : 'View order history (read-only)'}
              </p>
            </div>
            <div className="flex gap-3">
              {canModifyOrders && (
                <>
                  {/* Received Orders Button - NEW */}
                  <button
                    onClick={() => setActiveTab('received_orders')}
                    className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-lg font-medium transition-colors border ${activeTab === 'received_orders'
                      ? 'bg-blue-600 text-white border-blue-600 hover:bg-blue-700'
                      : 'bg-white text-gray-700 border-gray-300 hover:bg-gray-50'
                      }`}
                  >
                    <div className="relative flex items-center">
                      <FilePlus size={18} className={activeTab === 'received_orders' ? 'text-white' : 'text-blue-600'} />
                      {receivedOrders.length > 0 && (
                        <span className="absolute -top-1 -right-1 w-2.5 h-2.5 bg-red-500 rounded-full border-2 border-white animate-pulse"></span>
                      )}
                    </div>
                    <span>Received Orders</span>
                    {receivedOrders.length > 0 && (
                      <span className={`ml-1 px-1.5 py-0.5 rounded-full text-xs font-bold ${activeTab === 'received_orders'
                        ? 'bg-blue-500 text-white'
                        : 'bg-blue-100 text-blue-700'
                        }`}>
                        {receivedOrders.length}
                      </span>
                    )}
                  </button>

                  <button
                    onClick={() => setShowCreateForm(!showCreateForm)}
                    className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-lg font-medium transition-colors ${showCreateForm
                      ? 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                      : 'bg-primary-600 text-white hover:bg-primary-700'
                      }`}
                  >
                    {showCreateForm ? (
                      <>
                        <X size={18} />
                        Cancel
                      </>
                    ) : (
                      <>
                        <Plus size={18} />
                        Create New Order
                      </>
                    )}
                  </button>
                </>
              )}
            </div>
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


          {/* Create Order Form */}
          {/* Create Order Form */}
          {showCreateForm && canModifyOrders && (
            <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-xl border border-gray-200 dark:border-slate-700 overflow-hidden mb-8 transition-all duration-300 animate-in fade-in slide-in-from-top-4">
              {/* Premium Header */}
              <div className="relative overflow-hidden">
                <div className="absolute inset-0 bg-gradient-to-r from-primary-600 via-primary-500 to-blue-500"></div>
                <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjAiIGhlaWdodD0iNjAiIHZpZXdCb3g9IjAgMCA2MCA2MCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48ZyBmaWxsPSJub25lIiBmaWxsLXJ1bGU9ImV2ZW5vZGQiPjxnIGZpbGw9IiNmZmZmZmYiIGZpbGwtb3BhY2l0eT0iMC4xIj48cGF0aCBkPSJNMzYgMzBoLTZWMGg2djMwem0wIDMwaC02VjQyaDZ2MTh6Ii8+PC9nPjwvZz48L3N2Zz4=')] opacity-30"></div>
                <div className="relative px-8 py-6 flex items-center justify-between">
                  <div className="flex items-center gap-4">
                    <div className="w-14 h-14 bg-white/20 backdrop-blur-sm rounded-2xl flex items-center justify-center shadow-lg">
                      <ShoppingCart size={28} className="text-white" />
                    </div>
                    <div>
                      <h2 className="text-xl font-bold text-white">Create New Order</h2>
                      <p className="text-primary-100 text-sm">Enter customer details and add items to the order</p>
                    </div>
                  </div>
                  <div className="hidden md:flex items-center gap-3 bg-white/10 backdrop-blur-sm rounded-xl px-4 py-2">
                    <div className="flex items-center gap-2">
                      <div className="w-7 h-7 rounded-full bg-white text-primary-600 flex items-center justify-center font-bold text-sm">1</div>
                      <span className="text-white text-sm font-medium">Customer</span>
                    </div>
                    <ChevronRight size={16} className="text-white/50" />
                    <div className="flex items-center gap-2">
                      <div className="w-7 h-7 rounded-full bg-white/30 text-white flex items-center justify-center font-bold text-sm">2</div>
                      <span className="text-white/70 text-sm">Items</span>
                    </div>
                    <ChevronRight size={16} className="text-white/50" />
                    <div className="flex items-center gap-2">
                      <div className="w-7 h-7 rounded-full bg-white/30 text-white flex items-center justify-center font-bold text-sm">3</div>
                      <span className="text-white/70 text-sm">Review</span>
                    </div>
                  </div>
                </div>
              </div>

              <div className="p-8 space-y-8">
                {/* Customer & Pricing Section */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                  {/* Customer Selection Card */}
                  <div className="bg-gradient-to-br from-gray-50 to-slate-50 dark:from-slate-700 dark:to-slate-700 rounded-2xl p-6 border border-gray-200 dark:border-slate-600 shadow-sm">
                    <div className="flex items-center justify-between mb-5">
                      <div className="flex items-center gap-3">
                        <div className="p-2.5 bg-gradient-to-br from-blue-500 to-blue-600 rounded-xl shadow-lg shadow-blue-500/20">
                          <User size={18} className="text-white" />
                        </div>
                        <div>
                          <h3 className="font-bold text-gray-900 dark:text-white">Customer Details</h3>
                          <p className="text-xs text-gray-500 dark:text-gray-400">Select or add a customer</p>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => setShowAddCustomerModal(true)}
                        className="px-4 py-2 bg-gradient-to-r from-primary-500 to-primary-600 text-white text-sm font-semibold rounded-xl hover:from-primary-600 hover:to-primary-700 transition-all shadow-md shadow-primary-500/20 flex items-center gap-1.5"
                      >
                        <Plus size={16} />
                        New Customer
                      </button>
                    </div>

                    <div className="space-y-4">
                      <div className="relative">
                        <select
                          value={selectedCustomerId || ''}
                          onChange={(e) => handleCustomerSelect(e.target.value)}
                          className="w-full h-12 pl-4 pr-10 bg-white dark:bg-slate-600 border-2 border-gray-200 dark:border-slate-500 rounded-xl focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500 text-sm font-medium transition-all shadow-sm outline-none cursor-pointer text-gray-800 dark:text-white"
                        >
                          <option value="">Select existing customer...</option>
                          {filteredCustomers.map((customer) => (
                            <option key={customer.id} value={customer.id}>
                              {customer.name} {customer.phone ? `(${customer.phone})` : ''}
                            </option>
                          ))}
                        </select>
                      </div>

                      {/* Search Filter for Customers */}
                      {customers.length > 5 && (
                        <div className="relative">
                          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                          <input
                            type="text"
                            placeholder="Search customers..."
                            value={customerSearchFilter}
                            onChange={(e) => setCustomerSearchFilter(e.target.value)}
                            className="w-full h-10 pl-9 pr-3 bg-white dark:bg-slate-600 border border-gray-200 dark:border-slate-500 rounded-xl text-sm text-gray-700 dark:text-gray-200 focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500 transition-all outline-none"
                          />
                        </div>
                      )}

                      {/* Divider */}
                      <div className="relative flex items-center py-2">
                        <div className="flex-grow border-t border-gray-200 dark:border-slate-500"></div>
                        <span className="flex-shrink mx-3 text-[10px] font-bold text-gray-400 dark:text-gray-500 uppercase tracking-wider">Or Guest Order</span>
                        <div className="flex-grow border-t border-gray-200 dark:border-slate-500"></div>
                      </div>

                      <input
                        type="text"
                        value={customerName}
                        onChange={(e) => {
                          setCustomerName(e.target.value)
                          if (selectedCustomerId) {
                            setSelectedCustomerId(null)
                          }
                        }}
                        placeholder="Enter guest customer name"
                        className="w-full h-12 px-4 bg-white dark:bg-slate-600 border-2 border-dashed border-gray-300 dark:border-slate-500 rounded-xl focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500 focus:border-solid text-sm shadow-sm outline-none text-gray-800 dark:text-white placeholder:text-gray-400"
                        required
                      />
                    </div>

                    {/* Selected Customer Info Card */}
                    {selectedCustomerId && (() => {
                      const selectedCustomer = customers.find(c => c.id === selectedCustomerId)
                      if (selectedCustomer && selectedCustomer.customer_level) {
                        return (
                          <div className="mt-4 p-4 bg-gradient-to-r from-green-50 to-emerald-50 dark:from-green-900/20 dark:to-emerald-900/20 border border-green-200 dark:border-green-800 rounded-xl animate-in fade-in slide-in-from-top-2">
                            <div className="flex items-start gap-3">
                              <div className="p-2 bg-green-500 rounded-lg">
                                <CheckCircle size={16} className="text-white" />
                              </div>
                              <div className="flex-1 space-y-2">
                                <p className="font-semibold text-green-800 dark:text-green-300 text-sm">Customer Selected</p>
                                <div className="flex flex-wrap gap-2">
                                  <span className="inline-flex items-center px-2.5 py-1 bg-white dark:bg-slate-700 rounded-lg text-xs font-semibold text-gray-700 dark:text-gray-200 border border-gray-200 dark:border-slate-600">
                                    Level: <span className="ml-1 text-primary-600 dark:text-primary-400">{selectedCustomer.customer_level.toUpperCase()}</span>
                                  </span>
                                </div>
                              </div>
                            </div>
                          </div>
                        )
                      }
                      return null
                    })()}
                  </div>
                </div>

                {/* Order Items Section Header */}
                <div className="flex items-center justify-between pt-4">
                  <div className="flex items-center gap-3">
                    <div className="p-2.5 bg-gradient-to-br from-green-500 to-emerald-600 rounded-xl shadow-lg shadow-green-500/20">
                      <Package size={18} className="text-white" />
                    </div>
                    <div>
                      <h3 className="font-bold text-gray-900 dark:text-white text-lg">Order Items</h3>
                      <p className="text-xs text-gray-500 dark:text-gray-400">Add products to your order</p>
                    </div>
                  </div>
                  <div className="px-4 py-2 bg-gradient-to-r from-primary-500 to-blue-500 text-white text-sm font-bold rounded-xl shadow-lg shadow-primary-500/20">
                    {newOrderItems.length} {newOrderItems.length === 1 ? 'Item' : 'Items'}
                  </div>
                </div>

                <div className="space-y-5">
                  {newOrderItems.map((item, index) => {
                    // Logic for filtering
                    const categoryProducts = item.category_id
                      ? products.filter(p => p.category_id === item.category_id && p.is_active)
                      : []
                    const searchTerm = productSearchFilter[index] || ''
                    const searchFilteredProducts = searchTerm
                      ? categoryProducts.filter(p =>
                        p.product_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                        p.sku.toLowerCase().includes(searchTerm.toLowerCase())
                      )
                      : categoryProducts

                    // Check if category is Confectionery for subcategory chips
                    const selectedCategory = item.category_id ? categories.find(c => c.id === item.category_id) : null
                    const categoryName = selectedCategory?.name.toLowerCase() || ''
                    const isConfectionery = categoryName.includes('confectionery')
                    const isBatteries = categoryName.includes('batter')
                    const isHairDye = categoryName.includes('hair') || categoryName.includes('dye')
                    const isToothbrush = categoryName.includes('banat') || categoryName.includes('toothbrush')
                    const isPaperSheets = categoryName.includes('vinsa') || categoryName.includes('paper')
                    const selectedProduct = item.product_id ? products.find(p => p.id === item.product_id) : null
                    const stockQuantity = selectedProduct ? (inventoryBySku[selectedProduct.sku] ?? 0) : 0

                    // Get available UOMs based on category OR product
                    const getAvailableUoms = () => {
                      if (selectedProduct && productAvailableUoms[selectedProduct.sku]) {
                        return productAvailableUoms[selectedProduct.sku]
                      }
                      if (isConfectionery) return ['CARTON', 'JAR']
                      if (isBatteries) return ['CARTON', 'BOX', 'SHEET']
                      if (isHairDye) return ['CARTON', 'BOX']
                      if (isToothbrush) return ['CARTON', 'BOX']
                      if (isPaperSheets) return ['CARTON']
                      return ['CARTON']
                    }
                    const categoryUoms = getAvailableUoms()

                    // Get subcategories from dynamic database relationship
                    const categorySubcatList = selectedCategory?.product_subcategories || []
                    const availableSubcategories = [...categorySubcatList].sort((a, b) => a.name.localeCompare(b.name))

                    // Apply subcategory filter
                    const currentSubcategoryId = selectedSubcategory[index] || 'All'
                    let filteredProducts = searchFilteredProducts
                    if (currentSubcategoryId !== 'All' && availableSubcategories.length > 0) {
                      filteredProducts = searchFilteredProducts.filter(p => p.subcategory_id === currentSubcategoryId)
                    }


                    return (
                      <div key={index} className="p-5 bg-white rounded-xl border border-gray-200 relative group transition-all hover:border-gray-300 shadow-sm hover:shadow-md">
                        {newOrderItems.length > 1 && (
                          <button
                            onClick={() => {
                              setNewOrderItems(newOrderItems.filter((_, i) => i !== index))
                              setProductSearchFilter(prev => {
                                const updated = { ...prev }
                                delete updated[index]
                                return updated
                              })
                            }}
                            className="absolute top-4 right-4 p-1.5 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors opacity-100 md:opacity-0 group-hover:opacity-100 z-10"
                            title="Remove Item"
                          >
                            <X size={18} />
                          </button>
                        )}

                        <div className="grid grid-cols-1 md:grid-cols-12 gap-5 items-end">
                          {/* Category */}
                          <div className="md:col-span-3 space-y-1.5">
                            <label className="text-[10px] font-bold text-gray-500 uppercase tracking-wider">Category</label>
                            <select
                              value={item.category_id}
                              onChange={(e) => {
                                const updated = [...newOrderItems]
                                updated[index].category_id = e.target.value
                                updated[index].product_id = ''
                                setNewOrderItems(updated)
                                setProductSearchFilter(prev => ({ ...prev, [index]: '' }))
                                setSelectedSubcategory(prev => ({ ...prev, [index]: 'All' }))
                              }}
                              className="w-full h-10 px-3 bg-white border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500 text-sm outline-none cursor-pointer"
                              required
                            >
                              <option value="">Select Category</option>
                              {categories.map((cat) => (
                                <option key={cat.id} value={cat.id}>{cat.name}</option>
                              ))}
                            </select>
                          </div>

                          {/* Subcategory Chips - Only show if subcategories exist */}
                          {availableSubcategories.length > 0 && (
                            <div className="md:col-span-9 space-y-1.5">
                              <label className="text-[10px] font-bold text-gray-500 uppercase tracking-wider">Sub-Category</label>
                              <div className="flex flex-wrap gap-2">
                                <button
                                  type="button"
                                  onClick={() => {
                                    setSelectedSubcategory(prev => ({ ...prev, [index]: 'All' }))
                                    // Clear product selection when subcategory changes
                                    const updated = [...newOrderItems]
                                    updated[index].product_id = ''
                                    setNewOrderItems(updated)
                                  }}
                                  className={`px-3 py-1.5 text-xs font-medium rounded-full border transition-all ${currentSubcategoryId === 'All'
                                    ? 'bg-primary-600 text-white border-primary-600 shadow-sm'
                                    : 'bg-white text-gray-600 border-gray-300 hover:border-primary-400 hover:text-primary-600'
                                    }`}
                                >
                                  All ({searchFilteredProducts.length})
                                </button>
                                {availableSubcategories.map(sub => {
                                  const count = searchFilteredProducts.filter(p => p.subcategory_id === sub.id).length
                                  if (count === 0) return null // Hide empty subcategories

                                  const isSelected = currentSubcategoryId === sub.id
                                  return (
                                    <button
                                      key={sub.id}
                                      type="button"
                                      onClick={() => {
                                        setSelectedSubcategory(prev => ({ ...prev, [index]: sub.id }))
                                        // Clear product selection when subcategory changes
                                        const updated = [...newOrderItems]
                                        updated[index].product_id = ''
                                        setNewOrderItems(updated)
                                      }}
                                      className={`px-3 py-1.5 text-xs font-medium rounded-full border transition-all flex items-center gap-1.5 ${isSelected
                                        ? 'bg-primary-600 text-white border-primary-600 shadow-sm'
                                        : 'bg-white text-gray-600 border-gray-300 hover:border-primary-400 hover:text-primary-600'
                                        }`}
                                    >
                                      {sub.name}
                                      <span className={`px-1 rounded-full text-[10px] bg-black/10`}>
                                        {count}
                                      </span>
                                    </button>
                                  )
                                })}
                              </div>
                            </div>
                          )}

                          {/* Product */}
                          <div className="md:col-span-5 space-y-1.5">
                            <label className="text-[10px] font-bold text-gray-500 uppercase tracking-wider">Product</label>
                            <div className="space-y-2">
                              {item.category_id && (
                                <div className="relative">
                                  <input
                                    type="text"
                                    placeholder="Filter product..."
                                    value={productSearchFilter[index] || ''}
                                    onChange={(e) => setProductSearchFilter(prev => ({ ...prev, [index]: e.target.value }))}
                                    className="w-full h-8 px-2 bg-gray-50 border-b border-gray-200 text-xs focus:ring-0 focus:border-primary-500 text-gray-700 rounded-t-lg outline-none"
                                  />
                                </div>
                              )}
                              <select
                                value={item.product_id}
                                onChange={(e) => {
                                  const updated = [...newOrderItems]
                                  const product = products.find(p => p.id === e.target.value)
                                  updated[index].product_id = e.target.value
                                  updated[index].product_sku = product?.sku
                                  updated[index].product_name = product?.product_name

                                  // Asynchronously fetch UOMs when product is selected
                                  if (product?.sku) {
                                    fetchAvailableUOMsForProduct(product.sku).then(uoms => {
                                      setProductAvailableUoms(prev => ({ ...prev, [product.sku]: uoms }));
                                      // Default the UOM to the first available or CARTON
                                      if (uoms.length > 0) {
                                        setNewOrderItems(currentItems => {
                                          const newItems = [...currentItems];
                                          // check if the selected product hasn't changed in the meantime
                                          if (newItems[index].product_id === product.id) {
                                            newItems[index].order_uom = uoms[0];
                                          }
                                          return newItems;
                                        });
                                      }
                                    });
                                  }

                                  setNewOrderItems(updated)
                                }}
                                className={`w-full h-10 px-3 bg-white border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500 text-sm outline-none cursor-pointer ${item.category_id ? 'rounded-t-none mt-0 border-t-0' : ''}`}
                                required
                                disabled={!item.category_id}
                              >
                                <option value="">Select Product</option>
                                {filteredProducts.map((p) => (
                                  <option key={p.id} value={p.id}>{p.product_name} ({p.sku})</option>
                                ))}
                              </select>
                              {selectedProduct && (
                                <div className="text-xs flex items-center gap-1.5 pt-1">
                                  <span className={`w-2 h-2 rounded-full ${stockQuantity > 0 ? 'bg-green-500' : 'bg-red-500'}`}></span>
                                  <span className="text-gray-500">Available Stock:</span>
                                  <span className="font-medium text-gray-900">{stockQuantity} units</span>
                                </div>
                              )}
                            </div>
                          </div>

                          {/* UOM */}
                          <div className="md:col-span-2 space-y-1.5">
                            <label className="text-[10px] font-bold text-gray-500 uppercase tracking-wider">UOM</label>
                            <select
                              value={item.order_uom || 'CARTON'}
                              onChange={(e) => {
                                const updated = [...newOrderItems]
                                updated[index].order_uom = e.target.value
                                setNewOrderItems(updated)
                              }}
                              className="w-full h-10 px-3 bg-white border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500 text-sm font-medium shadow-sm outline-none cursor-pointer disabled:bg-gray-100 disabled:cursor-not-allowed"
                              disabled={!item.product_id}
                            >
                              {categoryUoms.map(uom => (
                                <option key={uom} value={uom}>{uom}</option>
                              ))}
                            </select>
                          </div>

                          {/* Quantity */}
                          <div className="md:col-span-2 space-y-1.5">
                            <label className="text-[10px] font-bold text-gray-500 uppercase tracking-wider">Qty ({item.order_uom || 'Cartons'})</label>
                            <input
                              type="number"
                              min="0.01"
                              step="0.01"
                              value={item.quantity}
                              onChange={(e) => {
                                const updated = [...newOrderItems]
                                updated[index].quantity = parseFloat(e.target.value) || 0
                                setNewOrderItems(updated)
                              }}
                              className="w-full h-10 px-3 bg-white border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500 text-sm font-medium text-right shadow-sm outline-none"
                              required
                              disabled={!item.product_id}
                            />
                          </div>
                        </div>
                      </div>
                    )
                  })}
                </div>

                {/* Add Another Item Button */}
                <button
                  onClick={() => setNewOrderItems([...newOrderItems, { category_id: '', product_id: '', order_uom: 'CARTON', quantity: 1 }])}
                  className="w-full py-4 border-2 border-dashed border-gray-300 dark:border-slate-600 rounded-xl text-gray-500 dark:text-gray-400 font-medium hover:border-primary-500 hover:text-primary-600 hover:bg-primary-50/50 dark:hover:bg-primary-900/20 transition-all flex items-center justify-center gap-2 group"
                >
                  <div className="p-1.5 bg-gray-200 dark:bg-slate-600 rounded-full group-hover:bg-primary-100 dark:group-hover:bg-primary-800 transition-colors">
                    <Plus size={16} />
                  </div>
                  Add Another Item
                </button>
              </div>

              {/* Footer Actions */}
              <div className="px-8 py-6 bg-gradient-to-r from-gray-50 to-slate-50 dark:from-slate-700 dark:to-slate-700 border-t border-gray-200 dark:border-slate-600 flex flex-col md:flex-row items-center justify-between gap-6">
                <div className="text-sm text-gray-600 dark:text-gray-300 flex items-start gap-3 max-w-xl bg-blue-50 dark:bg-blue-900/20 p-4 rounded-xl border border-blue-100 dark:border-blue-800">
                  <div className="p-2 bg-blue-500 rounded-lg shrink-0">
                    <AlertCircle size={16} className="text-white" />
                  </div>
                  <p>Prices are taxable (GST excluded). Final tax calculations will be applied during invoice generation. Please ensure all details are correct.</p>
                </div>

                <div className="flex gap-3 w-full md:w-auto">
                  <button
                    onClick={() => setShowCreateForm(false)}
                    className="flex-1 md:flex-none px-6 py-3 border-2 border-gray-300 dark:border-slate-600 text-gray-700 dark:text-gray-300 bg-white dark:bg-slate-700 hover:bg-gray-50 dark:hover:bg-slate-600 font-semibold rounded-xl transition-all text-sm"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={(e) => {
                      e.preventDefault()
                      e.stopPropagation()
                      handleCreateOrder()
                    }}
                    className="flex-1 md:flex-none px-8 py-3 bg-gradient-to-r from-primary-500 to-primary-600 shadow-xl shadow-primary-500/30 text-white font-semibold rounded-xl hover:from-primary-600 hover:to-primary-700 transform hover:-translate-y-0.5 transition-all text-sm flex items-center justify-center gap-2"
                  >
                    <CheckCircle size={18} />
                    Create Order
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Add Customer Modal */}
          {showAddCustomerModal && (
            <div className="fixed inset-0 bg-gray-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4 animate-in fade-in duration-200">
              <div className="bg-white rounded-xl shadow-2xl w-full max-w-md overflow-hidden animate-in zoom-in-95 duration-200">
                <div className="px-6 py-4 border-b border-gray-100 flex justify-between items-center bg-gray-50">
                  <h3 className="text-lg font-semibold text-gray-900">Add New Customer</h3>
                  <button onClick={() => setShowAddCustomerModal(false)} className="text-gray-400 hover:text-gray-500 transition-colors bg-white rounded-lg p-1 hover:bg-gray-100"><X size={20} /></button>
                </div>

                <div className="p-6 space-y-5">
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-gray-700">Customer Name *</label>
                    <input
                      type="text"
                      value={newCustomerData.name}
                      onChange={(e) => setNewCustomerData({ ...newCustomerData, name: e.target.value })}
                      placeholder="Enter customer name"
                      className="w-full h-11 px-3 bg-white border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500 text-sm shadow-sm outline-none"
                      required
                      disabled={addingCustomer}
                    />
                  </div>

                  <div className="space-y-2">
                    <label className="text-sm font-medium text-gray-700">Phone (Optional)</label>
                    <div className="relative">
                      <input
                        type="text"
                        value={newCustomerData.phone}
                        onChange={(e) => setNewCustomerData({ ...newCustomerData, phone: e.target.value })}
                        placeholder="Enter phone number"
                        className="w-full h-11 px-3 bg-white border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500 text-sm shadow-sm outline-none"
                        disabled={addingCustomer}
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <label className="text-sm font-medium text-gray-700">Customer Level *</label>
                    <select
                      value={newCustomerData.customer_level}
                      onChange={(e) => setNewCustomerData({ ...newCustomerData, customer_level: e.target.value })}
                      className="w-full h-11 px-3 bg-white border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500 text-sm shadow-sm outline-none cursor-pointer"
                      required
                      disabled={addingCustomer}
                    >
                      <option value="">Select customer level...</option>
                      <option value="cf">CF</option>
                      <option value="ss">SS</option>
                      <option value="dbr">DBR</option>
                      <option value="retailer">Retailer</option>
                    </select>
                  </div>

                  <div className="space-y-2">
                    <label className="text-sm font-medium text-gray-700">GST Number (Optional)</label>
                    <input
                      type="text"
                      value={newCustomerData.gstin}
                      onChange={(e) => {
                        // Auto-transform to uppercase while typing
                        setNewCustomerData({ ...newCustomerData, gstin: e.target.value.toUpperCase() })
                        // Clear error when user starts typing
                        if (newCustomerGstinError) setNewCustomerGstinError(null)
                      }}
                      onBlur={(e) => {
                        // Trim spaces on blur
                        setNewCustomerData({ ...newCustomerData, gstin: e.target.value.trim() })
                      }}
                      placeholder="27ABCDE1234F2Z5"
                      className={`w-full h-11 px-3 bg-white border rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500 text-sm shadow-sm outline-none uppercase ${newCustomerGstinError ? 'border-red-400 focus:ring-red-500/20 focus:border-red-500' : 'border-gray-300'
                        }`}
                      disabled={addingCustomer}
                    />
                    {newCustomerGstinError && (
                      <p className="text-xs text-red-600 flex items-center gap-1 mt-1">
                        <AlertCircle size={12} />
                        {newCustomerGstinError}
                      </p>
                    )}
                    <p className="text-xs text-gray-400">Enter valid 15-character GSTIN.</p>
                  </div>


                </div>

                <div className="px-6 py-4 bg-gray-50 border-t border-gray-100 flex gap-3 justify-end">
                  <button
                    onClick={() => {
                      setShowAddCustomerModal(false)
                      setNewCustomerData({ name: '', phone: '', customer_level: '', gstin: '' })
                      setNewCustomerGstinError(null)
                      setError(null)
                    }}
                    className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 shadow-sm transition-colors"
                    disabled={addingCustomer}
                  >
                    Cancel
                  </button>
                  <button
                    onClick={handleAddCustomer}
                    className="px-4 py-2 text-sm font-medium text-white bg-primary-600 rounded-lg hover:bg-primary-700 shadow-md transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
                    disabled={addingCustomer || !newCustomerData.name.trim() || !newCustomerData.customer_level}
                  >
                    {addingCustomer ? (
                      <>
                        <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                        Adding...
                      </>
                    ) : (
                      'Add Customer'
                    )}
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Tab Switcher: Orders List | Received Orders | Recycle Bin */}
          {isSuperadmin && (
            <div className="flex items-center gap-1 mb-4 p-1 bg-gray-100 dark:bg-slate-700 rounded-xl w-fit">
              <button
                onClick={() => setActiveTab('orders')}
                className={`flex items-center gap-2 px-5 py-2.5 rounded-lg text-sm font-semibold transition-all duration-200 ${activeTab === 'orders'
                  ? 'bg-white dark:bg-slate-800 text-primary-700 dark:text-primary-400 shadow-md'
                  : 'text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300'
                  }`}
              >
                <ShoppingCart size={16} />
                Orders List
                <span className={`px-2 py-0.5 rounded-full text-xs font-bold ${activeTab === 'orders'
                  ? 'bg-primary-100 dark:bg-primary-900/40 text-primary-700 dark:text-primary-300'
                  : 'bg-gray-200 dark:bg-slate-600 text-gray-600 dark:text-gray-400'
                  }`}>{filteredOrders.length}</span>
              </button>



              <button
                onClick={() => setActiveTab('recyclebin')}
                className={`flex items-center gap-2 px-5 py-2.5 rounded-lg text-sm font-semibold transition-all duration-200 ${activeTab === 'recyclebin'
                  ? 'bg-white dark:bg-slate-800 text-red-600 dark:text-red-400 shadow-md'
                  : 'text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300'
                  }`}
              >
                <Trash2 size={16} />
                Recycle Bin
                {deletedOrders.length > 0 && (
                  <span className={`px-2 py-0.5 rounded-full text-xs font-bold ${activeTab === 'recyclebin'
                    ? 'bg-red-100 dark:bg-red-900/40 text-red-700 dark:text-red-300'
                    : 'bg-gray-200 dark:bg-slate-600 text-gray-600 dark:text-gray-400'
                    }`}>{deletedOrders.length}</span>
                )}
              </button>
            </div>
          )}

          {/* ═══ Tab: Received Orders ═══ */}
          {activeTab === 'received_orders' && (
            <>
              {/* Received Orders List Data Table */}
              <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-lg border border-gray-200/60 dark:border-slate-700 overflow-hidden">
                {/* Header with Gradient */}
                <div className="px-6 py-5 border-b border-gray-200 dark:border-slate-700 bg-gradient-to-r from-blue-50 via-white to-blue-50 dark:from-slate-800 dark:via-slate-800 dark:to-slate-800">
                  <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                    <div className="flex items-center gap-3">
                      <div className="p-2.5 bg-gradient-to-br from-blue-500 to-blue-600 rounded-xl shadow-lg shadow-blue-500/20">
                        <FilePlus className="text-white" size={20} />
                      </div>
                      <div>
                        <h2 className="text-lg font-bold text-gray-900 dark:text-white">Received Orders</h2>
                        <p className="text-xs text-gray-500 dark:text-gray-400">Manage orders received from customers via app</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 px-3 py-2 bg-gradient-to-r from-blue-50 to-indigo-50 dark:from-blue-900/30 dark:to-indigo-900/30 rounded-xl border border-blue-100 dark:border-blue-800">
                      <div className="w-2 h-2 rounded-full bg-blue-500 animate-pulse"></div>
                      <span className="text-sm font-semibold text-blue-700 dark:text-blue-300">{receivedOrders.length}</span>
                      <span className="text-xs text-blue-600 dark:text-blue-400">New Orders</span>
                    </div>
                  </div>
                </div>

                {receivedOrders.length === 0 ? (
                  <div className="p-16 text-center">
                    <div className="w-20 h-20 mx-auto mb-4 bg-gradient-to-br from-gray-100 to-gray-200 dark:from-slate-700 dark:to-slate-800 rounded-2xl flex items-center justify-center">
                      <ShoppingBag className="text-gray-400 dark:text-gray-500" size={36} />
                    </div>
                    <h3 className="text-lg font-semibold text-gray-700 dark:text-gray-300 mb-1">No pending orders</h3>
                    <p className="text-sm text-gray-500 dark:text-gray-400">All customer orders have been processed</p>
                  </div>
                ) : (
                  <div className="overflow-x-auto">
                    {/* Render existing table logic but for receivedOrders */}
                    {/* Simplified table structure for Received Orders */}
                    <table className="w-full text-left text-sm">
                      <thead className="bg-gray-50 dark:bg-slate-700/50 text-xs text-gray-500 dark:text-gray-400 uppercase tracking-wider font-semibold">
                        <tr>
                          <th className="px-6 py-4 w-10"></th>
                          <th className="px-6 py-4">Order Details</th>
                          <th className="px-6 py-4">Customer</th>
                          <th className="px-6 py-4 text-center">Status</th>
                          <th className="px-6 py-4 text-center">Payment</th>
                          <th className="px-6 py-4 text-right">Total</th>
                          <th className="px-6 py-4 text-right">Actions</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-gray-100 dark:divide-slate-700 bg-white dark:bg-slate-800">
                        {receivedOrders.map((order) => {
                          const isExpanded = expandedOrders[order.id]
                          const paidAmount = ((payments[order.id] || [])
                            .filter(p => {
                              const status = (p as any).status?.toUpperCase?.() || (p as any).status
                              return status === 'POSTED' || status === 'completed' || !status
                            })
                            .reduce((sum, p) => sum + ((p as any).amount_received ?? p.amount ?? 0), 0))

                          // Payment status logic
                          let paymentStatus = 'UNPAID'
                          let paymentColor = 'bg-red-100 text-red-700 border-red-200 dark:bg-red-900/30 dark:text-red-400 dark:border-red-800'
                          if (paidAmount > 0) {
                            if (paidAmount >= order.total_amount - 1) {
                              paymentStatus = 'PAID'
                              paymentColor = 'bg-green-100 text-green-700 border-green-200 dark:bg-green-900/30 dark:text-green-400 dark:border-green-800'
                            } else {
                              paymentStatus = 'PARTIAL'
                              paymentColor = 'bg-yellow-100 text-yellow-700 border-yellow-200 dark:bg-yellow-900/30 dark:text-yellow-400 dark:border-yellow-800'
                            }
                          }

                          return (
                            <React.Fragment key={order.id}>
                              <tr className={`group transition-all hover:bg-gray-50 dark:hover:bg-slate-700/50 ${isExpanded ? 'bg-gray-50/50 dark:bg-slate-700/30' : ''}`}>
                                <td className="px-6 py-4">
                                  <button
                                    onClick={() => toggleOrderExpanded(order.id)}
                                    className={`p-1.5 rounded-lg transition-colors ${isExpanded
                                      ? 'bg-primary-100 text-primary-600 dark:bg-primary-900/30 dark:text-primary-400'
                                      : 'text-gray-400 hover:text-gray-600 hover:bg-gray-100 dark:hover:bg-slate-600 dark:hover:text-gray-300'
                                      }`}
                                  >
                                    {isExpanded ? <ChevronDown size={18} /> : <ChevronRight size={18} />}
                                  </button>
                                </td>
                                <td className="px-6 py-4">
                                  <div className="flex flex-col">
                                    <span className="font-bold text-gray-900 dark:text-white flex items-center gap-2">
                                      {(order as any).order_number || 'ORD-???'}
                                      {(order as any).is_new && <span className="w-2 h-2 rounded-full bg-blue-500 animate-pulse"></span>}
                                    </span>
                                    <span className="text-xs text-gray-500 dark:text-gray-400 mt-1 flex items-center gap-1.5">
                                      <Clock size={12} />
                                      {new Date(order.created_at).toLocaleDateString()}
                                    </span>
                                  </div>
                                </td>
                                <td className="px-6 py-4">
                                  <div className="flex items-center gap-3">
                                    <div className="w-9 h-9 rounded-full bg-gradient-to-br from-blue-100 to-blue-200 dark:from-blue-900 dark:to-blue-800 flex items-center justify-center text-blue-700 dark:text-blue-300 font-bold text-sm shadow-sm ring-2 ring-white dark:ring-slate-700">
                                      {(order as any).customer_name?.charAt(0).toUpperCase() || '?'}
                                    </div>
                                    <div className="flex flex-col">
                                      <span className="font-semibold text-gray-900 dark:text-white text-sm">{(order as any).customer_name || 'Unknown'}</span>
                                      {(order as any).customer_level && (
                                        <span className="inline-flex mt-0.5 text-[10px] font-bold uppercase tracking-wider text-gray-500 dark:text-gray-400 bg-gray-100 dark:bg-slate-700 px-1.5 py-0.5 rounded border border-gray-200 dark:border-slate-600 w-fit">
                                          {(order as any).customer_level}
                                        </span>
                                      )}
                                    </div>
                                  </div>
                                </td>
                                <td className="px-6 py-4 text-center">
                                  <span className={`inline-flex px-3 py-1 rounded-full text-xs font-bold border capitalize bg-blue-50 text-blue-700 border-blue-200`}>
                                    {order.status}
                                  </span>
                                </td>
                                <td className="px-6 py-4 text-center">
                                  <div className="flex flex-col items-center gap-1">
                                    <span className={`inline-flex px-3 py-1 rounded-md text-[10px] font-bold border uppercase tracking-wider shadow-sm ${paymentColor}`}>
                                      {paymentStatus}
                                    </span>
                                    {paidAmount > 0 && (
                                      <span className="text-[10px] text-gray-500 dark:text-gray-400 font-medium">
                                        {'\u20B9'}{paidAmount.toLocaleString()} paid
                                      </span>
                                    )}
                                  </div>
                                </td>
                                <td className="px-6 py-4 text-right">
                                  <span className="text-sm font-bold text-gray-900 dark:text-white">
                                    {'\u20B9'}{order.total_amount?.toLocaleString()}
                                  </span>
                                </td>
                                <td className="px-6 py-4 text-right">
                                  <button
                                    onClick={() => toggleOrderExpanded(order.id)}
                                    className="p-2 text-gray-400 hover:text-primary-600 hover:bg-primary-50 dark:hover:bg-primary-900/20 rounded-lg transition-all"
                                    title="View & Process"
                                  >
                                    <FileText size={18} />
                                  </button>
                                </td>
                              </tr>

                              {/* Order Details Expansion (Reuse existing detail view component logic if possible componentized, but here we inline relevant parts) */}
                              {/* For simplicity allowing standard expansion logic to render by conditionally rendering logic below or duplicating the row expansion content */}
                              {isExpanded && (
                                <tr>
                                  <td colSpan={7} className="p-0 border-b border-gray-100 dark:border-slate-700 bg-gray-50/30 dark:bg-slate-800/50">
                                    <div className="p-4 sm:p-6 animate-in slide-in-from-top-2 duration-200">
                                      <div className="bg-white dark:bg-slate-800 rounded-xl border border-gray-200 dark:border-slate-600 shadow-sm overflow-hidden">
                                        {/* Simple Items Table for Received View */}
                                        <div className="px-6 py-4 border-b border-gray-200 dark:border-slate-700 flex justify-between items-center bg-gray-50 dark:bg-slate-700/50">
                                          <h4 className="font-semibold text-gray-800 dark:text-gray-200">Items Ordered</h4>
                                          {/* Could add 'Accept as Draft' button here if needed */}
                                        </div>
                                        <table className="w-full text-sm text-left">
                                          <thead className="text-xs text-gray-500 uppercase bg-gray-50 dark:bg-slate-700">
                                            <tr>
                                              <th className="px-6 py-3">Item</th>
                                              <th className="px-6 py-3 text-center">Qty</th>
                                              <th className="px-6 py-3 text-center">UOM</th>
                                              <th className="px-6 py-3 text-right">Price</th>
                                              <th className="px-6 py-3 text-right">Total</th>
                                            </tr>
                                          </thead>
                                          <tbody className="divide-y divide-gray-100 dark:divide-slate-700">
                                            {order.order_items.map((item: any) => (
                                              <tr key={item.id}>
                                                <td className="px-6 py-3 font-medium">{item.product_name}</td>
                                                <td className="px-6 py-3 text-center">{item.quantity}</td>
                                                <td className="px-6 py-3 text-center text-xs uppercase bg-gray-100 rounded px-2 py-0.5">{item.order_uom?.code || 'CARTON'}</td>
                                                <td className="px-6 py-3 text-right">{'\u20B9'}{item.unit_price}</td>
                                                <td className="px-6 py-3 text-right font-bold">{'\u20B9'}{item.total_price}</td>
                                              </tr>
                                            ))}
                                          </tbody>
                                        </table>
                                        <div className="px-6 py-4 bg-gray-50 dark:bg-slate-700 flex justify-end gap-3">
                                          {/* Actions for Received Orders */}
                                          {/* Since we can't fully differentiate, we assume they are just visible orders. 
                                                If differentiate logic was better, we'd add 'Approve' buttons here.
                                                For now, we just let them view details. */}
                                        </div>
                                      </div>
                                    </div>
                                  </td>
                                </tr>
                              )}
                            </React.Fragment>
                          )
                        })}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </>
          )}

          {/* ═══ Tab: Orders List ═══ */}
          {activeTab === 'orders' && (
            <>
              {/* Orders List Data Table */}
              <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-lg border border-gray-200/60 dark:border-slate-700 overflow-hidden">
                {/* Premium Header with Gradient */}
                <div className="px-6 py-5 border-b border-gray-200 dark:border-slate-700 bg-gradient-to-r from-slate-50 via-white to-slate-50 dark:from-slate-800 dark:via-slate-800 dark:to-slate-800">
                  <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                    <div className="flex items-center gap-3">
                      <div className="p-2.5 bg-gradient-to-br from-primary-500 to-primary-600 rounded-xl shadow-lg shadow-primary-500/20">
                        <ShoppingCart className="text-white" size={20} />
                      </div>
                      <div>
                        <h2 className="text-lg font-bold text-gray-900 dark:text-white">Orders List</h2>
                        <p className="text-xs text-gray-500 dark:text-gray-400">Manage and track all customer orders</p>
                      </div>
                    </div>
                    <div className="flex flex-wrap items-center gap-3 w-full sm:w-auto">
                      <div className="relative w-full sm:w-auto">
                        <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
                        <input
                          type="text"
                          placeholder="Search by customer name..."
                          value={orderCustomerSearchFilter}
                          onChange={(e) => setOrderCustomerSearchFilter(e.target.value)}
                          className="w-full sm:w-72 h-10 pl-10 pr-4 bg-white dark:bg-slate-700 border border-gray-200 dark:border-slate-600 rounded-xl text-sm text-gray-700 dark:text-gray-200 placeholder:text-gray-400 focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500 transition-all outline-none shadow-sm"
                        />
                      </div>
                      <div className="flex items-center gap-2 px-3 py-2 bg-gradient-to-r from-primary-50 to-blue-50 dark:from-primary-900/30 dark:to-blue-900/30 rounded-xl border border-primary-100 dark:border-primary-800">
                        <div className="w-2 h-2 rounded-full bg-primary-500 animate-pulse"></div>
                        <span className="text-sm font-semibold text-primary-700 dark:text-primary-300">{filteredOrders.length}</span>
                        <span className="text-xs text-primary-600 dark:text-primary-400">Records</span>
                      </div>
                    </div>
                  </div>
                </div>

                {filteredOrders.length === 0 ? (
                  <div className="p-16 text-center">
                    <div className="w-20 h-20 mx-auto mb-4 bg-gradient-to-br from-gray-100 to-gray-200 dark:from-slate-700 dark:to-slate-800 rounded-2xl flex items-center justify-center">
                      <ShoppingCart className="text-gray-400 dark:text-gray-500" size={36} />
                    </div>
                    <h3 className="text-lg font-semibold text-gray-700 dark:text-gray-300 mb-1">No orders found</h3>
                    <p className="text-sm text-gray-500 dark:text-gray-400">Create a new order or adjust your search filters</p>
                  </div>
                ) : (
                  <div className="overflow-x-auto">
                    {/* Mobile Card View */}
                    <div className="lg:hidden space-y-4 p-4">
                      {filteredOrders.map((order) => {
                        const isExpanded = expandedOrders[order.id]
                        const paidAmount = ((payments[order.id] || [])
                          .filter(p => {
                            const status = (p as any).status?.toUpperCase?.() || (p as any).status
                            return status === 'POSTED' || status === 'completed' || !status
                          })
                          .reduce((sum, p) => sum + ((p as any).amount_received ?? p.amount ?? 0), 0))

                        const invoiceInfo = invoices[order.id]
                        const allOrderInvoices = invoices[`${order.id}_all`] as any[] || []
                        // Always use DB total_amount; never compute totals in JS
                        const orderSubtotal = order.total_amount ?? 0
                        const orderTotal = allOrderInvoices.length > 0
                          ? allOrderInvoices.reduce((sum: number, inv: any) => sum + (inv.total_amount || 0), 0)
                          : (invoiceInfo?.total_amount !== undefined && invoiceInfo?.total_amount !== null)
                            ? invoiceInfo.total_amount
                            : orderSubtotal

                        const getStatusColor = (status: string) => {
                          const isDark = resolvedTheme === 'dark';
                          switch (status) {
                            case 'completed': case 'paid': case 'invoiced':
                              return isDark ? 'bg-green-600 text-white border-green-600' : 'bg-green-100 text-green-700 border-green-200';
                            case 'processing': case 'partial':
                              return isDark ? 'bg-blue-600 text-white border-blue-600' : 'bg-blue-100 text-blue-700 border-blue-200';
                            case 'cancelled': case 'unpaid':
                              return isDark ? 'bg-red-600 text-white border-red-600' : 'bg-red-100 text-red-700 border-red-200';
                            case 'dispatched':
                              return isDark ? 'bg-purple-600 text-white border-purple-600' : 'bg-purple-100 text-purple-700 border-purple-200';
                            default:
                              return isDark ? 'bg-gray-600 text-white border-gray-600' : 'bg-gray-100 text-gray-700 border-gray-200';
                          }
                        }

                        return (
                          <div key={order.id} className="bg-white dark:bg-slate-800 rounded-xl p-4 border border-gray-200 dark:border-slate-700 shadow-sm relative animate-in fade-in slide-in-from-bottom-2 duration-300">
                            {/* Header: ID, Date, Status */}
                            <div className="flex justify-between items-start mb-3">
                              <div>
                                <div className="flex items-center gap-2">
                                  <h3 className="font-bold text-gray-900 dark:text-white">{(order as any).order_number || order.id.slice(0, 8)}</h3>
                                  {(order as any).dispatch_status === 'dispatched' && (
                                    <span className="w-2 h-2 rounded-full bg-purple-500 animate-pulse"></span>
                                  )}
                                </div>
                                <span className="text-xs text-gray-500 dark:text-gray-400">{new Date(order.created_at).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}</span>
                              </div>
                              <span className={`px-2.5 py-0.5 rounded-full text-[10px] uppercase font-bold border ${getStatusColor(order.status)}`}>
                                {order.status}
                              </span>
                            </div>

                            {/* Customer & Total */}
                            <div className="flex justify-between items-center mb-4 p-3 bg-gray-50 dark:bg-slate-700/50 rounded-lg">
                              <div className="flex items-center gap-3">
                                <div className="w-8 h-8 rounded-full bg-gradient-to-br from-primary-400 to-primary-600 flex items-center justify-center text-white font-bold text-xs shadow-sm">
                                  {((order as any).customer_name || 'G').charAt(0).toUpperCase()}
                                </div>
                                <div>
                                  <p className="font-semibold text-gray-900 dark:text-white text-sm line-clamp-1">{(order as any).customer_name || 'Guest'}</p>
                                  <span className={`px-1.5 py-0.5 rounded text-[9px] uppercase font-bold border ${getStatusColor((order as any).payment_status || 'unpaid')}`}>
                                    {(order as any).payment_status || 'UNPAID'}
                                  </span>
                                </div>
                              </div>
                              <div className="text-right">
                                <p className="font-bold text-gray-900 dark:text-white text-lg">{'\u20B9'}{orderTotal.toFixed(2)}</p>
                              </div>
                            </div>

                            {/* Actions Footer */}
                            <div className="flex items-center justify-between pt-2">
                              <button
                                onClick={() => setExpandedOrders(prev => ({ ...prev, [order.id]: !prev[order.id] }))}
                                className="flex items-center gap-1 text-sm text-primary-600 dark:text-primary-400 font-medium hover:text-primary-700 transition-colors"
                              >
                                {isExpanded ? 'Hide Details' : 'View Details'}
                                <ChevronRight size={16} className={`transition-transform duration-200 ${isExpanded ? 'rotate-90' : ''}`} />
                              </button>

                              <div className="flex gap-2">
                                {/* Expand to show Quick Actions (same as desktop expanded row) */}
                                <button
                                  onClick={() => setExpandedOrders(prev => ({ ...prev, [order.id]: true }))}
                                  className="p-2 text-blue-600 bg-blue-50 hover:bg-blue-100 rounded-lg dark:text-blue-400 dark:bg-blue-900/30 dark:hover:bg-blue-900/50 transition-colors"
                                  title="Edit / Manage Order"
                                >
                                  <Pencil size={16} />
                                </button>
                                {isSuperadmin && (
                                  <button
                                    onClick={() => {
                                      setShowDeleteOrderModal(prev => ({ ...prev, [order.id]: true }))
                                      setDeleteOrderData(prev => ({ ...prev, [order.id]: { reason: '' } }))
                                    }}
                                    className="p-2 text-red-600 bg-red-50 hover:bg-red-100 rounded-lg dark:text-red-400 dark:bg-red-900/30 dark:hover:bg-red-900/50 transition-colors"
                                    title="Delete Order"
                                  >
                                    <Trash2 size={16} />
                                  </button>
                                )}
                              </div>
                            </div>

                            {/* Expanded Content */}
                            {isExpanded && (
                              <div className="mt-4 pt-4 border-t border-dashed border-gray-200 dark:border-slate-700 animate-in slide-in-from-top-2 fade-in duration-200">

                                {/* 1. Quick Management Actions */}
                                <div className="flex flex-wrap gap-2 mb-4">
                                  {/* View Invoices */}
                                  {(order as any).invoice_status === 'invoiced' && invoices[order.id] && (
                                    <button
                                      onClick={(e) => {
                                        e.stopPropagation()
                                        router.push(`/orders/${order.id}/invoice`)
                                      }}
                                      className="flex items-center gap-1.5 px-3 py-1.5 bg-green-50 text-green-700 border border-green-200 rounded-lg text-xs font-medium"
                                    >
                                      <FileText size={14} /> View Invoice
                                    </button>
                                  )}

                                  {canModifyOrders && order.status !== 'cancelled' && order.status !== 'completed' && (
                                    <>
                                      {/* Generate/Regenerate Invoice */}
                                      <button
                                        onClick={() => handleGenerateInvoice(order.id)}
                                        disabled={generatingInvoice[order.id]}
                                        className="flex items-center gap-1.5 px-3 py-1.5 bg-blue-50 text-blue-700 border border-blue-200 rounded-lg text-xs font-medium"
                                      >
                                        {generatingInvoice[order.id] ? <div className="w-3 h-3 border-2 border-blue-200 border-t-blue-600 rounded-full animate-spin" /> : <FilePlus size={14} />}
                                        {(order as any).invoice_status === 'invoiced' ? 'Regenerate Invoice' : 'Generate Invoice'}
                                      </button>

                                      {/* Dispatch */}
                                      {(order as any).invoice_status === 'invoiced' && ((order as any).payment_status === 'partial' || (order as any).payment_status === 'paid') && (order as any).dispatch_status !== 'dispatched' && (
                                        <button
                                          onClick={() => handleDispatchOrder(order.id)}
                                          className="flex items-center gap-1.5 px-3 py-1.5 bg-purple-50 text-purple-700 border border-purple-200 rounded-lg text-xs font-medium"
                                        >
                                          <Truck size={14} /> Dispatch
                                        </button>
                                      )}

                                      {/* Cancel Order */}
                                      {(order as any).dispatch_status === 'not_dispatched' && (
                                        <button
                                          onClick={() => {
                                            setShowCancelOrderModal(prev => ({ ...prev, [order.id]: true }))
                                            setCancelOrderData(prev => ({ ...prev, [order.id]: { reason: '' } }))
                                          }}
                                          className="flex items-center gap-1.5 px-3 py-1.5 bg-red-50 text-red-700 border border-red-200 rounded-lg text-xs font-medium"
                                        >
                                          <Ban size={14} /> Cancel
                                        </button>
                                      )}
                                    </>
                                  )}
                                </div>

                                {/* 2. Add Item Toggle & Form */}
                                {canModifyOrders && order.status !== 'cancelled' && (
                                  <div className="mb-4">
                                    <button
                                      onClick={() => {
                                        setShowAddItemForm(prev => ({ ...prev, [order.id]: !prev[order.id] }))
                                        setAddItemData(prev => ({
                                          ...prev,
                                          [order.id]: { category_id: '', product_id: '', order_uom: 'CARTON', quantity: 1 }
                                        }))
                                      }}
                                      className={`w-full flex items-center justify-center gap-2 py-2 rounded-lg text-sm font-medium border border-dashed transition-colors ${showAddItemForm[order.id]
                                        ? 'bg-gray-50 border-gray-300 text-gray-600'
                                        : 'bg-primary-50 border-primary-200 text-primary-700'
                                        }`}
                                    >
                                      <Plus size={16} />
                                      {showAddItemForm[order.id] ? 'Close Add Item Form' : 'Add Item'}
                                    </button>

                                    {/* Form */}
                                    {showAddItemForm[order.id] && (
                                      <div className="mt-3 p-4 bg-gray-50 dark:bg-slate-800/50 rounded-xl border border-gray-100 dark:border-slate-700 animate-in fade-in slide-in-from-top-2">
                                        {(() => {
                                          const orderProducts = priceableProducts[order.id] || []
                                          const isLoadingProducts = loadingPriceableProducts[order.id]

                                          // Fetch trigger (only when form is visible)
                                          if (showAddItemForm[order.id] && !orderProducts.length && !isLoadingProducts && !priceableProducts[order.id]) {
                                            fetchPriceableProducts(order.id)
                                          }

                                          const itemData = addItemData[order.id] || { category_id: '', product_id: '', order_uom: 'CARTON', quantity: 1 }
                                          const categoryGroups = orderProducts.reduce((acc, p) => {
                                            if (!acc[p.category_name]) acc[p.category_name] = []
                                            acc[p.category_name].push(p)
                                            return acc
                                          }, {} as Record<string, typeof orderProducts>)
                                          const categoryNames = Object.keys(categoryGroups).sort()
                                          const categoryProducts = itemData.category_id ? (categoryGroups[itemData.category_id] || []) : []
                                          const selectedProduct = itemData.product_id ? orderProducts.find(p => p.sku === itemData.product_id) : null
                                          const productUoms = selectedProduct ? (selectedCategoryName => {
                                            const name = selectedCategoryName.toLowerCase()
                                            if (name.includes('confectionery')) return ['CARTON', 'JAR']
                                            if (name.includes('batter')) return ['CARTON', 'BOX', 'SHEET']
                                            if (name.includes('hair') || name.includes('dye')) return ['CARTON', 'BOX']
                                            if (name.includes('banat') || name.includes('toothbrush')) return ['CARTON', 'BOX']
                                            return ['CARTON']
                                          })(itemData.category_id || '') : ['CARTON']

                                          return (
                                            <div className="space-y-3">
                                              {isLoadingProducts ? (
                                                <div className="text-center py-4 text-sm text-gray-500">Loading products...</div>
                                              ) : (
                                                <>
                                                  <div>
                                                    <label className="text-xs font-medium text-gray-600 block mb-1">Category</label>
                                                    <select
                                                      className="w-full p-2 text-sm rounded-lg border border-gray-200 dark:border-slate-600 dark:bg-slate-700"
                                                      value={itemData.category_id}
                                                      onChange={e => setAddItemData(p => ({ ...p, [order.id]: { category_id: e.target.value, product_id: '', order_uom: 'CARTON', quantity: 1 } }))}
                                                    >
                                                      <option value="">Select Category</option>
                                                      {categoryNames.map(c => <option key={c} value={c}>{c}</option>)}
                                                    </select>
                                                  </div>
                                                  <div>
                                                    <label className="text-xs font-medium text-gray-600 block mb-1">Product</label>
                                                    <select
                                                      className="w-full p-2 text-sm rounded-lg border border-gray-200 dark:border-slate-600 dark:bg-slate-700"
                                                      value={itemData.product_id}
                                                      onChange={e => setAddItemData(p => ({ ...p, [order.id]: { ...p[order.id], product_id: e.target.value } }))}
                                                      disabled={!itemData.category_id}
                                                    >
                                                      <option value="">Select Product</option>
                                                      {categoryProducts.map(prod => <option key={prod.sku} value={prod.sku}>{prod.product_name}</option>)}
                                                    </select>
                                                  </div>
                                                  <div className="flex gap-3">
                                                    <div className="flex-1">
                                                      <label className="text-xs font-medium text-gray-600 block mb-1">UOM</label>
                                                      <select
                                                        className="w-full p-2 text-sm rounded-lg border border-gray-200 dark:border-slate-600 dark:bg-slate-700"
                                                        value={itemData.order_uom}
                                                        onChange={e => setAddItemData(p => ({ ...p, [order.id]: { ...p[order.id], order_uom: e.target.value } }))}
                                                      >
                                                        {productUoms.map(u => <option key={u} value={u}>{u}</option>)}
                                                      </select>
                                                    </div>
                                                    <div className="w-24">
                                                      <label className="text-xs font-medium text-gray-600 block mb-1">Qty</label>
                                                      <input
                                                        type="number"
                                                        min="1"
                                                        className="w-full p-2 text-sm rounded-lg border border-gray-200 dark:border-slate-600 dark:bg-slate-700"
                                                        value={itemData.quantity}
                                                        onChange={e => setAddItemData(p => ({ ...p, [order.id]: { ...p[order.id], quantity: Math.max(1, parseInt(e.target.value) || 1) } }))}
                                                      />
                                                    </div>
                                                  </div>
                                                  <button
                                                    onClick={() => handleAddOrderItem(order.id)}
                                                    disabled={!itemData.product_id || addingItem[order.id]}
                                                    className="w-full py-2.5 bg-primary-600 text-white rounded-lg text-sm font-medium hover:bg-primary-700 disabled:opacity-50 disabled:cursor-not-allowed mt-2"
                                                  >
                                                    {addingItem[order.id] ? 'Adding...' : 'Add Item'}
                                                  </button>
                                                </>
                                              )}
                                            </div>
                                          )
                                        })()}
                                      </div>
                                    )}
                                  </div>
                                )}

                                {/* 3. Editable Order Items List */}
                                <div className="flex items-center justify-between mb-3">
                                  <div className="flex items-center gap-2">
                                    <div className="p-1.5 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-lg shadow-sm">
                                      <Package size={14} className="text-white" />
                                    </div>
                                    <h4 className="text-xs font-bold text-gray-700 dark:text-gray-300 uppercase tracking-wider">Order Items</h4>
                                  </div>
                                  <span className="px-2 py-0.5 bg-primary-100 dark:bg-primary-900/30 text-primary-700 dark:text-primary-300 rounded-full text-[10px] font-bold">
                                    {order.order_items.length} item{order.order_items.length !== 1 ? 's' : ''}
                                  </span>
                                </div>
                                <div className="space-y-3">
                                  {order.order_items.map((item: any, idx) => {
                                    const isEditing = editingOrderItem === item.id
                                    const itemUom = typeof item.order_uom === 'object' ? item.order_uom?.code : item.order_uom

                                    // Resolve SKU from inventory items
                                    const inventoryItem = inventoryItems.find(inv => inv.id === item.inventory_item_id)
                                    const productSku = inventoryItem?.sku || item.product_sku || '-'

                                    // Logic to fetch available UOMs for editing
                                    const availableEditUoms = ['CARTON', 'BOX', 'JAR', 'SHEET']

                                    return (
                                      <div key={idx} className="bg-white dark:bg-slate-800 rounded-xl border border-gray-200 dark:border-slate-700 shadow-sm overflow-hidden">
                                        {/* Item Header — Product Name, SKU & Actions */}
                                        <div className="px-4 py-3 bg-gradient-to-r from-gray-50 to-white dark:from-slate-800 dark:to-slate-750 border-b border-gray-100 dark:border-slate-700">
                                          <div className="flex items-start justify-between gap-2">
                                            <div className="flex-1 min-w-0">
                                              <p className="font-semibold text-gray-900 dark:text-white text-sm leading-tight truncate">{item.product_name}</p>
                                              <p className="text-[11px] text-gray-500 dark:text-gray-400 font-mono mt-0.5">{productSku}</p>
                                            </div>
                                            {/* Actions */}
                                            {!isEditing && canModifyOrders && (order as any).invoice_status !== 'invoiced' && order.status !== 'cancelled' && (
                                              <div className="flex items-center gap-1 flex-shrink-0">
                                                <button
                                                  onClick={() => {
                                                    setEditingOrderItem(item.id)
                                                    setEditItemQuantity(item.quantity)
                                                    setEditItemUom(itemUom)
                                                  }}
                                                  className="p-1.5 text-blue-600 bg-blue-50 dark:bg-blue-900/30 dark:text-blue-400 rounded-lg hover:bg-blue-100 dark:hover:bg-blue-900/50 transition-colors"
                                                  title="Edit"
                                                >
                                                  <Pencil size={13} />
                                                </button>
                                                <button
                                                  onClick={() => handleDeleteOrderItem(order.id, item.id)}
                                                  className="p-1.5 text-red-600 bg-red-50 dark:bg-red-900/30 dark:text-red-400 rounded-lg hover:bg-red-100 dark:hover:bg-red-900/50 transition-colors"
                                                  title="Delete"
                                                >
                                                  <Trash2 size={13} />
                                                </button>
                                              </div>
                                            )}
                                          </div>
                                        </div>

                                        {isEditing ? (
                                          /* Edit Mode */
                                          <div className="p-4 bg-blue-50/50 dark:bg-slate-700/30 space-y-3">
                                            <div className="grid grid-cols-2 gap-3">
                                              <div>
                                                <label className="block text-[10px] font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-1">UOM</label>
                                                <select
                                                  className="w-full text-sm px-3 py-2 rounded-lg border border-gray-200 dark:border-slate-600 bg-white dark:bg-slate-700 text-gray-800 dark:text-white focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500 outline-none"
                                                  value={editItemUom}
                                                  onChange={e => setEditItemUom(e.target.value)}
                                                >
                                                  {availableEditUoms.map(u => <option key={u} value={u}>{u}</option>)}
                                                </select>
                                              </div>
                                              <div>
                                                <label className="block text-[10px] font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-1">Quantity</label>
                                                <input
                                                  type="number"
                                                  className="w-full text-sm px-3 py-2 rounded-lg border border-gray-200 dark:border-slate-600 bg-white dark:bg-slate-700 text-gray-800 dark:text-white focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500 outline-none"
                                                  value={editItemQuantity}
                                                  onChange={e => setEditItemQuantity(Number(e.target.value))}
                                                  min={1}
                                                />
                                              </div>
                                            </div>
                                            <div className="flex justify-end gap-2 pt-1">
                                              <button
                                                onClick={() => setEditingOrderItem(null)}
                                                className="px-3 py-1.5 text-xs font-medium text-gray-600 dark:text-gray-300 bg-white dark:bg-slate-700 border border-gray-200 dark:border-slate-600 rounded-lg hover:bg-gray-50 dark:hover:bg-slate-600 transition-colors"
                                              >
                                                Cancel
                                              </button>
                                              <button
                                                onClick={() => handleUpdateOrderItem(order.id, item.id, editItemQuantity, editItemUom)}
                                                className="px-3 py-1.5 text-xs font-medium text-white bg-green-600 rounded-lg shadow-sm hover:bg-green-700 transition-colors"
                                              >
                                                Save Changes
                                              </button>
                                            </div>
                                          </div>
                                        ) : (
                                          /* Detail View — All product fields in a grid */
                                          <div className="px-4 py-3">
                                            <div className="grid grid-cols-2 gap-x-4 gap-y-2.5">
                                              {/* Quantity */}
                                              <div>
                                                <p className="text-[10px] font-bold text-gray-400 dark:text-gray-500 uppercase tracking-wider">Quantity</p>
                                                <p className="text-sm font-semibold text-gray-800 dark:text-gray-200 mt-0.5">
                                                  <span className="inline-flex items-center justify-center px-2 py-0.5 bg-gray-100 dark:bg-slate-700 rounded-md text-gray-700 dark:text-gray-200">{item.quantity}</span>
                                                </p>
                                              </div>
                                              {/* UOM */}
                                              <div>
                                                <p className="text-[10px] font-bold text-gray-400 dark:text-gray-500 uppercase tracking-wider">UOM</p>
                                                <p className="text-sm mt-0.5">
                                                  <span className="inline-flex items-center px-2 py-0.5 bg-blue-50 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300 rounded-md text-xs font-semibold uppercase">{itemUom}</span>
                                                </p>
                                              </div>
                                              {/* Unit Price */}
                                              <div>
                                                <p className="text-[10px] font-bold text-gray-400 dark:text-gray-500 uppercase tracking-wider">Unit Price</p>
                                                <p className="text-sm font-medium text-gray-700 dark:text-gray-300 mt-0.5">{'\u20B9'}{(item.unit_price || 0).toFixed(2)}</p>
                                              </div>
                                              {/* Total */}
                                              <div>
                                                <p className="text-[10px] font-bold text-gray-400 dark:text-gray-500 uppercase tracking-wider">Total</p>
                                                <p className="text-sm font-bold text-gray-900 dark:text-white mt-0.5">{'\u20B9'}{(item.total_price || 0).toFixed(2)}</p>
                                              </div>
                                            </div>
                                          </div>
                                        )}
                                      </div>
                                    )
                                  })}
                                </div>
                                {(order as any).dispatch_status === 'dispatched' && (
                                  <div className="mt-3 p-2 bg-purple-50 dark:bg-purple-900/20 rounded-lg border border-purple-100 dark:border-purple-800 flex items-center gap-2">
                                    <span className="text-xs font-semibold text-purple-700 dark:text-purple-300">Order Dispatched</span>
                                  </div>
                                )}
                              </div>
                            )}
                          </div>
                        )
                      })}
                      {/* Bottom spacer for FAB if needed */}
                      <div className="h-12"></div>
                    </div>

                    <table className="hidden lg:table w-full text-left border-collapse table-fixed">
                      <thead>
                        <tr className="bg-gradient-to-r from-slate-50 via-gray-50 to-slate-50 dark:from-slate-700 dark:via-slate-700 dark:to-slate-700 border-y border-gray-200 dark:border-slate-600">
                          <th className="px-3 py-3 w-8"></th>
                          <th className="px-3 py-3 text-xs font-bold uppercase tracking-wider text-gray-600 dark:text-gray-300 w-[18%]">Order Details</th>
                          <th className="px-3 py-3 text-xs font-bold uppercase tracking-wider text-gray-600 dark:text-gray-300 w-[22%]">Customer</th>
                          <th className="px-3 py-3 text-xs font-bold uppercase tracking-wider text-gray-600 dark:text-gray-300 text-center w-[15%]">Status</th>
                          <th className="px-3 py-3 text-xs font-bold uppercase tracking-wider text-gray-600 dark:text-gray-300 text-center w-[13%]">Payment</th>
                          <th className="px-3 py-3 text-xs font-bold uppercase tracking-wider text-gray-600 dark:text-gray-300 text-right w-[17%]">Total</th>
                          <th className="px-3 py-3 text-xs font-bold uppercase tracking-wider text-gray-600 dark:text-gray-300 text-right w-[15%]">Actions</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-gray-100 dark:divide-slate-700 bg-white dark:bg-slate-800">
                        {filteredOrders.map((order) => {
                          const isExpanded = expandedOrders[order.id]
                          // Calculate paid amount - include POSTED status (ERP), completed, or null status (legacy)
                          // Support both 'amount' (old) and 'amount_received' (new ERP) fields
                          const paidAmount = ((payments[order.id] || [])
                            .filter(p => {
                              const status = (p as any).status?.toUpperCase?.() || (p as any).status
                              return status === 'POSTED' || status === 'completed' || !status
                            })
                            .reduce((sum, p) => sum + ((p as any).amount_received ?? p.amount ?? 0), 0))

                          // Use invoice total_amount if available (includes discounts), otherwise use order total
                          const invoiceInfo = invoices[order.id]
                          const allOrderInvoices = invoices[`${order.id}_all`] as any[] || []
                          // Always use DB total_amount; never compute totals in JS
                          const orderSubtotal = order.total_amount ?? 0
                          // If multiple invoices exist, sum all their total_amounts; otherwise use single invoice or order subtotal
                          const orderTotal = allOrderInvoices.length > 0
                            ? allOrderInvoices.reduce((sum: number, inv: any) => sum + (inv.total_amount || 0), 0)
                            : (invoiceInfo?.total_amount !== undefined && invoiceInfo?.total_amount !== null)
                              ? invoiceInfo.total_amount
                              : orderSubtotal

                          // Helper for status colors
                          const getStatusColor = (status: string) => {
                            const isDark = resolvedTheme === 'dark';

                            switch (status) {
                              case 'completed': case 'paid': case 'invoiced':
                                return isDark ? 'bg-green-600 text-white border-green-600' : 'bg-green-100 text-green-700 border-green-200';
                              case 'processing': case 'partial':
                                return isDark ? 'bg-blue-600 text-white border-blue-600' : 'bg-blue-100 text-blue-700 border-blue-200';
                              case 'cancelled': case 'unpaid':
                                return isDark ? 'bg-red-600 text-white border-red-600' : 'bg-red-100 text-red-700 border-red-200';
                              case 'dispatched':
                                return isDark ? 'bg-purple-600 text-white border-purple-600' : 'bg-purple-100 text-purple-700 border-purple-200';
                              default:
                                return isDark ? 'bg-gray-600 text-white border-gray-600' : 'bg-gray-100 text-gray-700 border-gray-200';
                            }
                          }

                          return (
                            <React.Fragment key={order.id}>
                              <tr className={`group hover:bg-gradient-to-r hover:from-primary-50/30 hover:to-transparent dark:hover:from-primary-900/10 transition-all duration-200 cursor-pointer ${isExpanded ? 'bg-gradient-to-r from-primary-50/50 to-blue-50/30 dark:from-primary-900/20 dark:to-blue-900/10' : ''}`}
                                onClick={() => setExpandedOrders(prev => ({ ...prev, [order.id]: !prev[order.id] }))}>
                                <td className="px-3 py-4">
                                  <div className={`w-7 h-7 rounded-lg flex items-center justify-center transition-all duration-200 ${isExpanded ? 'bg-primary-100 dark:bg-primary-900/50 rotate-90' : 'bg-gray-100 dark:bg-slate-700 group-hover:bg-primary-100 dark:group-hover:bg-primary-900/50'}`}>
                                    <ChevronRight size={14} className={`transition-colors ${isExpanded ? 'text-primary-600' : 'text-gray-400 group-hover:text-primary-500'}`} />
                                  </div>
                                </td>
                                <td className="px-3 py-4">
                                  <div className="flex flex-col">
                                    <span className="font-semibold text-gray-900 dark:text-white text-sm">{(order as any).order_number || order.id.slice(0, 8)}</span>
                                    <span className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">{new Date(order.created_at).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}</span>
                                  </div>
                                </td>
                                <td className="px-3 py-4">
                                  <div className="flex items-center gap-2">
                                    <div className="w-8 h-8 rounded-full bg-gradient-to-br from-primary-400 to-primary-600 flex items-center justify-center text-white font-bold text-xs shadow-sm flex-shrink-0">
                                      {((order as any).customer_name || 'G').charAt(0).toUpperCase()}
                                    </div>
                                    <div className="flex flex-col min-w-0">
                                      <span className="font-medium text-gray-900 dark:text-white text-sm truncate">{(order as any).customer_name || 'Guest'}</span>
                                      <span className="text-xs text-gray-500 dark:text-gray-400 truncate">
                                        {(order as any).customer_level_snapshot && <span className="inline-flex items-center px-1.5 py-0.5 rounded bg-gray-100 dark:bg-slate-600 text-gray-600 dark:text-gray-300 font-medium mr-1 text-[10px]">{(order as any).customer_level_snapshot}</span>}
                                        {(order as any).customer_phone || ''}
                                      </span>
                                    </div>
                                  </div>
                                </td>
                                <td className="px-3 py-4 text-center">
                                  <div className="flex flex-col gap-1 items-center">
                                    <span className={`px-2.5 py-0.5 rounded-full text-[10px] uppercase font-bold border ${getStatusColor(order.status)}`}>
                                      {order.status}
                                    </span>
                                    {(order as any).dispatch_status === 'dispatched' && (
                                      <span className={`px-2.5 py-0.5 rounded-full text-[10px] uppercase font-bold border ${expandedOrders[order.id] ? '' : ''} ${resolvedTheme === 'dark'
                                        ? 'bg-purple-600 text-white border-purple-600'
                                        : 'bg-purple-100 text-purple-700 border-purple-200'
                                        }`}>
                                        Dispatched
                                      </span>
                                    )}
                                  </div>
                                </td>
                                <td className="px-3 py-4 text-center">
                                  <span className={`px-2.5 py-0.5 rounded-full text-[10px] uppercase font-bold border ${getStatusColor((order as any).payment_status || 'unpaid')}`}>
                                    {(order as any).payment_status || 'UNPAID'}
                                  </span>
                                </td>
                                <td className="px-3 py-4 text-right">
                                  <div className="flex flex-col items-end">
                                    {/* Always show grand total - use invoice total_amount if available, otherwise order subtotal */}
                                    <span className="font-bold text-gray-900 dark:text-white text-lg">{'\u20B9'}{orderTotal.toFixed(2)}</span>
                                    {/* Show discount indicator if discount was applied */}
                                    {invoiceInfo?.total_amount !== undefined && (invoiceInfo as any).discount_amount > 0 && (
                                      <span className="text-xs text-green-600 font-medium">
                                        (Discount Applied)
                                      </span>
                                    )}
                                  </div>
                                </td>
                                <td className="px-3 py-4 text-right">
                                  <div className="flex justify-end items-center gap-2">
                                    {(order as any).invoice_status === 'invoiced' ? (
                                      <button
                                        onClick={(e) => {
                                          e.stopPropagation()
                                          router.push(`/orders/${order.id}/invoice`)
                                        }}
                                        className="p-2 text-gray-500 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors tooltip-trigger"
                                        title="View Invoice"
                                      >
                                        <FileText size={18} />
                                      </button>
                                    ) : (
                                      canModifyOrders && order.status !== 'cancelled' && (
                                        <button
                                          onClick={(e) => {
                                            e.stopPropagation()
                                            handleGenerateInvoice(order.id)
                                          }}
                                          disabled={generatingInvoice[order.id]}
                                          className="p-2 text-gray-400 hover:text-green-600 hover:bg-green-50 rounded-lg transition-colors"
                                          title="Generate Invoice"
                                        >
                                          {generatingInvoice[order.id] ? <div className="w-4 h-4 border-2 border-gray-300 border-t-gray-500 rounded-full animate-spin"></div> : <FilePlus size={18} />}
                                        </button>
                                      )
                                    )}
                                  </div>
                                </td>
                              </tr>

                              {/* EXPANDED DETAILS ROW */}
                              {isExpanded && (
                                <tr className="bg-gradient-to-br from-slate-50 via-gray-50/50 to-blue-50/30 dark:from-slate-800 dark:via-slate-800 dark:to-slate-800">
                                  <td colSpan={7} className="px-6 py-8 border-t border-primary-100 dark:border-primary-900/30">
                                    <div className="space-y-6 pl-10">
                                      {/* Management Actions Bar - Premium Design */}
                                      <div className="flex flex-wrap items-center justify-between gap-4 p-5 bg-white dark:bg-slate-700 border border-gray-200 dark:border-slate-600 rounded-xl shadow-lg shadow-gray-100/50 dark:shadow-slate-900/20">
                                        <div className="flex items-center gap-4">
                                          <div className="flex items-center gap-2">
                                            <div className="p-2 bg-gradient-to-br from-gray-100 to-gray-200 dark:from-slate-600 dark:to-slate-700 rounded-lg">
                                              <Package size={16} className="text-gray-600 dark:text-gray-300" />
                                            </div>
                                            <h4 className="text-sm font-bold text-gray-700 dark:text-gray-200">Quick Actions</h4>
                                          </div>
                                          <div className="h-6 w-px bg-gray-200 dark:bg-slate-600"></div>
                                          {/* Status & Invoice Info */}
                                          <div className="flex gap-4 text-sm">
                                            {(order as any).invoice_status === 'invoiced' && (() => {
                                              const allInvoices = invoices[`${order.id}_all`] as any[] || (invoices[order.id] ? [invoices[order.id]] : [])
                                              return allInvoices.length > 0 ? (
                                                <div className="flex flex-wrap items-center gap-2">
                                                  {allInvoices.map((inv: any, idx: number) => (
                                                    <button
                                                      key={inv.id}
                                                      onClick={(e) => {
                                                        e.stopPropagation()
                                                        router.push(`/orders/${order.id}/invoice?invoiceId=${inv.id}`)
                                                      }}
                                                      className="flex items-center gap-1.5 text-green-700 bg-green-50 hover:bg-green-100 px-2 py-1 rounded border border-green-100 transition-colors cursor-pointer"
                                                      title={inv.category_name ? `${inv.category_name} - GST ${inv.gst_rate || 5}%` : 'View Invoice'}
                                                    >
                                                      <FileText size={14} />
                                                      <span className="font-medium text-xs">{inv.invoice_number}</span>
                                                      {inv.gst_rate && inv.gst_rate !== 5 && (
                                                        <span className="text-[9px] bg-orange-100 text-orange-700 px-1 rounded">{inv.gst_rate}%</span>
                                                      )}
                                                    </button>
                                                  ))}
                                                  {allInvoices.length > 1 && (
                                                    <span className="text-[10px] text-gray-500 bg-gray-100 px-1.5 py-0.5 rounded">
                                                      {allInvoices.length} invoices
                                                    </span>
                                                  )}
                                                </div>
                                              ) : null
                                            })()}
                                          </div>
                                        </div>
                                        <div className="flex gap-2">
                                          {/* Dispatch Action */}
                                          {canModifyOrders && (order as any).dispatch_status !== 'dispatched' && order.status !== 'completed' && order.status !== 'cancelled' && (() => {
                                            const invoiceStatus = (order as any).invoice_status
                                            const paymentStatus = (order as any).payment_status
                                            const canDispatch = invoiceStatus === 'invoiced' && (paymentStatus === 'partial' || paymentStatus === 'paid')

                                            return (
                                              <button
                                                className={`flex items-center gap-2 px-4 py-2 text-sm font-medium rounded-lg border transition-colors ${canDispatch
                                                  ? 'bg-purple-600 text-white border-purple-600 hover:bg-purple-700 shadow-sm'
                                                  : 'bg-gray-100 text-gray-400 border-gray-200 cursor-not-allowed'
                                                  }`}
                                                onClick={() => handleDispatchOrder(order.id)}
                                                disabled={!canDispatch}
                                                title={canDispatch ? 'Dispatch this order' : 'Invoice and Payment required to dispatch'}
                                              >
                                                <Truck size={16} />
                                                Dispatch Order
                                              </button>
                                            )
                                          })()}

                                          {/* Reverse Dispatch */}
                                          {canModifyOrders && (order as any).dispatch_status === 'dispatched' && order.status !== 'cancelled' && (
                                            <button
                                              onClick={() => handleOpenReverseDispatchModal(order.id)}
                                              className="flex items-center gap-2 px-4 py-2 text-sm font-medium bg-white text-gray-700 border border-gray-300 rounded-lg hover:bg-gray-50 hover:text-gray-900 shadow-sm transition-colors"
                                            >
                                              <RotateCcw size={16} /> Reverse Dispatch
                                            </button>
                                          )}

                                          {/* Cancel Action */}
                                          {canModifyOrders && order.status !== 'cancelled' && order.status !== 'completed' && (order as any).dispatch_status === 'not_dispatched' && (
                                            <button
                                              onClick={() => {
                                                setShowCancelOrderModal(prev => ({ ...prev, [order.id]: true }))
                                                setCancelOrderData(prev => ({ ...prev, [order.id]: { reason: '' } }))
                                              }}
                                              className="flex items-center gap-2 px-4 py-2 text-sm font-medium bg-white text-red-600 border border-red-200 rounded-lg hover:bg-red-50 hover:border-red-300 shadow-sm transition-colors"
                                            >
                                              Cancel Order
                                            </button>
                                          )}

                                          {/* Delete Order - Superadmin Only */}
                                          {isSuperadmin && (
                                            <button
                                              onClick={() => {
                                                setShowDeleteOrderModal(prev => ({ ...prev, [order.id]: true }))
                                                setDeleteOrderData(prev => ({ ...prev, [order.id]: { reason: '' } }))
                                              }}
                                              className="flex items-center gap-2 px-4 py-2 text-sm font-medium bg-red-600 text-white border border-red-600 rounded-lg hover:bg-red-700 shadow-sm transition-colors"
                                            >
                                              <Trash2 size={16} />
                                              Delete Order
                                            </button>
                                          )}
                                        </div>
                                      </div>

                                      <div className="grid grid-cols-1 xl:grid-cols-2 gap-8">
                                        {/* Order Items Section */}
                                        <div className="space-y-4">
                                          <div className="flex items-center justify-between p-4 bg-white dark:bg-slate-700 rounded-xl border border-gray-200 dark:border-slate-600 shadow-sm">
                                            <div className="flex items-center gap-3">
                                              <div className="p-2 bg-gradient-to-br from-blue-400 to-blue-600 rounded-lg shadow-sm">
                                                <Package size={16} className="text-white" />
                                              </div>
                                              <h3 className="font-bold text-gray-900 dark:text-white">Order Items</h3>
                                            </div>
                                            {canModifyOrders && order.status !== 'cancelled' && (
                                              <button
                                                onClick={() => {
                                                  setShowAddItemForm(prev => ({ ...prev, [order.id]: !prev[order.id] }))
                                                  setAddItemData(prev => ({
                                                    ...prev,
                                                    [order.id]: { category_id: '', product_id: '', order_uom: 'CARTON', quantity: 1 }
                                                  }))
                                                }}
                                                className={`flex items-center gap-1.5 px-3 py-1.5 text-sm font-medium rounded-lg transition-all ${showAddItemForm[order.id]
                                                  ? 'bg-gray-100 text-gray-600 hover:bg-gray-200 dark:bg-slate-600 dark:text-gray-300'
                                                  : 'bg-primary-50 text-primary-600 hover:bg-primary-100 dark:bg-primary-900/30 dark:text-primary-400'
                                                  }`}
                                              >
                                                <Plus size={14} />
                                                {showAddItemForm[order.id] ? 'Cancel' : 'Add Item'}
                                              </button>
                                            )}
                                          </div>

                                          {/* Add Item Form - Clean Minimal Design */}
                                          {showAddItemForm[order.id] && (
                                            <div className="mb-6 animate-in fade-in duration-200">
                                              <div className="bg-white dark:bg-slate-800 border-2 border-dashed border-primary-200 dark:border-slate-600 rounded-xl p-6">
                                                {/* Header */}
                                                <div className="flex items-center justify-between pb-4 border-b border-gray-100 dark:border-slate-700 mb-5">
                                                  <div className="flex items-center gap-3">
                                                    <div className="w-10 h-10 bg-primary-100 dark:bg-primary-900/30 rounded-xl flex items-center justify-center">
                                                      <Plus size={20} className="text-primary-600 dark:text-primary-400" />
                                                    </div>
                                                    <div>
                                                      <h4 className="font-semibold text-gray-900 dark:text-white">Add Item to Order</h4>
                                                      <p className="text-xs text-gray-500 dark:text-gray-400">Select category, product, and quantity</p>
                                                    </div>
                                                  </div>
                                                  <button
                                                    onClick={() => setShowAddItemForm(prev => ({ ...prev, [order.id]: false }))}
                                                    className="p-2 hover:bg-gray-100 dark:hover:bg-slate-700 rounded-lg transition-colors text-gray-400 hover:text-gray-600"
                                                  >
                                                    <X size={18} />
                                                  </button>
                                                </div>

                                                {/* Form Content */}
                                                <div>
                                                  {(() => {
                                                    const orderProducts = priceableProducts[order.id] || []
                                                    const isLoadingProducts = loadingPriceableProducts[order.id]

                                                    if (!orderProducts.length && !isLoadingProducts && !priceableProducts[order.id]) {
                                                      fetchPriceableProducts(order.id)
                                                    }

                                                    const itemData = addItemData[order.id] || { category_id: '', product_id: '', order_uom: 'CARTON', quantity: 1 }

                                                    const categoryGroups = orderProducts.reduce((acc, p) => {
                                                      if (!acc[p.category_name]) acc[p.category_name] = []
                                                      acc[p.category_name].push(p)
                                                      return acc
                                                    }, {} as Record<string, typeof orderProducts>)

                                                    const categoryNames = Object.keys(categoryGroups).sort()
                                                    const categoryProducts = itemData.category_id ? (categoryGroups[itemData.category_id] || []) : []
                                                    const searchTerm = addItemProductSearch[order.id] || ''
                                                    const filteredProducts = searchTerm
                                                      ? categoryProducts.filter(p => p.product_name.toLowerCase().includes(searchTerm.toLowerCase()) || p.sku.toLowerCase().includes(searchTerm.toLowerCase()))
                                                      : categoryProducts
                                                    const selectedProduct = itemData.product_id ? orderProducts.find(p => p.sku === itemData.product_id) : null

                                                    const selectedCategoryName = itemData.category_id?.toLowerCase() || ''
                                                    const isConfectioneryProduct = selectedCategoryName.includes('confectionery')
                                                    const isBatteriesProduct = selectedCategoryName.includes('batter')
                                                    const isHairDyeProduct = selectedCategoryName.includes('hair') || selectedCategoryName.includes('dye')
                                                    const isToothbrushProduct = selectedCategoryName.includes('banat') || selectedCategoryName.includes('toothbrush')

                                                    const getProductUoms = () => {
                                                      if (isConfectioneryProduct) return ['CARTON', 'JAR']
                                                      if (isBatteriesProduct) return ['CARTON', 'BOX', 'SHEET']
                                                      if (isHairDyeProduct) return ['CARTON', 'BOX']
                                                      if (isToothbrushProduct) return ['CARTON', 'BOX']
                                                      return ['CARTON']
                                                    }
                                                    const availableUoms = getProductUoms()

                                                    if (isLoadingProducts) {
                                                      return (
                                                        <div className="flex flex-col items-center justify-center py-12 text-gray-500">
                                                          <div className="w-10 h-10 border-3 border-gray-200 border-t-primary-500 rounded-full animate-spin mb-4"></div>
                                                          <p className="text-sm font-medium">Loading products...</p>
                                                          <p className="text-xs text-gray-400 mt-1">Fetching priceable items</p>
                                                        </div>
                                                      )
                                                    }

                                                    if (orderProducts.length === 0 && priceableProducts[order.id]) {
                                                      return (
                                                        <div className="text-center py-12">
                                                          <div className="w-16 h-16 bg-gray-100 dark:bg-slate-700 rounded-full flex items-center justify-center mx-auto mb-4">
                                                            <Package size={28} className="text-gray-400" />
                                                          </div>
                                                          <p className="text-gray-600 dark:text-gray-300 font-medium">No products available</p>
                                                          <p className="text-xs text-gray-400 mt-1">Check price list configuration</p>
                                                        </div>
                                                      )
                                                    }

                                                    return (
                                                      <div>
                                                        {/* Form Grid - Clean and Simple */}
                                                        <div className="grid grid-cols-12 gap-4 items-end mb-4">
                                                          {/* Category - 3 cols */}
                                                          <div className="col-span-12 sm:col-span-6 lg:col-span-3">
                                                            <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1.5">
                                                              Category <span className="text-red-400">*</span>
                                                            </label>
                                                            <select
                                                              className="w-full h-12 px-4 bg-gray-50 dark:bg-slate-700 border border-gray-200 dark:border-slate-600 rounded-xl text-sm focus:ring-2 focus:ring-primary-500 focus:border-primary-500 focus:bg-white dark:focus:bg-slate-600 transition-all cursor-pointer outline-none appearance-none"
                                                              value={itemData.category_id || ''}
                                                              onChange={(e) => {
                                                                setAddItemData(prev => ({ ...prev, [order.id]: { category_id: e.target.value, product_id: '', order_uom: 'CARTON', quantity: 1 } }))
                                                                setAddItemProductSearch(prev => ({ ...prev, [order.id]: '' }))
                                                              }}
                                                              style={{ backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' fill='none' viewBox='0 0 24 24' stroke='%236b7280'%3E%3Cpath stroke-linecap='round' stroke-linejoin='round' stroke-width='2' d='M19 9l-7 7-7-7'%3E%3C/path%3E%3C/svg%3E")`, backgroundRepeat: 'no-repeat', backgroundPosition: 'right 12px center', backgroundSize: '16px' }}
                                                            >
                                                              <option value="">Select category</option>
                                                              {categoryNames.map(catName => <option key={catName} value={catName}>{catName}</option>)}
                                                            </select>
                                                          </div>

                                                          {/* Product Select with Search */}
                                                          <div className="col-span-12 sm:col-span-6 lg:col-span-4">
                                                            <div className="flex items-center justify-between mb-1.5">
                                                              <label className="text-xs font-medium text-gray-700 dark:text-gray-300">
                                                                Product <span className="text-red-400">*</span>
                                                              </label>
                                                              {itemData.category_id && categoryProducts.length > 5 && (
                                                                <input
                                                                  type="text"
                                                                  className="w-24 h-5 px-2 text-[10px] rounded border border-gray-200 dark:border-slate-600 bg-white dark:bg-slate-700 focus:ring-1 focus:ring-primary-500 outline-none"
                                                                  placeholder="🔍 Filter"
                                                                  value={addItemProductSearch[order.id] || ''}
                                                                  onChange={e => setAddItemProductSearch(prev => ({ ...prev, [order.id]: e.target.value }))}
                                                                />
                                                              )}
                                                            </div>
                                                            <select
                                                              className="w-full h-12 px-4 bg-gray-50 dark:bg-slate-700 border border-gray-200 dark:border-slate-600 rounded-xl text-sm focus:ring-2 focus:ring-primary-500 focus:border-primary-500 focus:bg-white dark:focus:bg-slate-600 transition-all cursor-pointer outline-none disabled:opacity-50 disabled:cursor-not-allowed appearance-none"
                                                              value={itemData.product_id || ''}
                                                              onChange={async e => {
                                                                const selectedSku = e.target.value
                                                                const product = orderProducts.find(p => p.sku === selectedSku)
                                                                let uoms: string[] = productAvailableUoms[selectedSku] || []
                                                                if (selectedSku && uoms.length === 0) {
                                                                  uoms = await fetchAvailableUOMsForProduct(selectedSku)
                                                                  setProductAvailableUoms(prev => ({ ...prev, [selectedSku]: uoms }))
                                                                }
                                                                const defaultUom = uoms[0] || product?.price_uom || 'CARTON'
                                                                setAddItemData(prev => ({
                                                                  ...prev,
                                                                  [order.id]: { ...prev[order.id], product_id: selectedSku, order_uom: defaultUom }
                                                                }))
                                                              }}
                                                              disabled={!itemData.category_id}
                                                              style={{ backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' fill='none' viewBox='0 0 24 24' stroke='%236b7280'%3E%3Cpath stroke-linecap='round' stroke-linejoin='round' stroke-width='2' d='M19 9l-7 7-7-7'%3E%3C/path%3E%3C/svg%3E")`, backgroundRepeat: 'no-repeat', backgroundPosition: 'right 12px center', backgroundSize: '16px' }}
                                                            >
                                                              <option value="">{itemData.category_id ? `Select product (${filteredProducts.length})` : 'Select category first'}</option>
                                                              {filteredProducts.map(p => <option key={p.sku} value={p.sku}>{p.product_name}</option>)}
                                                            </select>
                                                            {selectedProduct && (
                                                              <div className="flex items-center gap-2 mt-2 px-2 animate-in fade-in">
                                                                <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></div>
                                                                <span className="text-[10px] font-medium text-green-600 dark:text-green-400">
                                                                  Pricing available for {selectedProduct.price_uom}
                                                                </span>
                                                              </div>
                                                            )}
                                                          </div>

                                                          {/* UOM - 2 cols */}
                                                          <div className="col-span-6 sm:col-span-3 lg:col-span-2">
                                                            <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1.5">
                                                              UOM
                                                            </label>
                                                            <select
                                                              className="w-full h-12 px-4 bg-gray-50 dark:bg-slate-700 border border-gray-200 dark:border-slate-600 rounded-xl text-sm focus:ring-2 focus:ring-primary-500 focus:border-primary-500 focus:bg-white dark:focus:bg-slate-600 transition-all cursor-pointer outline-none disabled:opacity-50 disabled:cursor-not-allowed appearance-none"
                                                              value={itemData.order_uom || 'CARTON'}
                                                              onChange={(e) => setAddItemData(prev => ({ ...prev, [order.id]: { ...prev[order.id], order_uom: e.target.value } }))}
                                                              disabled={!selectedProduct}
                                                              style={{ backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' fill='none' viewBox='0 0 24 24' stroke='%236b7280'%3E%3Cpath stroke-linecap='round' stroke-linejoin='round' stroke-width='2' d='M19 9l-7 7-7-7'%3E%3C/path%3E%3C/svg%3E")`, backgroundRepeat: 'no-repeat', backgroundPosition: 'right 12px center', backgroundSize: '16px' }}
                                                            >
                                                              {availableUoms.map(uom => (
                                                                <option key={uom} value={uom}>{uom}</option>
                                                              ))}
                                                            </select>
                                                          </div>

                                                          {/* Quantity - 1 col */}
                                                          <div className="col-span-6 sm:col-span-3 lg:col-span-1">
                                                            <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1.5">
                                                              Qty
                                                            </label>
                                                            <input
                                                              type="number"
                                                              min="1"
                                                              className="w-full h-12 px-3 bg-gray-50 dark:bg-slate-700 border border-gray-200 dark:border-slate-600 rounded-xl text-sm font-semibold text-center focus:ring-2 focus:ring-primary-500 focus:border-primary-500 focus:bg-white dark:focus:bg-slate-600 transition-all outline-none"
                                                              value={itemData.quantity}
                                                              onChange={e => setAddItemData(prev => ({ ...prev, [order.id]: { ...prev[order.id], quantity: Math.max(1, parseInt(e.target.value) || 1) } }))}
                                                            />
                                                          </div>

                                                          {/* Add Button - 2 cols */}
                                                          <div className="col-span-12 lg:col-span-2">
                                                            <button
                                                              onClick={() => handleAddOrderItem(order.id)}
                                                              disabled={addingItem[order.id] || !itemData.product_id}
                                                              className="w-full h-12 bg-primary-600 hover:bg-primary-700 disabled:bg-gray-300 dark:disabled:bg-slate-600 text-white font-medium rounded-xl shadow-sm hover:shadow-md transition-all flex items-center justify-center gap-2 disabled:cursor-not-allowed"
                                                            >
                                                              {addingItem[order.id] ? (
                                                                <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                                                              ) : (
                                                                <>
                                                                  <Plus size={18} />
                                                                  <span>Add</span>
                                                                </>
                                                              )}
                                                            </button>
                                                          </div>
                                                        </div>

                                                        {/* Selected Product Preview */}
                                                        {selectedProduct && (
                                                          <div className="p-4 bg-gradient-to-r from-green-50 to-emerald-50 dark:from-green-900/20 dark:to-emerald-900/20 border border-green-200 dark:border-green-800/50 rounded-xl animate-in fade-in slide-in-from-bottom-2">
                                                            <div className="flex items-center justify-between">
                                                              <div className="flex items-center gap-3">
                                                                <div className="p-2.5 bg-white dark:bg-slate-700 rounded-lg shadow-sm">
                                                                  <Package size={20} className="text-green-600" />
                                                                </div>
                                                                <div>
                                                                  <p className="font-semibold text-gray-800 dark:text-white">{selectedProduct.product_name}</p>
                                                                  <p className="text-xs text-gray-500 dark:text-gray-400">{selectedProduct.sku}</p>
                                                                </div>
                                                              </div>
                                                              <div className="text-right">
                                                                <p className="text-sm font-bold text-green-700 dark:text-green-400">
                                                                  Ready to add
                                                                </p>
                                                                <p className="text-xs text-gray-500">{itemData.quantity} × {itemData.order_uom}</p>
                                                              </div>
                                                            </div>
                                                          </div>
                                                        )}
                                                      </div>
                                                    )
                                                  })()}
                                                </div>
                                              </div>
                                            </div>
                                          )}

                                          {/* Items Table */}
                                          <div className="border border-gray-200 dark:border-slate-600 rounded-xl overflow-hidden shadow-sm">
                                            <table className="w-full text-sm text-left">
                                              <thead className="bg-gradient-to-r from-gray-50 to-slate-50 dark:from-slate-600 dark:to-slate-600 text-xs text-gray-600 dark:text-gray-300 uppercase tracking-wider">
                                                <tr>
                                                  <th className="px-5 py-3.5 font-bold">Product</th>
                                                  <th className="px-5 py-3.5 text-center font-bold">Qty</th>
                                                  <th className="px-5 py-3.5 text-center font-bold">UOM</th>
                                                  <th className="px-5 py-3.5 text-right font-bold">Unit Price</th>
                                                  <th className="px-5 py-3.5 text-right font-bold">Total</th>
                                                  {/* Actions column - only show before invoice */}
                                                  {(order as any).invoice_status !== 'invoiced' && canModifyOrders && order.status !== 'cancelled' && (
                                                    <th className="px-4 py-3.5 text-center font-bold">Actions</th>
                                                  )}
                                                </tr>
                                              </thead>
                                              <tbody className="divide-y divide-gray-100 dark:divide-slate-600 bg-white dark:bg-slate-700">
                                                {order.order_items.map((item: any) => {
                                                  const inventoryItem = inventoryItems.find(inv => inv.id === item.inventory_item_id)
                                                  const productName = inventoryItem?.product_name || 'Item'
                                                  const productSku = inventoryItem?.sku || '-'
                                                  // Get UOM code from joined uoms table
                                                  const itemUom = item.order_uom?.code || 'CARTON'
                                                  const isEditing = editingOrderItem === item.id
                                                  const isDeleting = deletingOrderItem === item.id
                                                  const isLoading = orderItemLoading[item.id]
                                                  const canEditItem = (order as any).invoice_status !== 'invoiced' && canModifyOrders && order.status !== 'cancelled'

                                                  // Determine available UOMs based on product category
                                                  const productData = inventoryItem?.sku ? products.find(p => p.sku === inventoryItem.sku) : null
                                                  const categoryData = productData?.category_id ? categories.find(c => c.id === productData.category_id) : null
                                                  const categoryNameLower = categoryData?.name?.toLowerCase() || ''

                                                  const getAvailableUomsForItem = () => {
                                                    if (categoryNameLower.includes('confectionery')) return ['CARTON', 'JAR']
                                                    if (categoryNameLower.includes('batter')) return ['CARTON', 'BOX', 'SHEET']
                                                    if (categoryNameLower.includes('hair') || categoryNameLower.includes('dye')) return ['CARTON', 'BOX']
                                                    if (categoryNameLower.includes('banat') || categoryNameLower.includes('toothbrush')) return ['CARTON', 'BOX']
                                                    if (categoryNameLower.includes('vinsa') || categoryNameLower.includes('paper')) return ['CARTON']
                                                    return ['CARTON', 'BOX', 'PCS']
                                                  }
                                                  const availableItemUoms = getAvailableUomsForItem()

                                                  return (
                                                    <tr key={item.id} className="hover:bg-gray-50/50 dark:hover:bg-slate-600/50 transition-colors">
                                                      <td className="px-5 py-4">
                                                        <div className="font-medium text-gray-900 dark:text-white">{productName}</div>
                                                        <div className="text-xs text-gray-500 dark:text-gray-400 font-mono mt-0.5">{productSku}</div>
                                                      </td>
                                                      <td className="px-5 py-4 text-center">
                                                        {isEditing ? (
                                                          <input
                                                            type="number"
                                                            min="1"
                                                            value={editItemQuantity}
                                                            onChange={(e) => setEditItemQuantity(parseInt(e.target.value) || 1)}
                                                            className="w-16 h-8 px-2 text-center text-sm border border-primary-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500 outline-none"
                                                          />
                                                        ) : (
                                                          <span className="inline-flex items-center justify-center px-2.5 py-1 bg-gray-100 dark:bg-slate-600 text-gray-700 dark:text-gray-200 font-semibold rounded-lg text-sm">{item.quantity}</span>
                                                        )}
                                                      </td>
                                                      <td className="px-5 py-4 text-center">
                                                        {isEditing ? (
                                                          <select
                                                            value={editItemUom}
                                                            onChange={(e) => setEditItemUom(e.target.value)}
                                                            className="h-8 px-2 text-xs border border-primary-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500 outline-none bg-white dark:bg-slate-600 cursor-pointer"
                                                          >
                                                            {availableItemUoms.map(uom => (
                                                              <option key={uom} value={uom}>{uom}</option>
                                                            ))}
                                                          </select>
                                                        ) : (
                                                          <span className="inline-flex items-center justify-center px-2 py-0.5 bg-blue-50 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300 font-medium rounded text-xs uppercase">{itemUom}</span>
                                                        )}
                                                      </td>
                                                      <td className="px-5 py-4 text-right text-gray-600 dark:text-gray-300">{'\u20B9'}{item.unit_price?.toFixed(2)}</td>
                                                      <td className="px-5 py-4 text-right font-bold text-gray-900 dark:text-white">{'\u20B9'}{item.total_price?.toFixed(2)}</td>
                                                      {/* Actions - only show before invoice */}
                                                      {canEditItem && (
                                                        <td className="px-4 py-4 text-center">
                                                          {isEditing ? (
                                                            <div className="flex items-center justify-center gap-1">
                                                              <button
                                                                onClick={() => handleUpdateOrderItem(order.id, item.id, editItemQuantity, editItemUom)}
                                                                disabled={isLoading}
                                                                className="p-1 text-green-600 hover:bg-green-50 dark:hover:bg-green-900/30 rounded transition-colors disabled:opacity-50"
                                                                title="Save"
                                                              >
                                                                {isLoading ? (
                                                                  <div className="w-4 h-4 border-2 border-green-300 border-t-green-600 rounded-full animate-spin"></div>
                                                                ) : (
                                                                  <CheckCircle size={16} />
                                                                )}
                                                              </button>
                                                              <button
                                                                onClick={() => { setEditingOrderItem(null); setEditItemQuantity(0); setEditItemUom('') }}
                                                                className="p-1 text-gray-400 hover:bg-gray-100 dark:hover:bg-slate-600 rounded transition-colors"
                                                                title="Cancel"
                                                              >
                                                                <X size={16} />
                                                              </button>
                                                            </div>
                                                          ) : isDeleting ? (
                                                            <div className="flex items-center justify-center gap-1">
                                                              <span className="text-xs text-red-600 dark:text-red-400 mr-1">Delete?</span>
                                                              <button
                                                                onClick={() => handleDeleteOrderItem(order.id, item.id)}
                                                                disabled={isLoading}
                                                                className="p-1 text-red-600 hover:bg-red-50 dark:hover:bg-red-900/30 rounded transition-colors disabled:opacity-50"
                                                                title="Confirm Delete"
                                                              >
                                                                {isLoading ? (
                                                                  <div className="w-4 h-4 border-2 border-red-300 border-t-red-600 rounded-full animate-spin"></div>
                                                                ) : (
                                                                  <CheckCircle size={16} />
                                                                )}
                                                              </button>
                                                              <button
                                                                onClick={() => setDeletingOrderItem(null)}
                                                                className="p-1 text-gray-400 hover:bg-gray-100 dark:hover:bg-slate-600 rounded transition-colors"
                                                                title="Cancel"
                                                              >
                                                                <X size={16} />
                                                              </button>
                                                            </div>
                                                          ) : (
                                                            <div className="flex items-center justify-center gap-1">
                                                              <button
                                                                onClick={() => {
                                                                  setEditingOrderItem(item.id)
                                                                  setEditItemQuantity(item.quantity)
                                                                  setEditItemUom(itemUom)
                                                                  setDeletingOrderItem(null)
                                                                }}
                                                                disabled={isLoading || isEditing}
                                                                className="p-1.5 text-primary-600 hover:bg-primary-50 dark:text-primary-400 dark:hover:bg-primary-900/30 rounded-lg transition-colors disabled:opacity-50"
                                                                title="Edit Quantity & UOM"
                                                              >
                                                                <Pencil size={14} />
                                                              </button>
                                                              <button
                                                                onClick={() => {
                                                                  setDeletingOrderItem(item.id)
                                                                  setEditingOrderItem(null)
                                                                }}
                                                                disabled={isLoading || order.order_items.length <= 1}
                                                                className="p-1.5 text-red-500 hover:bg-red-50 dark:text-red-400 dark:hover:bg-red-900/30 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                                                                title={order.order_items.length <= 1 ? "Cannot delete the last item" : "Delete Item"}
                                                              >
                                                                <Trash2 size={14} />
                                                              </button>
                                                            </div>
                                                          )}
                                                        </td>
                                                      )}
                                                    </tr>
                                                  )
                                                })}
                                              </tbody>
                                            </table>
                                          </div>
                                        </div>

                                        {/* Payments Section */}
                                        <div className="space-y-4">
                                          <div className="flex items-center justify-between p-4 bg-white dark:bg-slate-700 rounded-xl border border-gray-200 dark:border-slate-600 shadow-sm">
                                            <div className="flex items-center gap-3">
                                              <div className="p-2 bg-gradient-to-br from-green-400 to-green-600 rounded-lg shadow-sm">
                                                <CreditCard size={16} className="text-white" />
                                              </div>
                                              <h3 className="font-bold text-gray-900 dark:text-white">Payment History</h3>
                                            </div>
                                            <div className="flex items-center gap-3">
                                              <div className="flex items-center gap-1.5 px-3 py-1.5 bg-green-50 dark:bg-green-900/30 rounded-lg border border-green-100 dark:border-green-800">
                                                <span className="text-xs font-medium text-green-600 dark:text-green-400">Paid:</span>
                                                <span className="text-sm font-bold text-green-700 dark:text-green-300">{'\u20B9'}{paidAmount.toFixed(2)}</span>
                                              </div>
                                              <div className="flex items-center gap-1.5 px-3 py-1.5 bg-red-50 dark:bg-red-900/30 rounded-lg border border-red-100 dark:border-red-800">
                                                <span className="text-xs font-medium text-red-600 dark:text-red-400">Due:</span>
                                                <span className="text-sm font-bold text-red-700 dark:text-red-300">{'\u20B9'}{Math.max(0, orderTotal - paidAmount).toFixed(2)}</span>
                                              </div>
                                            </div>
                                          </div>

                                          <div className="bg-white dark:bg-slate-700 border border-gray-200 dark:border-slate-600 rounded-xl p-5 shadow-sm">
                                            {/* Payment Form - Only show if invoice exists (ERP standard) */}
                                            {!invoiceInfo ? (
                                              // No invoice - show message to generate invoice first
                                              <div className="mb-5 pb-5 border-b border-gray-100 dark:border-slate-600">
                                                <h4 className="text-xs font-bold text-gray-500 dark:text-gray-400 uppercase mb-3 tracking-wider">Record Payment</h4>
                                                <div className="flex items-center gap-3 p-4 bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800 rounded-lg">
                                                  <div className="p-2 bg-amber-100 dark:bg-amber-800/50 rounded-lg">
                                                    <FileText size={18} className="text-amber-600 dark:text-amber-400" />
                                                  </div>
                                                  <div>
                                                    <p className="text-sm font-medium text-amber-800 dark:text-amber-300">Invoice Required</p>
                                                    <p className="text-xs text-amber-600 dark:text-amber-400 mt-0.5">Generate an invoice first to record payments (ERP standard)</p>
                                                  </div>
                                                </div>
                                              </div>
                                            ) : Math.max(0, orderTotal - paidAmount) > 1 && canModifyOrders && order.status !== 'cancelled' ? (
                                              <div className="mb-5 pb-5 border-b border-gray-100 dark:border-slate-600">
                                                <h4 className="text-xs font-bold text-gray-500 dark:text-gray-400 uppercase mb-3 tracking-wider">Record Payment</h4>
                                                <div className="grid grid-cols-12 gap-2">
                                                  <input
                                                    type="number"
                                                    placeholder="Amount"
                                                    className="col-span-3 h-9 rounded border-gray-300 text-sm px-3 border focus:ring-2 focus:ring-green-500/20 focus:border-green-500 outline-none"
                                                    value={paymentFormData[order.id]?.amount || ''}
                                                    onChange={e => setPaymentFormData(prev => ({
                                                      ...prev,
                                                      [order.id]: {
                                                        amount: parseFloat(e.target.value) || 0,
                                                        payment_mode: prev[order.id]?.payment_mode || 'cash',
                                                        reference_note: prev[order.id]?.reference_note || ''
                                                      }
                                                    }))}
                                                  />
                                                  <select
                                                    className="col-span-3 h-10 rounded-lg border-gray-200 dark:border-slate-500 bg-white dark:bg-slate-600 text-sm border px-3 focus:ring-2 focus:ring-green-500/20 focus:border-green-500 outline-none cursor-pointer text-gray-700 dark:text-gray-200"
                                                    value={paymentFormData[order.id]?.payment_mode || 'cash'}
                                                    onChange={e => setPaymentFormData(prev => ({
                                                      ...prev,
                                                      [order.id]: {
                                                        amount: prev[order.id]?.amount || 0,
                                                        payment_mode: e.target.value,
                                                        reference_note: prev[order.id]?.reference_note || ''
                                                      }
                                                    }))}
                                                  >
                                                    <option value="cash">Cash</option>
                                                    <option value="upi">UPI</option>
                                                    <option value="bank_transfer">Bank Transfer</option>
                                                    <option value="cheque">Cheque</option>
                                                  </select>
                                                  <input
                                                    type="text"
                                                    placeholder="Reference / Note"
                                                    className="col-span-4 h-10 rounded-lg border-gray-200 dark:border-slate-500 bg-white dark:bg-slate-600 text-sm px-3 border focus:ring-2 focus:ring-green-500/20 focus:border-green-500 outline-none text-gray-700 dark:text-gray-200 placeholder:text-gray-400"
                                                    value={paymentFormData[order.id]?.reference_note || ''}
                                                    onChange={e => setPaymentFormData(prev => ({
                                                      ...prev,
                                                      [order.id]: {
                                                        amount: prev[order.id]?.amount || 0,
                                                        payment_mode: prev[order.id]?.payment_mode || 'cash',
                                                        reference_note: e.target.value
                                                      }
                                                    }))}
                                                  />
                                                  <button
                                                    onClick={() => handleAddPayment(order.id)}
                                                    className="col-span-2 h-10 bg-gradient-to-r from-green-500 to-green-600 text-white rounded-lg text-sm font-semibold hover:from-green-600 hover:to-green-700 shadow-md shadow-green-500/20 transition-all flex items-center justify-center gap-1.5"
                                                  >
                                                    <CheckCircle size={14} />
                                                    Record
                                                  </button>
                                                </div>
                                              </div>
                                            ) : null}

                                            {/* History List */}
                                            <div className="space-y-2.5">
                                              {payments[order.id]?.length > 0 ? (
                                                payments[order.id].map(payment => {
                                                  const paymentAmount = (payment as any).amount_received ?? payment.amount ?? 0
                                                  const paymentStatus = (payment as any).status?.toUpperCase?.() || (payment as any).status
                                                  const isVoid = paymentStatus === 'VOID'
                                                  return (
                                                    <div key={payment.id} className={`flex justify-between items-center p-3.5 rounded-xl border transition-colors ${isVoid
                                                      ? 'bg-gradient-to-r from-gray-100 to-red-50/30 dark:from-slate-600 dark:to-red-900/20 border-gray-200 dark:border-slate-500 opacity-60 line-through'
                                                      : 'bg-gradient-to-r from-gray-50 to-green-50/30 dark:from-slate-600 dark:to-green-900/20 border-gray-100 dark:border-slate-500 hover:border-green-200 dark:hover:border-green-700'
                                                      }`}>
                                                      <div className="flex gap-3 items-center">
                                                        <div className={`w-2.5 h-2.5 rounded-full shadow-sm ${isVoid ? 'bg-gray-400' : 'bg-gradient-to-br from-green-400 to-green-600'}`}></div>
                                                        <div className="flex flex-col">
                                                          <span className="font-semibold text-gray-800 dark:text-gray-200 capitalize text-sm">{(payment as any).payment_mode || (payment as any).payment_method || 'N/A'}</span>
                                                          <span className="text-gray-500 dark:text-gray-400 text-xs">{new Date((payment as any).payment_date || payment.created_at).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}</span>
                                                        </div>
                                                      </div>
                                                      <div className={`font-bold text-base ${isVoid ? 'text-gray-400 dark:text-gray-500' : 'text-green-700 dark:text-green-400'}`}>
                                                        {isVoid && <span className="text-xs font-normal mr-1">(VOID)</span>}
                                                        {'\u20B9'}{paymentAmount.toFixed(2)}
                                                      </div>
                                                    </div>
                                                  )
                                                })
                                              ) : (
                                                <div className="text-center py-6">
                                                  <div className="w-12 h-12 mx-auto mb-2 bg-gray-100 dark:bg-slate-600 rounded-xl flex items-center justify-center">
                                                    <CreditCard size={20} className="text-gray-400 dark:text-gray-500" />
                                                  </div>
                                                  <p className="text-sm text-gray-500 dark:text-gray-400">No payments recorded</p>
                                                </div>
                                              )}
                                            </div>
                                          </div>
                                        </div>
                                      </div>
                                    </div>
                                  </td>
                                </tr>
                              )}
                            </React.Fragment>
                          )
                        })}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>

              {/* Modals Section */}
              {orders.map(order => (
                <React.Fragment key={`modals-${order.id}`}>
                  {/* Cancel Order Modal */}
                  {showCancelOrderModal[order.id] && (
                    <div style={{
                      position: 'fixed',
                      top: 0,
                      left: 0,
                      right: 0,
                      bottom: 0,
                      backgroundColor: 'rgba(0, 0, 0, 0.5)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      zIndex: 1000
                    }}>
                      <div className="bg-white p-6 rounded-lg max-w-[500px] w-[90%] shadow-xl animate-in fade-in zoom-in-95 duration-200">
                        <h2 className="text-xl font-bold mb-4 text-gray-900">Cancel Order</h2>

                        <div className="mb-4 text-sm text-gray-600">
                          <strong>Order ID:</strong> {order.id.substring(0, 8)}...
                        </div>

                        <div className="mb-4">
                          <label className="block text-sm font-medium text-gray-700 mb-1">Cancel Reason *</label>
                          <textarea
                            value={cancelOrderData[order.id]?.reason || ''}
                            onChange={(e) => {
                              setCancelOrderData(prev => ({
                                ...prev,
                                [order.id]: {
                                  reason: e.target.value
                                }
                              }))
                            }}
                            placeholder="Enter reason for cancelling this order"
                            required
                            rows={4}
                            className="w-full p-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-red-500 focus:border-red-500 text-sm outline-none"
                          />
                        </div>

                        <div className="flex justify-end gap-3 mt-6">
                          <button
                            className="px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors font-medium text-sm"
                            onClick={() => {
                              setShowCancelOrderModal(prev => ({ ...prev, [order.id]: false }))
                              setCancelOrderData(prev => ({
                                ...prev,
                                [order.id]: { reason: '' }
                              }))
                            }}
                            disabled={cancelOrderLoading[order.id]}
                          >
                            Cancel
                          </button>
                          <button
                            className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors font-medium text-sm disabled:opacity-50"
                            onClick={() => handleCancelOrder(
                              order.id,
                              cancelOrderData[order.id]?.reason || ''
                            )}
                            disabled={cancelOrderLoading[order.id] || !cancelOrderData[order.id]?.reason.trim()}
                          >
                            {cancelOrderLoading[order.id] ? 'Cancelling...' : 'Confirm Cancel'}
                          </button>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Delete Order Modal - Superadmin Only */}
                  {showDeleteOrderModal[order.id] && isSuperadmin && (
                    <div style={{
                      position: 'fixed',
                      top: 0,
                      left: 0,
                      right: 0,
                      bottom: 0,
                      backgroundColor: 'rgba(0, 0, 0, 0.6)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      zIndex: 1000
                    }}>
                      <div className="bg-white p-6 rounded-lg max-w-[500px] w-[90%] shadow-xl animate-in fade-in zoom-in-95 duration-200">
                        <div className="flex items-center gap-3 mb-4">
                          <div className="w-10 h-10 rounded-full bg-red-100 flex items-center justify-center">
                            <Trash2 className="text-red-600" size={20} />
                          </div>
                          <h2 className="text-xl font-bold text-gray-900">Delete Order</h2>
                        </div>

                        <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg">
                          <p className="text-sm text-red-800 font-medium">⚠️ Warning: This action cannot be undone!</p>
                          <p className="text-xs text-red-600 mt-1">This will permanently delete the order and all associated items, payments, and dispatches from the database.</p>
                        </div>

                        <div className="mb-4 text-sm text-gray-600 flex flex-col gap-1">
                          <div><strong>Order ID:</strong> {order.id.substring(0, 8)}...</div>
                          <div><strong>Customer:</strong> {(order as any).customer_name || 'N/A'}</div>
                          <div><strong>Items:</strong> {order.order_items?.length || 0}</div>
                        </div>

                        <div className="mb-4">
                          <label className="block text-sm font-medium text-gray-700 mb-1">Reason for Deletion *</label>
                          <textarea
                            value={deleteOrderData[order.id]?.reason || ''}
                            onChange={(e) => {
                              setDeleteOrderData(prev => ({
                                ...prev,
                                [order.id]: {
                                  reason: e.target.value
                                }
                              }))
                            }}
                            placeholder="Enter detailed reason for deleting this order (required)"
                            required
                            rows={4}
                            className="w-full p-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-red-500 focus:border-red-500 text-sm outline-none"
                          />
                        </div>

                        <div className="flex justify-end gap-3 mt-6">
                          <button
                            className="px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors font-medium text-sm"
                            onClick={() => {
                              setShowDeleteOrderModal(prev => ({ ...prev, [order.id]: false }))
                              setDeleteOrderData(prev => ({
                                ...prev,
                                [order.id]: { reason: '' }
                              }))
                            }}
                            disabled={deleteOrderLoading[order.id]}
                          >
                            Cancel
                          </button>
                          <button
                            className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors font-medium text-sm disabled:opacity-50 flex items-center gap-2"
                            onClick={() => handleDeleteOrder(
                              order.id,
                              deleteOrderData[order.id]?.reason || ''
                            )}
                            disabled={deleteOrderLoading[order.id] || !deleteOrderData[order.id]?.reason.trim()}
                          >
                            {deleteOrderLoading[order.id] ? (
                              <>
                                <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                                Deleting...
                              </>
                            ) : (
                              <>
                                <Trash2 size={16} />
                                Permanently Delete
                              </>
                            )}
                          </button>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Reverse Dispatch Modal */}
                  {showReverseDispatchModal[order.id] && (
                    <div style={{
                      position: 'fixed',
                      top: 0,
                      left: 0,
                      right: 0,
                      bottom: 0,
                      backgroundColor: 'rgba(0, 0, 0, 0.5)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      zIndex: 1000
                    }}>
                      <div className="bg-white p-6 rounded-lg max-w-[600px] w-[90%] maxHeight-[80vh] overflow-auto shadow-xl animate-in fade-in zoom-in-95 duration-200">
                        <h2 className="text-xl font-bold mb-4 text-gray-900">Reverse Dispatch</h2>

                        {dispatches[order.id] ? (
                          dispatches[order.id].length > 0 ? (
                            (() => {
                              const nonReversedDispatches = dispatches[order.id].filter(d => !d.is_reversed)
                              return nonReversedDispatches.length > 0 ? (
                                <div>
                                  <h3 className="font-semibold text-gray-700 mb-3">Dispatch Records:</h3>
                                  <div className="border rounded-lg overflow-hidden mb-5">
                                    <table className="w-full text-sm text-left">
                                      <thead className="bg-gray-50 text-gray-500">
                                        <tr>
                                          <th className="px-3 py-2">ID</th>
                                          <th className="px-3 py-2">Product</th>
                                          <th className="px-3 py-2">Qty</th>
                                          <th className="px-3 py-2">Action</th>
                                        </tr>
                                      </thead>
                                      <tbody className="divide-y divide-gray-100">
                                        {dispatches[order.id].map((dispatch) => (
                                          !dispatch.is_reversed && (
                                            <tr key={dispatch.id} className={reverseDispatchData[order.id]?.dispatchId === dispatch.id ? 'bg-blue-50' : ''}>
                                              <td className="px-3 py-2 text-gray-600 font-mono text-xs">{dispatch.id.substring(0, 8)}...</td>
                                              <td className="px-3 py-2 text-gray-900">{inventoryItemsMap[dispatch.inventory_item_id] || dispatch.inventory_item_id.substring(0, 8)}</td>
                                              <td className="px-3 py-2 text-gray-900">{dispatch.quantity}</td>
                                              <td className="px-3 py-2">
                                                <button
                                                  className={`px-2 py-1 rounded text-xs font-medium border transition-colors ${reverseDispatchData[order.id]?.dispatchId === dispatch.id
                                                    ? 'bg-blue-600 text-white border-blue-600'
                                                    : 'bg-white text-gray-700 border-gray-300 hover:bg-gray-50'
                                                    }`}
                                                  onClick={() => {
                                                    setReverseDispatchData(prev => ({
                                                      ...prev,
                                                      [order.id]: {
                                                        dispatchId: dispatch.id,
                                                        reason: prev[order.id]?.reason || ''
                                                      }
                                                    }))
                                                  }}
                                                >
                                                  {reverseDispatchData[order.id]?.dispatchId === dispatch.id ? 'Selected' : 'Select'}
                                                </button>
                                              </td>
                                            </tr>
                                          )
                                        ))}
                                      </tbody>
                                    </table>
                                  </div>

                                  {reverseDispatchData[order.id]?.dispatchId && (
                                    <div className="bg-gray-50 p-4 rounded-lg border border-gray-200">
                                      <div className="mb-3">
                                        <label className="block text-sm font-medium text-gray-700 mb-1">Reason for Reversal *</label>
                                        <textarea
                                          value={reverseDispatchData[order.id]?.reason || ''}
                                          onChange={(e) => {
                                            setReverseDispatchData(prev => ({
                                              ...prev,
                                              [order.id]: {
                                                ...prev[order.id],
                                                reason: e.target.value
                                              }
                                            }))
                                          }}
                                          placeholder="Enter reason for reversing this dispatch"
                                          required
                                          rows={2}
                                          className="w-full p-2 border border-gray-300 rounded-sm text-sm"
                                        />
                                      </div>
                                      <div className="flex gap-2">
                                        <button
                                          className="flex-1 bg-primary-600 text-white py-2 rounded text-sm font-medium hover:bg-primary-700 disabled:opacity-50"
                                          onClick={() => handleReverseDispatch(
                                            order.id,
                                            reverseDispatchData[order.id].dispatchId,
                                            reverseDispatchData[order.id].reason
                                          )}
                                          disabled={reverseDispatchLoading[order.id] || !reverseDispatchData[order.id]?.reason.trim()}
                                        >
                                          {reverseDispatchLoading[order.id] ? 'Reversing...' : 'Confirm Reversal'}
                                        </button>
                                      </div>
                                    </div>
                                  )}

                                  {!reverseDispatchData[order.id]?.dispatchId && (
                                    <p className="text-gray-500 text-sm italic">
                                      Select a dispatch record above to reverse it.
                                    </p>
                                  )}
                                </div>
                              ) : (
                                <div className="text-center py-4">
                                  <p className="text-gray-500 italic mb-4">All dispatches for this order have already been reversed.</p>
                                  <button
                                    className="px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 text-sm font-medium"
                                    onClick={() => setShowReverseDispatchModal(prev => ({ ...prev, [order.id]: false }))}
                                  >
                                    Close
                                  </button>
                                </div>
                              )
                            })()
                          ) : (
                            <div className="text-center py-4">
                              <p className="text-gray-500 italic mb-4">No dispatch records found for this order.</p>
                              <button
                                className="px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 text-sm font-medium"
                                onClick={() => setShowReverseDispatchModal(prev => ({ ...prev, [order.id]: false }))}
                              >
                                Close
                              </button>
                            </div>
                          )
                        ) : (
                          <div className="p-4 flex justify-center">
                            <div className="w-6 h-6 border-2 border-primary-500 border-t-transparent rounded-full animate-spin"></div>
                          </div>
                        )}

                        <button
                          onClick={() => setShowReverseDispatchModal(prev => ({ ...prev, [order.id]: false }))}
                          className="absolute top-4 right-4 text-gray-400 hover:text-gray-600"
                        >
                          <X size={20} />
                        </button>
                      </div>
                    </div>
                  )}
                </React.Fragment>
              ))}
            </>
          )}

          {/* ═══ Tab: Recycle Bin ═══ */}
          {activeTab === 'recyclebin' && isSuperadmin && (
            <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-lg border border-gray-200/60 dark:border-slate-700 overflow-hidden">
              {/* Recycle Bin Header */}
              <div className="px-6 py-5 border-b border-gray-200 dark:border-slate-700 bg-gradient-to-r from-red-50 via-white to-red-50 dark:from-red-900/10 dark:via-slate-800 dark:to-red-900/10">
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                  <div className="flex items-center gap-3">
                    <div className="p-2.5 bg-gradient-to-br from-red-500 to-red-600 rounded-xl shadow-lg shadow-red-500/20">
                      <Trash2 className="text-white" size={20} />
                    </div>
                    <div>
                      <h2 className="text-lg font-bold text-gray-900 dark:text-white">Recycle Bin</h2>
                      <p className="text-xs text-gray-500 dark:text-gray-400">Soft-deleted orders — restore or permanently delete</p>
                    </div>
                  </div>
                  <div className="flex flex-wrap items-center gap-3 w-full sm:w-auto">
                    <div className="relative w-full sm:w-auto">
                      <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
                      <input
                        type="text"
                        placeholder="Search deleted orders..."
                        value={deletedOrderSearchFilter}
                        onChange={(e) => setDeletedOrderSearchFilter(e.target.value)}
                        className="w-full sm:w-72 h-10 pl-10 pr-4 bg-white dark:bg-slate-700 border border-gray-200 dark:border-slate-600 rounded-xl text-sm text-gray-700 dark:text-gray-200 placeholder:text-gray-400 focus:ring-2 focus:ring-red-500/20 focus:border-red-500 transition-all outline-none shadow-sm"
                      />
                    </div>
                    <div className="flex items-center gap-2 px-3 py-2 bg-gradient-to-r from-red-50 to-orange-50 dark:from-red-900/30 dark:to-orange-900/30 rounded-xl border border-red-100 dark:border-red-800">
                      <div className="w-2 h-2 rounded-full bg-red-500 animate-pulse"></div>
                      <span className="text-sm font-semibold text-red-700 dark:text-red-300">{filteredDeletedOrders.length}</span>
                      <span className="text-xs text-red-600 dark:text-red-400">Deleted</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Recycle Bin Content */}
              {softDeleteConfigured === false ? (
                <div className="p-10 text-center">
                  <div className="w-20 h-20 mx-auto mb-4 bg-gradient-to-br from-amber-100 to-amber-200 dark:from-amber-900/30 dark:to-amber-900/20 rounded-2xl flex items-center justify-center">
                    <AlertTriangle className="text-amber-500" size={36} />
                  </div>
                  <h3 className="text-lg font-semibold text-gray-700 dark:text-gray-300 mb-2">Database Setup Required</h3>
                  <p className="text-sm text-gray-500 dark:text-gray-400 mb-4 max-w-md mx-auto">
                    The Recycle Bin feature requires a <code className="px-1.5 py-0.5 bg-gray-100 dark:bg-slate-700 rounded text-xs font-mono">deleted_at</code> column in the orders table.
                  </p>
                  <div className="max-w-lg mx-auto text-left bg-gray-900 dark:bg-slate-900 rounded-xl p-4 border border-gray-700">
                    <p className="text-xs text-gray-400 mb-2 font-medium">Run this SQL in Supabase SQL Editor:</p>
                    <pre className="text-sm text-green-400 font-mono whitespace-pre-wrap">
                      {`ALTER TABLE orders
  ADD COLUMN IF NOT EXISTS deleted_at
  TIMESTAMPTZ DEFAULT NULL;

CREATE INDEX IF NOT EXISTS
  idx_orders_deleted_at
  ON orders (deleted_at);`}
                    </pre>
                  </div>
                  <p className="text-xs text-gray-400 dark:text-gray-500 mt-4">After running the SQL, refresh this page to enable the Recycle Bin.</p>
                </div>
              ) : loadingDeletedOrders ? (
                <div className="p-16 text-center">
                  <Loader2 className="mx-auto mb-3 text-red-400 animate-spin" size={36} />
                  <p className="text-gray-500 dark:text-gray-400">Loading deleted orders...</p>
                </div>
              ) : filteredDeletedOrders.length === 0 ? (
                <div className="p-16 text-center">
                  <div className="w-20 h-20 mx-auto mb-4 bg-gradient-to-br from-gray-100 to-gray-200 dark:from-slate-700 dark:to-slate-800 rounded-2xl flex items-center justify-center">
                    <Trash2 className="text-gray-400 dark:text-gray-500" size={36} />
                  </div>
                  <h3 className="text-lg font-semibold text-gray-700 dark:text-gray-300 mb-1">Recycle Bin is empty</h3>
                  <p className="text-sm text-gray-500 dark:text-gray-400">Deleted orders will appear here for recovery or permanent removal</p>
                </div>
              ) : (
                <>
                  {/* Info Banner */}
                  <div className="mx-6 mt-4 p-3 bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800 rounded-lg flex items-start gap-2">
                    <AlertTriangle className="text-amber-500 shrink-0 mt-0.5" size={16} />
                    <p className="text-xs text-amber-700 dark:text-amber-300">
                      <strong>Warning:</strong> Permanently deleting an order removes it and all related records (items, invoices, payments, dispatches) irreversibly from the database.
                    </p>
                  </div>

                  {/* Mobile Card View */}
                  <div className="lg:hidden space-y-4 p-4">
                    {filteredDeletedOrders.map((order) => (
                      <div key={order.id} className="bg-white dark:bg-slate-800 rounded-xl p-4 border border-red-200 dark:border-red-800/40 shadow-sm">
                        <div className="flex justify-between items-start mb-3">
                          <div>
                            <h3 className="font-bold text-gray-900 dark:text-white">{order.order_number || order.id.slice(0, 8)}</h3>
                            <span className="text-xs text-gray-500 dark:text-gray-400">
                              Deleted {order.deleted_at ? new Date(order.deleted_at).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' }) : '—'}
                            </span>
                          </div>
                          <span className="px-2.5 py-0.5 rounded-full text-[10px] uppercase font-bold border bg-red-100 text-red-700 border-red-200 dark:bg-red-900/40 dark:text-red-300 dark:border-red-800">
                            DELETED
                          </span>
                        </div>
                        {order.deletion_reason && (
                          <div className="mb-3 p-2.5 bg-amber-50 dark:bg-amber-900/15 rounded-lg border border-amber-200 dark:border-amber-800/40">
                            <p className="text-xs text-amber-800 dark:text-amber-300">
                              <span className="font-semibold">Reason:</span> {order.deletion_reason}
                            </p>
                          </div>
                        )}
                        <div className="flex justify-between items-center mb-4 p-3 bg-gray-50 dark:bg-slate-700/50 rounded-lg">
                          <div className="flex items-center gap-3">
                            <div className="w-8 h-8 rounded-full bg-gradient-to-br from-gray-400 to-gray-500 flex items-center justify-center text-white font-bold text-xs">
                              {(order.customer_name || 'G').charAt(0).toUpperCase()}
                            </div>
                            <p className="font-semibold text-gray-900 dark:text-white text-sm">{order.customer_name || 'Guest'}</p>
                          </div>
                          <p className="font-bold text-gray-900 dark:text-white">{'\u20B9'}{(order.total_amount ?? 0).toFixed(2)}</p>
                        </div>
                        <div className="flex gap-2">
                          <button
                            onClick={() => handleRestoreOrder(order.id)}
                            disabled={restoringOrder[order.id]}
                            className="flex-1 flex items-center justify-center gap-1.5 px-3 py-2 bg-green-50 dark:bg-green-900/20 text-green-700 dark:text-green-400 border border-green-200 dark:border-green-800 rounded-lg text-xs font-semibold hover:bg-green-100 dark:hover:bg-green-900/40 transition-colors disabled:opacity-50"
                          >
                            {restoringOrder[order.id] ? <Loader2 size={14} className="animate-spin" /> : <Undo2 size={14} />}
                            Restore
                          </button>
                          <button
                            onClick={() => setShowPermanentDeleteModal(prev => ({ ...prev, [order.id]: true }))}
                            disabled={permanentDeleteLoading[order.id]}
                            className="flex-1 flex items-center justify-center gap-1.5 px-3 py-2 bg-red-50 dark:bg-red-900/20 text-red-700 dark:text-red-400 border border-red-200 dark:border-red-800 rounded-lg text-xs font-semibold hover:bg-red-100 dark:hover:bg-red-900/40 transition-colors disabled:opacity-50"
                          >
                            <Trash2 size={14} />
                            Delete Permanently
                          </button>
                        </div>

                        {/* Permanent Delete Confirmation Modal */}
                        {showPermanentDeleteModal[order.id] && (
                          <div className="fixed inset-0 bg-gray-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4 animate-in fade-in duration-200">
                            <div className="bg-white dark:bg-slate-800 rounded-xl shadow-2xl w-full max-w-md overflow-hidden animate-in zoom-in-95 duration-200 border-2 border-red-300 dark:border-red-700">
                              <div className="px-6 py-4 border-b border-red-200 dark:border-red-800 bg-gradient-to-r from-red-50 to-red-100 dark:from-red-900/30 dark:to-red-900/20 flex items-center gap-3">
                                <div className="p-2 bg-red-100 dark:bg-red-900/40 rounded-lg">
                                  <AlertTriangle className="text-red-600 dark:text-red-400" size={20} />
                                </div>
                                <div>
                                  <h3 className="text-lg font-bold text-red-800 dark:text-red-300">Permanent Deletion</h3>
                                  <p className="text-xs text-red-600 dark:text-red-400">This action cannot be undone</p>
                                </div>
                              </div>
                              <div className="p-6">
                                <p className="text-sm text-gray-700 dark:text-gray-300 mb-3">
                                  You are about to <strong className="text-red-600">permanently delete</strong> order <strong>{order.order_number || order.id.slice(0, 8)}</strong> and all associated records:
                                </p>
                                <ul className="text-xs text-gray-500 dark:text-gray-400 space-y-1 mb-4 pl-4 list-disc">
                                  <li>Order items</li>
                                  <li>Invoices and invoice items</li>
                                  <li>Payments</li>
                                  <li>Dispatch records</li>
                                </ul>
                                <div className="p-3 bg-red-50 dark:bg-red-900/20 rounded-lg border border-red-200 dark:border-red-800">
                                  <p className="text-xs text-red-700 dark:text-red-300 font-semibold flex items-center gap-1.5">
                                    <AlertTriangle size={14} />
                                    This data will be removed from the database permanently.
                                  </p>
                                </div>
                              </div>
                              <div className="px-6 py-4 bg-gray-50 dark:bg-slate-800/50 border-t border-gray-200 dark:border-slate-700 flex gap-3 justify-end">
                                <button
                                  onClick={() => setShowPermanentDeleteModal(prev => ({ ...prev, [order.id]: false }))}
                                  className="px-4 py-2.5 text-sm font-medium text-gray-700 dark:text-gray-300 bg-white dark:bg-slate-700 border border-gray-300 dark:border-slate-600 rounded-lg hover:bg-gray-50 dark:hover:bg-slate-600 transition-colors"
                                >
                                  Cancel
                                </button>
                                <button
                                  onClick={() => handlePermanentDeleteOrder(order.id)}
                                  disabled={permanentDeleteLoading[order.id]}
                                  className="px-4 py-2.5 text-sm font-bold text-white bg-gradient-to-r from-red-600 to-red-700 rounded-lg hover:from-red-700 hover:to-red-800 transition-all shadow-lg shadow-red-500/20 disabled:opacity-50 flex items-center gap-2"
                                >
                                  {permanentDeleteLoading[order.id] ? (
                                    <><Loader2 size={16} className="animate-spin" /> Deleting...</>
                                  ) : (
                                    <><Trash2 size={16} /> Delete Permanently</>
                                  )}
                                </button>
                              </div>
                            </div>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>

                  {/* Desktop Table View */}
                  <div className="hidden lg:block">
                    <table className="w-full">
                      <thead>
                        <tr className="border-b border-gray-200 dark:border-slate-700 bg-gray-50/50 dark:bg-slate-800/50">
                          <th className="px-6 py-3 text-left text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider">Order</th>
                          <th className="px-6 py-3 text-left text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider">Customer</th>
                          <th className="px-6 py-3 text-left text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider">Reason</th>
                          <th className="px-6 py-3 text-right text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider">Total</th>
                          <th className="px-6 py-3 text-left text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider">Deleted At</th>
                          <th className="px-6 py-3 text-center text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider">Actions</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-gray-100 dark:divide-slate-700">
                        {filteredDeletedOrders.map((order) => (
                          <tr key={order.id} className="hover:bg-red-50/40 dark:hover:bg-red-900/10 transition-colors">
                            <td className="px-6 py-4">
                              <div className="font-semibold text-gray-900 dark:text-white text-sm">{order.order_number || order.id.slice(0, 8)}</div>
                              <div className="text-xs text-gray-500 dark:text-gray-400">
                                Created {new Date(order.created_at).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}
                              </div>
                            </td>
                            <td className="px-6 py-4">
                              <div className="flex items-center gap-2.5">
                                <div className="w-8 h-8 rounded-full bg-gradient-to-br from-gray-400 to-gray-500 flex items-center justify-center text-white font-bold text-xs shadow-sm">
                                  {(order.customer_name || 'G').charAt(0).toUpperCase()}
                                </div>
                                <div>
                                  <p className="font-medium text-gray-900 dark:text-white text-sm">{order.customer_name || 'Guest'}</p>
                                </div>
                              </div>
                            </td>
                            <td className="px-6 py-4">
                              {order.deletion_reason ? (
                                <span className="text-sm text-gray-700 dark:text-gray-300 line-clamp-2">{order.deletion_reason}</span>
                              ) : (
                                <span className="text-xs text-gray-400 dark:text-gray-500 italic">No reason provided</span>
                              )}
                            </td>
                            <td className="px-6 py-4 text-right">
                              <span className="font-bold text-gray-900 dark:text-white">{'\u20B9'}{(order.total_amount ?? 0).toFixed(2)}</span>
                            </td>
                            <td className="px-6 py-4">
                              <span className="text-xs text-gray-500 dark:text-gray-400">
                                {order.deleted_at ? new Date(order.deleted_at).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' }) : '—'}
                              </span>
                            </td>
                            <td className="px-6 py-4">
                              <div className="flex items-center justify-center gap-2">
                                <button
                                  onClick={() => handleRestoreOrder(order.id)}
                                  disabled={restoringOrder[order.id]}
                                  title="Restore order"
                                  className="flex items-center gap-1.5 px-3 py-1.5 bg-green-50 dark:bg-green-900/20 text-green-700 dark:text-green-400 border border-green-200 dark:border-green-800 rounded-lg text-xs font-semibold hover:bg-green-100 dark:hover:bg-green-900/40 transition-colors disabled:opacity-50"
                                >
                                  {restoringOrder[order.id] ? <Loader2 size={14} className="animate-spin" /> : <Undo2 size={14} />}
                                  Restore
                                </button>
                                <button
                                  onClick={() => setShowPermanentDeleteModal(prev => ({ ...prev, [order.id]: true }))}
                                  disabled={permanentDeleteLoading[order.id]}
                                  title="Delete permanently"
                                  className="flex items-center gap-1.5 px-3 py-1.5 bg-red-50 dark:bg-red-900/20 text-red-700 dark:text-red-400 border border-red-200 dark:border-red-800 rounded-lg text-xs font-semibold hover:bg-red-100 dark:hover:bg-red-900/40 transition-colors disabled:opacity-50"
                                >
                                  <Trash2 size={14} />
                                  Delete
                                </button>
                              </div>

                              {/* Permanent Delete Confirmation Modal */}
                              {showPermanentDeleteModal[order.id] && (
                                <div className="fixed inset-0 bg-gray-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4 animate-in fade-in duration-200">
                                  <div className="bg-white dark:bg-slate-800 rounded-xl shadow-2xl w-full max-w-md overflow-hidden animate-in zoom-in-95 duration-200 border-2 border-red-300 dark:border-red-700">
                                    <div className="px-6 py-4 border-b border-red-200 dark:border-red-800 bg-gradient-to-r from-red-50 to-red-100 dark:from-red-900/30 dark:to-red-900/20 flex items-center gap-3">
                                      <div className="p-2 bg-red-100 dark:bg-red-900/40 rounded-lg">
                                        <AlertTriangle className="text-red-600 dark:text-red-400" size={20} />
                                      </div>
                                      <div>
                                        <h3 className="text-lg font-bold text-red-800 dark:text-red-300">Permanent Deletion</h3>
                                        <p className="text-xs text-red-600 dark:text-red-400">This action cannot be undone</p>
                                      </div>
                                    </div>
                                    <div className="p-6">
                                      <p className="text-sm text-gray-700 dark:text-gray-300 mb-3">
                                        You are about to <strong className="text-red-600">permanently delete</strong> order <strong>{order.order_number || order.id.slice(0, 8)}</strong> and all associated records:
                                      </p>
                                      <ul className="text-xs text-gray-500 dark:text-gray-400 space-y-1 mb-4 pl-4 list-disc">
                                        <li>Order items</li>
                                        <li>Invoices and invoice items</li>
                                        <li>Payments</li>
                                        <li>Dispatch records</li>
                                      </ul>
                                      <div className="p-3 bg-red-50 dark:bg-red-900/20 rounded-lg border border-red-200 dark:border-red-800">
                                        <p className="text-xs text-red-700 dark:text-red-300 font-semibold flex items-center gap-1.5">
                                          <AlertTriangle size={14} />
                                          This data will be removed from the database permanently.
                                        </p>
                                      </div>
                                    </div>
                                    <div className="px-6 py-4 bg-gray-50 dark:bg-slate-800/50 border-t border-gray-200 dark:border-slate-700 flex gap-3 justify-end">
                                      <button
                                        onClick={() => setShowPermanentDeleteModal(prev => ({ ...prev, [order.id]: false }))}
                                        className="px-4 py-2.5 text-sm font-medium text-gray-700 dark:text-gray-300 bg-white dark:bg-slate-700 border border-gray-300 dark:border-slate-600 rounded-lg hover:bg-gray-50 dark:hover:bg-slate-600 transition-colors"
                                      >
                                        Cancel
                                      </button>
                                      <button
                                        onClick={() => handlePermanentDeleteOrder(order.id)}
                                        disabled={permanentDeleteLoading[order.id]}
                                        className="px-4 py-2.5 text-sm font-bold text-white bg-gradient-to-r from-red-600 to-red-700 rounded-lg hover:from-red-700 hover:to-red-800 transition-all shadow-lg shadow-red-500/20 disabled:opacity-50 flex items-center gap-2"
                                      >
                                        {permanentDeleteLoading[order.id] ? (
                                          <><Loader2 size={16} className="animate-spin" /> Deleting...</>
                                        ) : (
                                          <><Trash2 size={16} /> Delete Permanently</>
                                        )}
                                      </button>
                                    </div>
                                  </div>
                                </div>
                              )}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </>
              )}
            </div>
          )}

        </main>
      </div >
    </div >
  )
}
