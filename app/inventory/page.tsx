'use client'

/**
 * Inventory Management Page
 * 
 * RLS Testing:
 * - Superadmin: Can view all inventory and perform full CRUD (test only)
 * - Operations Admin: Can view inventory and insert/update (test only)
 * - Finance Admin: Can view inventory (read-only)
 * - MIS Admin: Can view inventory (read-only)
 * - Read-only Admin: Can view inventory (read-only)
 * 
 * Features:
 * - Category-based filtering
 * - Product-based stock adjustment
 * - Grouped display by category
 * - Hide legacy/unmapped items by default
 */

import { useEffect, useState, useCallback, useRef, useMemo } from 'react'
import { useRouter } from 'next/navigation'
import { useAuth, isSupabaseConfigured, signOut } from '@/lib/auth'
import { ModernLoader } from '../components/ModernLoader'

import { supabase } from '@/lib/supabase'
import {
  fetchProductCategories,
  fetchProducts,
  fetchInventoryItems,
  buildInventoryBySkuMap,
  buildInventoryIdBySkuMap,
  getOrCreateInventoryItemBySku,
  getProductConversions,
  fetchAvailableUOMsForProduct,
  getChainedConversionToPcs,
  type ProductCategory,
  type Product,
  type InventoryItem
} from '@/lib/product-data'
import { Sidebar } from '../components/dashboard/Sidebar'
import { Header } from '../components/dashboard/Header'
import {
  Package,
  Plus,
  Search,
  Filter,
  AlertCircle,
  CheckCircle,
  X,
  ChevronDown,
  ChevronUp,
  Ban,
  Trash2,
  CheckSquare,
  Layers,
  ArrowRight
} from 'lucide-react'

interface InventoryWithProduct extends InventoryItem {
  product?: Product
  category?: ProductCategory
}

export default function InventoryPage() {
  const { user, profile, loading: authLoading, error: authError } = useAuth()

  const router = useRouter()
  const [inventory, setInventory] = useState<InventoryWithProduct[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState<string | null>(null)

  // Mobile sidebar state
  const [isSidebarOpen, setIsSidebarOpen] = useState(false)

  // Catalog data
  const [categories, setCategories] = useState<ProductCategory[]>([])
  const [products, setProducts] = useState<Product[]>([])
  const [inventoryItems, setInventoryItems] = useState<InventoryItem[]>([])
  const [inventoryBySku, setInventoryBySku] = useState<Record<string, number>>({})
  const [inventoryIdBySku, setInventoryIdBySku] = useState<Record<string, string>>({})
  const [catalogLoaded, setCatalogLoaded] = useState(false)

  // UOM conversions cache
  const [uomConversions, setUomConversions] = useState<Record<string, Record<string, number>>>({}) // product_id -> uom_factors (UOM code -> factor to PCS)

  // Filters
  const [selectedCategoryId, setSelectedCategoryId] = useState<string>('')
  const [showLegacyItems, setShowLegacyItems] = useState(false)
  const [productSearchFilter, setProductSearchFilter] = useState('')


  // Display UOM preference per category - how to show quantities in the list
  const [categoryDisplayUom, setCategoryDisplayUom] = useState<Record<string, string>>({})


  // Stock adjustment form - Multi-product selection
  const [showStockForm, setShowStockForm] = useState(false)
  const [currentCategoryId, setCurrentCategoryId] = useState('')
  const [selectedProductsForAdjustment, setSelectedProductsForAdjustment] = useState<Array<{
    product_id: string;
    product_sku: string;
    product_name: string;
    current_stock: number;
    adjustment_type: 'set' | 'add' | 'subtract';
    quantity: number | string;
    uom: string;
    availableUoms: string[];
    conversionFactor: number; // How many base units (PCS) per selected UOM
  }>>([])
  const [adjustingStock, setAdjustingStock] = useState(false)
  const [productSearchInForm, setProductSearchInForm] = useState('')
  const [bulkQuantity, setBulkQuantity] = useState<number | string>('')  // For quick add all

  // Expanded categories
  const [expandedCategories, setExpandedCategories] = useState<Record<string, boolean>>({})

  // Refs - use refs to avoid dependency issues
  const fetchingRef = useRef(false)
  const mountedRef = useRef(true)
  const conversionsFetchingRef = useRef(false)
  const fetchedProductIdsRef = useRef<Set<string>>(new Set())
  const conversionsCacheRef = useRef<Record<string, { data?: Record<string, number>; loading?: boolean }>>({})
  const productsRef = useRef<Product[]>([])
  const categoriesRef = useRef<ProductCategory[]>([])
  const catalogLoadedRef = useRef(false)
  const initialFetchDoneRef = useRef(false)

  // Keep refs in sync with state
  useEffect(() => {
    productsRef.current = products
    categoriesRef.current = categories
    catalogLoadedRef.current = catalogLoaded
  }, [products, categories, catalogLoaded])

  // Memoize role checks
  const canModifyInventory = useMemo(() =>
    profile?.role === 'operations_admin' || profile?.role === 'superadmin',
    [profile?.role]
  )

  const canViewInventory = useMemo(() =>
    profile?.role === 'superadmin' ||
    profile?.role === 'operations_admin' ||
    profile?.role === 'finance_admin' ||
    profile?.role === 'mis_admin' ||
    profile?.role === 'readonly_admin',
    [profile?.role]
  )

  // Sign out handler
  const handleSignOut = async () => {
    await signOut()
    router.push('/login')
  }

  // Toggle category expansion
  const toggleCategory = (categoryId: string) => {
    setExpandedCategories(prev => ({
      ...prev,
      [categoryId]: prev[categoryId] !== false ? false : true
    }))
  }

  // Fetch conversions for a product (with error handling and loading state)
  const fetchConversionsForProduct = useCallback(async (productId: string) => {
    if (!productId || !mountedRef.current) return {}

    // Check ref cache first
    const cached = conversionsCacheRef.current[productId]
    if (cached?.data) {
      return cached.data
    }

    // If already loading, return empty to prevent duplicate requests
    if (cached?.loading) {
      return {}
    }


    // Mark as loading in ref only (avoid state updates during render)
    conversionsCacheRef.current[productId] = { loading: true }

    try {
      const result = await getProductConversions(productId)
      if (mountedRef.current) {
        conversionsCacheRef.current[productId] = { data: result }
        setUomConversions(prev => ({ ...prev, [productId]: result }))
      }
      return result
    } catch (err) {
      if (mountedRef.current) {
        const emptyResult = {}
        conversionsCacheRef.current[productId] = { data: emptyResult }
      }
      return {}
    }
  }, [])

  // Fetch product catalog - stable reference
  const fetchProductCatalog = useCallback(async () => {
    if (!mountedRef.current || catalogLoadedRef.current) return

    try {
      const [categoriesData, productsData, inventoryData] = await Promise.all([
        fetchProductCategories(),
        fetchProducts(false),
        fetchInventoryItems()
      ])

      if (mountedRef.current) {
        setCategories(categoriesData)
        setProducts(productsData)
        setInventoryItems(inventoryData)
        setInventoryBySku(buildInventoryBySkuMap(inventoryData))
        setInventoryIdBySku(buildInventoryIdBySkuMap(inventoryData))
        setCatalogLoaded(true)
        catalogLoadedRef.current = true
        productsRef.current = productsData
        categoriesRef.current = categoriesData

        // Initialize all categories as expanded
        const expanded: Record<string, boolean> = {}
        categoriesData.forEach(cat => { expanded[cat.id] = true })
        setExpandedCategories(expanded)
      }
    } catch (err: any) {
      console.error('Error fetching product catalog:', err)
      if (mountedRef.current) {
        setError('Failed to load product catalog')
      }
    }
  }, [])

  // Fetch and process inventory - use refs to avoid recreating
  const fetchInventory = useCallback(async () => {
    if (!supabase || !user || fetchingRef.current || !catalogLoadedRef.current) return

    fetchingRef.current = true
    setLoading(true)
    setError(null)

    try {
      const { data, error: fetchError } = await supabase
        .from('inventory_items')
        .select('*')
        .order('product_name', { ascending: true })

      if (fetchError) {
        console.error('Error fetching inventory:', fetchError)
        setError(`Failed to fetch inventory: ${fetchError.message}`)
        setLoading(false)
        fetchingRef.current = false
        return
      }

      // Use refs for products and categories to avoid dependency
      const currentProducts = productsRef.current
      const currentCategories = categoriesRef.current

      // Aggregate duplicate items by SKU (or name) to prevent UI glitches
      const aggregatedItems = new Map<string, any>()

        ; (data || []).forEach((item: any) => {
          const key = item.sku || item.product_name
          if (aggregatedItems.has(key)) {
            const existing = aggregatedItems.get(key)
            existing.quantity += item.quantity

            // Keep the latest timestamp
            const existingDate = new Date(existing.updated_at || existing.created_at || 0)
            const newDate = new Date(item.updated_at || item.created_at || 0)
            if (newDate > existingDate) {
              existing.updated_at = item.updated_at || item.created_at
            }
          } else {
            aggregatedItems.set(key, { ...item })
          }
        })

      const inventoryWithProducts: InventoryWithProduct[] = []
      const matchedKeys = new Set<string>()

      // 1. Add all active products (with or without existing inventory)
      currentProducts.forEach(product => {
        if (!product.is_active) return

        const key = product.sku || product.product_name
        const invItem = aggregatedItems.get(key)
        const category = product.category_id ? currentCategories.find(c => c.id === product.category_id) : undefined

        inventoryWithProducts.push({
          id: invItem?.id || `new-${product.id}`,
          product_id: product.id,
          sku: product.sku,
          product_name: product.product_name,
          quantity: invItem?.quantity || 0,
          product,
          category
        })

        matchedKeys.add(key)
      })

      // 2. Add any remaining inventory items (legacy/unmapped)
      for (const [key, item] of Array.from(aggregatedItems.entries())) {
        if (!matchedKeys.has(key)) {
          const product = item.sku ? currentProducts.find(p => p.sku === item.sku) : undefined
          const category = product?.category_id ? currentCategories.find(c => c.id === product.category_id) : undefined
          inventoryWithProducts.push({
            ...item,
            product,
            category
          })
        }
      }

      if (mountedRef.current) {
        setInventory(inventoryWithProducts)
        initialFetchDoneRef.current = true
      }
    } catch (err: any) {
      console.error('Error in fetchInventory:', err)
      if (mountedRef.current) {
        setError(err.message || 'Failed to fetch inventory')
      }
    } finally {
      if (mountedRef.current) {
        setLoading(false)
      }
      fetchingRef.current = false
    }
  }, [user]) // Only depend on user, use refs for products/categories

  // Initial load effect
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

    if (!authLoading && user && profile && canViewInventory && !catalogLoadedRef.current) {
      fetchProductCatalog()
    }

    return () => {
      mountedRef.current = false
    }
  }, [user, profile, authLoading, canViewInventory, router, fetchProductCatalog])

  // Fetch inventory ONCE after catalog is loaded
  useEffect(() => {
    if (catalogLoaded && user && !initialFetchDoneRef.current && !fetchingRef.current) {
      fetchInventory()
    }
  }, [catalogLoaded, user, fetchInventory])

  // Batch fetch conversions - only once
  useEffect(() => {
    if (!catalogLoaded || !products.length || inventory.length === 0 || !mountedRef.current || conversionsFetchingRef.current) return

    const productIdsToFetch = new Set<string>()
    inventory.forEach(item => {
      if (item.product && !fetchedProductIdsRef.current.has(item.product.id)) {
        productIdsToFetch.add(item.product.id)
        fetchedProductIdsRef.current.add(item.product.id)
      }
    })

    if (productIdsToFetch.size > 0 && mountedRef.current) {
      conversionsFetchingRef.current = true

      const timeoutId = setTimeout(() => {
        if (!mountedRef.current) {
          conversionsFetchingRef.current = false
          return
        }

        const fetchPromises = Array.from(productIdsToFetch).map(productId => {
          if (mountedRef.current) {
            return fetchConversionsForProduct(productId).catch(() => { })
          }
          return Promise.resolve()
        })

        Promise.all(fetchPromises).finally(() => {
          if (mountedRef.current) {
            conversionsFetchingRef.current = false
          }
        })
      }, 500)

      return () => {
        clearTimeout(timeoutId)
        conversionsFetchingRef.current = false
      }
    }
  }, [inventory, products, catalogLoaded, fetchConversionsForProduct])

  // Filter inventory
  const filteredInventory = useMemo(() => {
    let filtered = inventory

    if (selectedCategoryId) {
      filtered = filtered.filter(item => item.category?.id === selectedCategoryId)
    }

    if (!showLegacyItems) {
      filtered = filtered.filter(item => {
        if (!item.product) return false
        return item.product.is_active === true
      })
    }

    if (productSearchFilter) {
      const searchLower = productSearchFilter.toLowerCase()
      filtered = filtered.filter(item =>
        item.product_name.toLowerCase().includes(searchLower) ||
        (item.sku && item.sku.toLowerCase().includes(searchLower)) ||
        (item.product?.product_name.toLowerCase().includes(searchLower))
      )
    }

    return filtered
  }, [inventory, selectedCategoryId, showLegacyItems, productSearchFilter])

  // Group inventory by category
  const groupedInventory = useMemo(() => {
    const grouped: Record<string, InventoryWithProduct[]> = {}
    const unmapped: InventoryWithProduct[] = []

    filteredInventory.forEach(item => {
      if (item.category) {
        const categoryId = item.category.id
        if (!grouped[categoryId]) {
          grouped[categoryId] = []
        }
        grouped[categoryId].push(item)
      } else {
        unmapped.push(item)
      }
    })

    return { grouped, unmapped }
  }, [filteredInventory])

  // Get products filtered by category for the form
  const categoryProducts = useMemo(() => {
    if (!currentCategoryId) return []
    let filtered = products.filter(p => p.category_id === currentCategoryId && p.is_active)

    // Apply search filter
    if (productSearchInForm) {
      const searchLower = productSearchInForm.toLowerCase()
      filtered = filtered.filter(p =>
        p.product_name.toLowerCase().includes(searchLower) ||
        p.sku.toLowerCase().includes(searchLower)
      )
    }

    // Exclude already selected products
    const selectedIds = selectedProductsForAdjustment.map(sp => sp.product_id)
    filtered = filtered.filter(p => !selectedIds.includes(p.id))

    return filtered
  }, [products, currentCategoryId, productSearchInForm, selectedProductsForAdjustment])

  // Add product to selection - default to 'add' mode with bulk quantity
  const addProductToSelection = async (productId: string) => {
    const product = products.find(p => p.id === productId)
    if (!product) return

    const currentStock = inventoryBySku[product.sku] ?? 0

    // Fetch available UOMs for this product
    const availableUoms = await fetchAvailableUOMsForProduct(product.sku)
    const defaultUom = availableUoms[0] || 'PCS'

    // Get FULL chained conversion factor to PCS (e.g., CARTON→BOX→SHEET→PCS = 1000)
    let conversionFactor = 1
    if (defaultUom !== 'PCS') {
      conversionFactor = await getChainedConversionToPcs(product.id, defaultUom)
    }

    setSelectedProductsForAdjustment(prev => [
      ...prev,
      {
        product_id: product.id,
        product_sku: product.sku,
        product_name: product.product_name,
        current_stock: currentStock,
        adjustment_type: 'add',  // Default to 'add' for easier stock additions
        quantity: bulkQuantity || 0,  // Use bulk quantity if set
        uom: defaultUom,
        availableUoms: availableUoms,
        conversionFactor: conversionFactor
      }
    ])
  }

  // Update UOM for a product and recalculate conversion factor, and convert existing quantity
  const updateProductUom = async (productId: string, newUom: string) => {
    const item = selectedProductsForAdjustment.find(p => p.product_id === productId)
    if (!item) return

    let conversionFactor = 1
    if (newUom !== 'PCS') {
      conversionFactor = await getChainedConversionToPcs(item.product_id, newUom)
    }

    // Convert existing input quantity to new UOM
    const currentQtyVal = typeof item.quantity === 'string' ? parseFloat(item.quantity) : item.quantity
    let newQuantityVal: number | string = item.quantity

    if (!isNaN(currentQtyVal) && currentQtyVal !== 0 && conversionFactor > 0 && item.conversionFactor > 0) {
      // Calculate total PCS
      const pcsQuantity = currentQtyVal * item.conversionFactor
      // Convert to new UOM
      const convertedQuantity = pcsQuantity / conversionFactor

      // Preserve precision (up to 4 decimals) to avoid losing small values
      newQuantityVal = Number.isInteger(convertedQuantity)
        ? convertedQuantity
        : parseFloat(convertedQuantity.toFixed(4))
    }

    setSelectedProductsForAdjustment(prev => prev.map(p =>
      p.product_id === productId ? {
        ...p,
        uom: newUom,
        conversionFactor,
        quantity: newQuantityVal
      } : p
    ))
  }

  // Apply bulk quantity to all selected products
  const applyBulkQuantityToAll = () => {
    // Allow float comparison
    if (Number(bulkQuantity) <= 0) return
    setSelectedProductsForAdjustment(prev => prev.map(item => ({
      ...item,
      adjustment_type: 'add',
      quantity: bulkQuantity // Pass as string or number
    })))
  }

  // Set all products to same type
  const setAllToType = (type: 'set' | 'add' | 'subtract') => {
    setSelectedProductsForAdjustment(prev => prev.map(item => ({
      ...item,
      adjustment_type: type
    })))
  }

  // Remove product from selection
  const removeProductFromSelection = (productId: string) => {
    setSelectedProductsForAdjustment(prev => prev.filter(p => p.product_id !== productId))
  }

  // Update product in selection
  const updateProductInSelection = (productId: string, updates: Partial<{
    adjustment_type: 'set' | 'add' | 'subtract';
    quantity: number | string;
    uom: string;
  }>) => {
    setSelectedProductsForAdjustment(prev => prev.map(p =>
      p.product_id === productId ? { ...p, ...updates } : p
    ))
  }

  // Calculate new quantity based on adjustment type AND UOM conversion
  const calculateNewQuantity = (current: number, type: 'set' | 'add' | 'subtract', qty: number | string, conversionFactor: number = 1) => {
    // Convert input quantity to base units (PCS) using conversion factor
    const parsedQty = typeof qty === 'string' ? parseFloat(qty) : qty
    if (isNaN(parsedQty)) return current

    const baseQty = Math.round(parsedQty * conversionFactor)

    if (type === 'set') return baseQty
    if (type === 'add') return current + baseQty
    if (type === 'subtract') return Math.max(0, current - baseQty)
    return current
  }

  // Format quantity for display in selected UOM
  // Format quantity for display in selected UOM
  const formatQuantityForDisplay = (pcsQuantity: number, productId: string | undefined, displayUom: string = 'PCS'): { value: number; uom: string; formatted: string } => {
    if (!productId || displayUom === 'PCS') {
      return { value: pcsQuantity, uom: 'PCS', formatted: `${pcsQuantity}` }
    }

    const conversions = uomConversions[productId] || {}
    let conversionFactor = conversions[displayUom] || 1

    if (conversionFactor <= 0) conversionFactor = 1

    const convertedValue = pcsQuantity / conversionFactor
    const roundedValue = Math.round(convertedValue * 100) / 100 // 2 decimal places

    // Show whole number if it's exact, otherwise show decimal (e.g., 0.5, 1.5)
    // Avoid trailing zeros like 1.50 -> 1.5
    const displayValue = Number.isInteger(roundedValue) ? roundedValue.toString() : roundedValue.toFixed(2).replace(/\.?0+$/, '')

    return {
      value: roundedValue,
      uom: displayUom,
      formatted: `${displayValue}`
    }
  }

  // Get available UOMs for a category based on its products
  const getCategoryUoms = (categoryId: string): string[] => {
    const categoryProducts = products.filter(p => p.category_id === categoryId)
    const uomSet = new Set<string>(['PCS']) // PCS always available

    categoryProducts.forEach(product => {
      const conversions = uomConversions[product.id]
      if (conversions) {
        Object.keys(conversions).forEach(uom => {
          if (uom !== 'PCS') uomSet.add(uom)
        })
      }
    })

    // Check category name to add some defaults if no conversions found yet
    const category = categories.find(c => c.id === categoryId)
    const catName = category?.name?.toLowerCase() || ''

    // Define standard UOM sort order
    const priority = ['PCS', 'SHEET', 'JAR', 'BOX', 'CARTON']

    const sortedUoms = Array.from(uomSet).sort((a, b) => {
      const idxA = priority.indexOf(a)
      const idxB = priority.indexOf(b)
      if (idxA !== -1 && idxB !== -1) return idxA - idxB
      if (idxA !== -1) return -1
      if (idxB !== -1) return 1
      return a.localeCompare(b)
    })

    // If only PCS, but category suggests others, maybe we haven't loaded conversions yet?
    // But getCategoryUoms is called during render, conversions should be loading/loaded.

    return sortedUoms
  }

  // Handle bulk stock adjustment
  const handleStockAdjustment = async () => {
    if (!supabase || !canModifyInventory) {
      setError('You do not have permission to adjust stock')
      return
    }

    if (selectedProductsForAdjustment.length === 0) {
      setError('Please select at least one product to adjust')
      return
    }

    // Validate all products
    for (const item of selectedProductsForAdjustment) {
      if (Number(item.quantity) < 0) {
        setError(`Quantity for ${item.product_name} must be >= 0`)
        return
      }
    }

    setAdjustingStock(true)
    setError(null)
    setSuccess(null)

    let successCount = 0
    let errorCount = 0
    const errors: string[] = []

    try {
      for (const item of selectedProductsForAdjustment) {
        try {
          const product = products.find(p => p.id === item.product_id)
          if (!product) {
            errors.push(`Product ${item.product_name} not found`)
            errorCount++
            continue
          }

          let inventoryItemId = inventoryIdBySku[product.sku]

          if (!inventoryItemId) {
            const newInventoryId = await getOrCreateInventoryItemBySku(product.sku, product.product_name, product.id)
            if (!newInventoryId) {
              errors.push(`Failed to create inventory item for: ${product.product_name}`)
              errorCount++
              continue
            }
            inventoryItemId = newInventoryId
            setInventoryIdBySku(prev => ({ ...prev, [product.sku]: newInventoryId }))
          } else {
            const existingItem = inventoryItems.find(invItem => invItem.id === inventoryItemId)
            if (existingItem && !existingItem.product_id) {
              await supabase
                .from('inventory_items')
                .update({ product_id: product.id })
                .eq('id', inventoryItemId)
            }
          }

          const newQuantity = calculateNewQuantity(item.current_stock, item.adjustment_type, item.quantity, item.conversionFactor)

          const { error: updateError } = await supabase
            .from('inventory_items')
            .update({ quantity: newQuantity })
            .eq('id', inventoryItemId)

          if (updateError) {
            errors.push(`Failed to update ${product.product_name}: ${updateError.message}`)
            errorCount++
          } else {
            successCount++
          }
        } catch (err: any) {
          errors.push(`Error with ${item.product_name}: ${err.message}`)
          errorCount++
        }
      }

      // Show results
      if (successCount > 0 && errorCount === 0) {
        setSuccess(`Successfully updated ${successCount} product(s)`)
        // Clear selected products but keep form open for more adjustments
        setSelectedProductsForAdjustment([])
        // Don't close the form - let user continue adjusting more products
      } else if (successCount > 0 && errorCount > 0) {
        setSuccess(`Updated ${successCount} product(s). ${errorCount} failed: ${errors.join(', ')}`)
        // Clear only successful items, keep form open
        setSelectedProductsForAdjustment([])
      } else {
        setError(`Failed to update products: ${errors.join(', ')}`)
      }

      // Silent refresh - update data WITHOUT showing loading state (prevents UI shake)
      try {
        const freshInventoryData = await fetchInventoryItems()

        if (freshInventoryData && freshInventoryData.length > 0) {
          // Batch all state updates together to minimize re-renders
          const newInventoryBySku: Record<string, number> = {}
          const newInventoryIdBySku: Record<string, string> = {}

          freshInventoryData.forEach((item: any) => {
            if (item.sku) {
              newInventoryBySku[item.sku] = item.quantity ?? 0
              newInventoryIdBySku[item.sku] = item.id
            }
          })

          // Build inventory with product info (same logic as fetchInventory but without loading state)
          const currentProducts = productsRef.current
          const currentCategories = categoriesRef.current

          const aggregatedItems = new Map<string, any>()

          freshInventoryData.forEach((item: any) => {
            const key = item.sku || item.product_name
            if (aggregatedItems.has(key)) {
              const existing = aggregatedItems.get(key)
              existing.quantity += item.quantity

              const existingDate = new Date(existing.updated_at || existing.created_at || 0)
              const newDate = new Date(item.updated_at || item.created_at || 0)
              if (newDate > existingDate) {
                existing.updated_at = item.updated_at || item.created_at
              }
            } else {
              aggregatedItems.set(key, { ...item })
            }
          })

          const inventoryWithProducts: InventoryWithProduct[] = []
          const matchedKeys = new Set<string>()

          currentProducts.forEach(product => {
            if (!product.is_active) return
            const key = product.sku || product.product_name
            const invItem = aggregatedItems.get(key)
            const category = product.category_id ? currentCategories.find(c => c.id === product.category_id) : undefined

            inventoryWithProducts.push({
              id: invItem?.id || `new-${product.id}`,
              product_id: product.id,
              sku: product.sku,
              product_name: product.product_name,
              quantity: invItem?.quantity || 0,
              product,
              category
            })
            matchedKeys.add(key)
          })

          for (const [key, item] of Array.from(aggregatedItems.entries())) {
            if (!matchedKeys.has(key)) {
              const product = item.sku ? currentProducts.find(p => p.sku === item.sku) : undefined
              const category = product?.category_id ? currentCategories.find(c => c.id === product.category_id) : undefined
              inventoryWithProducts.push({
                ...item,
                product,
                category
              })
            }
          }

          // Update all states at once (React batches these automatically in v18+)
          setInventoryBySku(newInventoryBySku)
          setInventoryIdBySku(newInventoryIdBySku)
          setInventoryItems(freshInventoryData)
          setInventory(inventoryWithProducts)
        }
      } catch (refreshErr) {
        console.error('Silent refresh failed:', refreshErr)
        // Don't show error - the stock was already updated successfully
      }
    } catch (err: any) {
      console.error('Error in handleStockAdjustment:', err)
      setError(err.message || 'Failed to adjust stock')
    } finally {
      setAdjustingStock(false)
    }
  }

  // Loading and error states with professional styling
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

  if (authLoading || loading || !catalogLoaded) {
    return <ModernLoader label="Loading inventory..." />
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

  if (!user || !canViewInventory) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 p-4">
        <div className="max-w-md w-full bg-white rounded-xl shadow-lg p-8 text-center">
          <div className="w-16 h-16 bg-yellow-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <Ban className="text-yellow-600" size={32} />
          </div>
          <h1 className="text-xl font-bold text-gray-900 mb-2">Access Denied</h1>
          <p className="text-gray-500 mb-6">You do not have permission to view inventory.</p>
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

        <main className="p-6 md:p-8">
          {/* Page Header */}
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-6">
            <div>
              <h1 className="text-2xl md:text-3xl font-bold text-gray-900 flex items-center gap-3">
                <Package className="text-primary-600" size={28} />
                Inventory Management
              </h1>
              <p className="text-gray-500 mt-1">
                {canModifyInventory ? 'Manage stock levels and inventory' : 'View inventory levels (read-only)'}
              </p>
            </div>
            <div className="flex gap-3">
              {canModifyInventory && (
                <button
                  onClick={() => setShowStockForm(!showStockForm)}
                  className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-lg font-medium transition-colors ${showStockForm
                    ? 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                    : 'bg-primary-600 text-white hover:bg-primary-700'
                    }`}
                >
                  {showStockForm ? (
                    <>
                      <X size={18} />
                      Cancel
                    </>
                  ) : (
                    <>
                      <Plus size={18} />
                      Adjust Stock
                    </>
                  )}
                </button>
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

          {/* Stock Adjustment Form - Multi-Product Selection */}
          {showStockForm && canModifyInventory && (
            <div className="bg-white rounded-xl border border-gray-200 shadow-sm mb-6 overflow-hidden">
              {/* Header */}
              <div className="bg-gradient-to-r from-primary-600 to-primary-700 px-6 py-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <Layers className="text-white" size={24} />
                    <div>
                      <h2 className="text-lg font-semibold text-white">Bulk Stock Adjustment</h2>
                      <p className="text-primary-100 text-sm">Select multiple products to update inventory</p>
                    </div>
                  </div>
                  {selectedProductsForAdjustment.length > 0 && (
                    <span className="bg-white/20 text-white px-3 py-1 rounded-full text-sm font-medium">
                      {selectedProductsForAdjustment.length} selected
                    </span>
                  )}
                </div>
              </div>

              <div className="p-6">
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  {/* Left Panel - Product Picker */}
                  <div className="space-y-4">
                    <h3 className="text-sm font-semibold text-gray-700 uppercase tracking-wider flex items-center gap-2">
                      <Plus size={16} />
                      Add Products
                    </h3>

                    {/* Category Selector */}
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Category</label>
                      <select
                        value={currentCategoryId}
                        onChange={(e) => {
                          setCurrentCategoryId(e.target.value)
                          setProductSearchInForm('')
                        }}
                        className="w-full px-3 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-primary-500 transition-all"
                        disabled={adjustingStock}
                      >
                        <option value="">Select a category...</option>
                        {categories.map((cat) => (
                          <option key={cat.id} value={cat.id}>{cat.name}</option>
                        ))}
                      </select>
                    </div>

                    {/* Product Search */}
                    {currentCategoryId && (
                      <div className="space-y-2">
                        <div className="relative">
                          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                          <input
                            type="text"
                            placeholder="Search products by name or SKU..."
                            value={productSearchInForm}
                            onChange={(e) => setProductSearchInForm(e.target.value)}
                            className="w-full pl-10 pr-4 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-primary-500 transition-all"
                          />
                        </div>
                        {/* Add All Button */}
                        {categoryProducts.length > 0 && (
                          <button
                            onClick={() => {
                              categoryProducts.forEach(p => addProductToSelection(p.id))
                            }}
                            className="w-full px-3 py-2 text-sm font-medium text-primary-700 bg-primary-50 hover:bg-primary-100 border border-primary-200 rounded-lg transition-colors flex items-center justify-center gap-2"
                          >
                            <Plus size={16} />
                            Add All {categoryProducts.length} Products
                          </button>
                        )}
                      </div>
                    )}

                    {/* Product List */}
                    {currentCategoryId && (
                      <div className="border border-gray-200 rounded-lg max-h-[300px] overflow-y-auto">
                        {categoryProducts.length === 0 ? (
                          <div className="p-6 text-center text-gray-500">
                            <Package size={32} className="mx-auto mb-2 opacity-50" />
                            <p className="text-sm">No products available</p>
                            <p className="text-xs mt-1">All products may already be selected</p>
                          </div>
                        ) : (
                          <div className="divide-y divide-gray-100">
                            {categoryProducts.map((product) => {
                              const stock = inventoryBySku[product.sku] ?? 0
                              return (
                                <button
                                  key={product.id}
                                  onClick={() => addProductToSelection(product.id)}
                                  className="w-full px-4 py-3 flex items-center justify-between hover:bg-primary-50 transition-colors text-left group"
                                >
                                  <div className="flex-1 min-w-0">
                                    <div className="font-medium text-gray-900 truncate group-hover:text-primary-700">
                                      {product.product_name}
                                    </div>
                                    <div className="text-xs text-gray-500 font-mono">{product.sku}</div>
                                  </div>
                                  <div className="flex items-center gap-3 shrink-0">
                                    <span className={`px-2 py-0.5 rounded text-xs font-medium ${stock === 0 ? 'bg-red-100 text-red-700' :
                                      stock < 10 ? 'bg-yellow-100 text-yellow-700' :
                                        'bg-green-100 text-green-700'
                                      }`}>
                                      {stock} units
                                    </span>
                                    <Plus size={18} className="text-gray-400 group-hover:text-primary-600" />
                                  </div>
                                </button>
                              )
                            })}
                          </div>
                        )}
                      </div>
                    )}
                  </div>

                  {/* Right Panel - Selected Products */}
                  <div className="space-y-4">
                    <h3 className="text-sm font-semibold text-gray-700 uppercase tracking-wider flex items-center gap-2">
                      <CheckSquare size={16} />
                      Selected Products ({selectedProductsForAdjustment.length})
                    </h3>

                    {selectedProductsForAdjustment.length === 0 ? (
                      <div className="border-2 border-dashed border-gray-200 rounded-lg p-8 text-center">
                        <Layers size={40} className="mx-auto mb-3 text-gray-300" />
                        <p className="text-gray-500 font-medium">No products selected</p>
                        <p className="text-sm text-gray-400 mt-1">Click on products from the left to add them</p>
                      </div>
                    ) : (
                      <div className="border border-gray-200 rounded-lg overflow-hidden">
                        {/* Quick Add Toolbar - NEW! */}
                        <div className="bg-gradient-to-r from-green-50 to-emerald-50 px-4 py-3 border-b border-gray-200">
                          <div className="flex flex-wrap items-center gap-3">
                            <span className="text-sm font-medium text-gray-700">Quick Add:</span>
                            <div className="flex items-center gap-2">
                              <input
                                type="number"
                                min="0"
                                value={bulkQuantity}
                                onChange={(e) => setBulkQuantity(e.target.value)}
                                placeholder="Qty"
                                className="w-20 px-3 py-1.5 text-center border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500 font-medium"
                              />
                              <button
                                onClick={applyBulkQuantityToAll}
                                disabled={Number(bulkQuantity) <= 0}
                                className="px-3 py-1.5 bg-green-600 text-white text-sm font-medium rounded-lg hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                              >
                                Add to All
                              </button>
                            </div>
                            <div className="h-4 w-px bg-gray-300 mx-1"></div>
                            <span className="text-xs text-gray-500">Set all:</span>
                            <div className="flex gap-1">
                              <button
                                onClick={() => setAllToType('add')}
                                className="px-2 py-1 text-xs font-medium rounded bg-green-100 text-green-700 hover:bg-green-200 transition-colors"
                                title="Add to stock"
                              >
                                + Add
                              </button>
                              <button
                                onClick={() => setAllToType('subtract')}
                                className="px-2 py-1 text-xs font-medium rounded bg-red-100 text-red-700 hover:bg-red-200 transition-colors"
                                title="Subtract from stock"
                              >
                                − Sub
                              </button>
                              <button
                                onClick={() => setAllToType('set')}
                                className="px-2 py-1 text-xs font-medium rounded bg-gray-100 text-gray-700 hover:bg-gray-200 transition-colors"
                                title="Set exact value"
                              >
                                = Set
                              </button>
                            </div>
                          </div>
                        </div>

                        <div className="max-h-[320px] overflow-y-auto">
                          <table className="w-full text-sm">
                            <thead className="bg-gray-50 sticky top-0">
                              <tr>
                                <th className="px-2 py-2 text-left text-xs font-medium text-gray-500 uppercase">Product</th>
                                <th className="px-2 py-2 text-center text-xs font-medium text-gray-500 uppercase w-16">Current</th>
                                <th className="px-2 py-2 text-center text-xs font-medium text-gray-500 uppercase w-20">Type</th>
                                <th className="px-2 py-2 text-center text-xs font-medium text-gray-500 uppercase w-16">Qty</th>
                                <th className="px-2 py-2 text-center text-xs font-medium text-gray-500 uppercase w-20">UOM</th>
                                <th className="px-2 py-2 text-center text-xs font-medium text-gray-500 uppercase w-20">New</th>
                                <th className="px-2 py-2 w-8"></th>
                              </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-100">
                              {selectedProductsForAdjustment.map((item) => {
                                const newQty = calculateNewQuantity(item.current_stock, item.adjustment_type, item.quantity, item.conversionFactor)
                                return (
                                  <tr key={item.product_id} className="hover:bg-gray-50">
                                    <td className="px-2 py-2">
                                      <div className="font-medium text-gray-900 truncate max-w-[120px]" title={item.product_name}>
                                        {item.product_name}
                                      </div>
                                      <div className="text-xs text-gray-500 font-mono">{item.product_sku}</div>
                                    </td>
                                    <td className="px-2 py-2 text-center">
                                      <div className="flex flex-col items-center">
                                        <span className="text-gray-600 font-medium text-xs">
                                          {Number.isInteger(item.current_stock / item.conversionFactor)
                                            ? (item.current_stock / item.conversionFactor)
                                            : (item.current_stock / item.conversionFactor).toFixed(2).replace(/\.?0+$/, '')}
                                        </span>
                                        {item.conversionFactor > 1 && (
                                          <span className="text-[10px] text-gray-400">({item.current_stock})</span>
                                        )}
                                      </div>
                                    </td>
                                    <td className="px-2 py-2">
                                      <select
                                        value={item.adjustment_type}
                                        onChange={(e) => updateProductInSelection(item.product_id, {
                                          adjustment_type: e.target.value as 'set' | 'add' | 'subtract'
                                        })}
                                        className="w-full px-1 py-1 text-xs border border-gray-200 rounded focus:ring-1 focus:ring-primary-500"
                                      >
                                        <option value="set">=</option>
                                        <option value="add">+</option>
                                        <option value="subtract">-</option>
                                      </select>
                                    </td>
                                    <td className="px-2 py-2">
                                      <input
                                        type="number"
                                        min="0"
                                        value={item.quantity}
                                        onChange={(e) => updateProductInSelection(item.product_id, {
                                          quantity: e.target.value
                                        })}
                                        className="w-full px-1 py-1 text-center border border-gray-200 rounded focus:ring-1 focus:ring-primary-500 text-xs"
                                      />
                                    </td>
                                    <td className="px-2 py-2">
                                      <select
                                        value={item.uom}
                                        onChange={(e) => updateProductUom(item.product_id, e.target.value)}
                                        className="w-full px-1 py-1 text-xs border border-blue-200 bg-blue-50 rounded focus:ring-1 focus:ring-blue-500 font-medium text-blue-700"
                                      >
                                        {item.availableUoms.map(uom => (
                                          <option key={uom} value={uom}>{uom}</option>
                                        ))}
                                      </select>
                                      {item.conversionFactor > 1 && (
                                        <div className="text-[10px] text-blue-500 text-center mt-0.5">
                                          ×{item.conversionFactor}
                                        </div>
                                      )}
                                    </td>
                                    <td className="px-2 py-2 text-center">
                                      <div className="flex flex-col items-center">
                                        <span className={`font-bold text-sm ${newQty > item.current_stock ? 'text-green-600' :
                                          newQty < item.current_stock ? 'text-red-600' :
                                            'text-gray-600'
                                          }`}>
                                          {Number.isInteger(newQty / item.conversionFactor)
                                            ? (newQty / item.conversionFactor)
                                            : (newQty / item.conversionFactor).toFixed(2).replace(/\.?0+$/, '')}
                                        </span>
                                        {item.conversionFactor > 1 && (
                                          <span className="text-[10px] text-gray-400">({newQty})</span>
                                        )}
                                      </div>
                                    </td>
                                    <td className="px-1 py-2">
                                      <button
                                        onClick={() => removeProductFromSelection(item.product_id)}
                                        className="p-1 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded transition-colors"
                                        title="Remove"
                                      >
                                        <Trash2 size={16} />
                                      </button>
                                    </td>
                                  </tr>
                                )
                              })}
                            </tbody>
                          </table>
                        </div>

                        {/* Apply Button */}
                        <div className="bg-gray-50 px-4 py-3 border-t border-gray-200 flex items-center justify-between">
                          <button
                            onClick={() => setSelectedProductsForAdjustment([])}
                            className="text-sm text-gray-500 hover:text-gray-700"
                          >
                            Clear all
                          </button>
                          <button
                            onClick={handleStockAdjustment}
                            disabled={adjustingStock || selectedProductsForAdjustment.length === 0}
                            className="flex items-center gap-2 px-5 py-2.5 bg-primary-600 text-white rounded-lg font-medium hover:bg-primary-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                          >
                            {adjustingStock ? (
                              <>
                                <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                                Updating...
                              </>
                            ) : (
                              <>
                                <ArrowRight size={18} />
                                Apply {selectedProductsForAdjustment.length} Change{selectedProductsForAdjustment.length !== 1 ? 's' : ''}
                              </>
                            )}
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Filters */}
          <div className="bg-white rounded-xl border border-gray-200 p-4 shadow-sm mb-6">
            <div className="flex flex-wrap items-center gap-4">
              <div className="flex items-center gap-2 text-gray-500">
                <Filter size={18} />
                <span className="font-medium">Filters:</span>
              </div>

              <div className="flex-1 min-w-[200px] max-w-[300px]">
                <select
                  value={selectedCategoryId}
                  onChange={(e) => setSelectedCategoryId(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 text-sm"
                >
                  <option value="">All Categories</option>
                  {categories.map((cat) => (
                    <option key={cat.id} value={cat.id}>{cat.name}</option>
                  ))}
                </select>
              </div>

              <div className="flex-1 min-w-[200px] max-w-[300px] relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
                <input
                  type="text"
                  placeholder="Search products..."
                  value={productSearchFilter}
                  onChange={(e) => setProductSearchFilter(e.target.value)}
                  className="w-full pl-9 pr-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 text-sm"
                />
              </div>

              <label className="flex items-center gap-2 text-sm text-gray-600 cursor-pointer">
                <input
                  type="checkbox"
                  checked={showLegacyItems}
                  onChange={(e) => setShowLegacyItems(e.target.checked)}
                  className="w-4 h-4 text-primary-600 rounded focus:ring-primary-500"
                />
                Show legacy items
              </label>

              <div className="ml-auto text-sm text-gray-500">
                {filteredInventory.length} items
              </div>
            </div>
          </div>

          {/* Inventory List */}
          <div className="space-y-4">
            {filteredInventory.length === 0 ? (
              <div className="bg-white rounded-xl border border-gray-200 p-12 text-center">
                <Package className="mx-auto text-gray-300 mb-4" size={48} />
                <h3 className="text-lg font-medium text-gray-900 mb-1">No inventory items found</h3>
                <p className="text-gray-500">Try adjusting your filters or add some stock.</p>
              </div>
            ) : (
              <>
                {/* Grouped by Category */}
                {Object.entries(groupedInventory.grouped).map(([categoryId, items]) => {
                  const category = categories.find(c => c.id === categoryId)
                  const isExpanded = expandedCategories[categoryId] !== false
                  const availableUoms = getCategoryUoms(categoryId)
                  const currentUom = categoryDisplayUom[categoryId] || 'PCS'

                  return (
                    <div key={categoryId} className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
                      <button
                        onClick={() => toggleCategory(categoryId)}
                        className="w-full px-6 py-4 flex items-center justify-between bg-gray-50 hover:bg-gray-100 transition-colors"
                      >
                        <div className="flex items-center gap-3">
                          <h3 className="text-lg font-semibold text-gray-900">
                            {category?.name || 'Unknown Category'}
                          </h3>
                          <span className={`${false ? 'bg-primary-600 text-white' : 'bg-primary-100 text-primary-700'} px-2.5 py-0.5 text-sm font-medium rounded-full`}>
                            {items.length} items
                          </span>
                        </div>
                        {isExpanded ? <ChevronUp size={20} className="" /> : <ChevronDown size={20} className="" />}
                      </button>

                      {isExpanded && (
                        <div className="overflow-x-auto">
                          {/* Per-Category UOM Selector */}
                          <div className="px-6 py-2 bg-gray-50 border-t border-gray-200 flex items-center justify-end gap-2">
                            <span className="text-xs text-gray-500 font-medium">View as:</span>
                            <select
                              value={currentUom}
                              onClick={(e) => e.stopPropagation()}
                              onChange={(e) => {
                                e.stopPropagation()
                                setCategoryDisplayUom(prev => ({ ...prev, [categoryId]: e.target.value }))
                              }}
                              className="px-2 py-1 text-xs font-medium border border-blue-200 bg-blue-50 text-blue-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                            >
                              {availableUoms.map(uom => (
                                <option key={uom} value={uom}>{uom}</option>
                              ))}
                            </select>
                          </div>

                          {(() => {
                            const hasSubcategories = category?.product_subcategories && category.product_subcategories.length > 0

                            const renderTable = (tableItems: InventoryWithProduct[], subcategoryName?: string, subcategoryId?: string) => {
                              if (tableItems.length === 0) return null
                              const isSubcatExpanded = subcategoryId ? expandedCategories[subcategoryId] !== false : true

                              return (
                                <div key={subcategoryName || 'all'} className={subcategoryName ? "border-t border-gray-200" : ""}>
                                  {subcategoryName && (
                                    <button
                                      onClick={() => subcategoryId && toggleCategory(subcategoryId)}
                                      className="w-full px-6 py-3 bg-indigo-50/50 hover:bg-indigo-50 flex items-center justify-between border-b border-gray-100 transition-colors"
                                    >
                                      <div className="flex items-center gap-2">
                                        <h4 className="text-sm font-bold text-indigo-900">{subcategoryName}</h4>
                                        <span className="px-2 py-0.5 rounded-full bg-indigo-100 text-indigo-700 text-xs font-semibold shadow-sm border border-indigo-200">{tableItems.length} items</span>
                                      </div>
                                      {subcategoryId && (
                                        isSubcatExpanded ? <ChevronUp size={16} className="text-indigo-700" /> : <ChevronDown size={16} className="text-indigo-700" />
                                      )}
                                    </button>
                                  )}
                                  {isSubcatExpanded && (
                                    <table className="w-full min-w-[800px] table-fixed">
                                      <thead className="bg-gray-50 border-b border-gray-200">
                                        <tr>
                                          <th className="w-[18%] px-6 py-3 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">SKU</th>
                                          <th className="px-6 py-3 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">Product Name</th>
                                          <th className="w-[15%] px-6 py-3 text-center text-xs font-bold text-gray-500 uppercase tracking-wider">
                                            Quantity <span className="text-blue-600">({currentUom})</span>
                                          </th>
                                          <th className="w-[15%] px-6 py-3 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">Last Updated</th>
                                        </tr>
                                      </thead>
                                      <tbody className="divide-y divide-gray-100">
                                        {tableItems.map((item) => {
                                          const conversions = item.product ? uomConversions[item.product.id] : null
                                          const displayData = formatQuantityForDisplay(item.quantity, item.product?.id, currentUom)

                                          return (
                                            <tr key={item.id} className="hover:bg-blue-50/50 transition-colors duration-200 group">
                                              <td className="px-6 py-4 text-sm font-mono text-slate-500 group-hover:text-indigo-600 transition-colors truncate">
                                                {item.sku || '-'}
                                              </td>
                                              <td className="px-6 py-4">
                                                <div className="text-sm font-semibold text-gray-900 truncate">
                                                  {item.product?.product_name || item.product_name}
                                                </div>
                                                {conversions && (
                                                  <div className="text-xs text-slate-500/80 font-medium mt-1 space-x-2">
                                                    {conversions['CARTON'] && conversions['JAR'] && (
                                                      <span>
                                                        {(() => {
                                                          const name = item.product?.product_name?.toLowerCase() || ''
                                                          if (name.includes('enrich') && name.includes('pouch')) return 24
                                                          if (name.includes('mint ball candy') || name.includes('mix fruit ball candy')) return 20
                                                          if (name.includes('jelly_100') || (name.includes('jelly') && name.includes('100'))) return 30
                                                          if ((name.includes('lollipop') || name.includes('lolipop')) && name.includes('pillow') && name.includes('pouch')) return 12
                                                          if (name.includes('jelly 300') || (name.includes('jelly') && name.includes('300'))) return 9
                                                          if (name.includes('jelly') && (name.includes('lolipop') || name.includes('lollipop'))) return 8
                                                          if ((name.includes('lollipop') || name.includes('lolipop')) && (name.includes('_10') || name.includes(' 10'))) return 6
                                                          return Math.round(conversions['CARTON'] / conversions['JAR'])
                                                        })()} JAR/CARTON
                                                      </span>
                                                    )}
                                                    {conversions['CARTON'] && conversions['BOX'] && !conversions['JAR'] && (
                                                      <span>{Math.round(conversions['CARTON'] / conversions['BOX'])} BOX/CARTON</span>
                                                    )}
                                                    {conversions['BOX'] && conversions['SHEET'] && (
                                                      <span>{Math.round(conversions['BOX'] / conversions['SHEET'])} SHEET/BOX</span>
                                                    )}
                                                    {conversions['SHEET'] && (
                                                      <span>{conversions['SHEET']} PCS/SHEET</span>
                                                    )}
                                                    {conversions['JAR'] && !conversions['CARTON'] && (
                                                      <span>{conversions['JAR']} PCS/JAR</span>
                                                    )}
                                                    {conversions['CARTON'] && !conversions['JAR'] && !conversions['BOX'] && (
                                                      <span>{conversions['CARTON']} PCS/CARTON</span>
                                                    )}
                                                  </div>
                                                )}
                                              </td>
                                              <td className="px-6 py-4 text-center">
                                                <div className="flex flex-col items-center">
                                                  <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-sm font-semibold shadow-sm border ${item.quantity === 0
                                                    ? (false ? 'bg-red-600 text-white' : 'bg-red-50 text-red-700 border-red-200')
                                                    : item.quantity < 10
                                                      ? (false ? 'bg-yellow-600 text-white' : 'bg-yellow-50 text-yellow-700 border-yellow-200')
                                                      : (false ? 'bg-green-600 text-white' : 'bg-emerald-50 text-emerald-700 border-emerald-200')
                                                    }`}>
                                                    <span className="font-bold">{displayData.formatted}</span>
                                                    <span className="text-[11px] font-bold opacity-80 uppercase tracking-wide">{displayData.uom}</span>
                                                  </span>
                                                  {currentUom !== 'PCS' && (
                                                    <span className="text-[10px] text-gray-500 font-medium mt-1">
                                                      ({item.quantity} PCS)
                                                    </span>
                                                  )}
                                                </div>
                                              </td>
                                              <td className="px-6 py-4 text-sm font-medium text-gray-500 group-hover:text-gray-700 transition-colors">
                                                {new Date((item as any).updated_at || (item as any).created_at || Date.now()).toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' })}
                                              </td>
                                            </tr>
                                          )
                                        })}
                                      </tbody>
                                    </table>
                                  )}
                                </div>
                              )
                            }

                            if (!hasSubcategories) {
                              return renderTable(items)
                            }

                            const subcatGroups: Record<string, InventoryWithProduct[]> = {}
                            const withoutSubcat: InventoryWithProduct[] = []

                            items.forEach(item => {
                              const subId = item.product?.subcategory_id
                              if (subId) {
                                if (!subcatGroups[subId]) subcatGroups[subId] = []
                                subcatGroups[subId].push(item)
                              } else {
                                withoutSubcat.push(item)
                              }
                            })

                            return (
                              <div className="flex flex-col">
                                {category.product_subcategories!.map(subcat => {
                                  const subcatItems = subcatGroups[subcat.id] || []
                                  return renderTable(subcatItems, subcat.name, subcat.id)
                                })}
                                {withoutSubcat.length > 0 && renderTable(withoutSubcat, "Other Products")}
                              </div>
                            )
                          })()}
                        </div>
                      )}
                    </div>
                  )
                })}

                {/* Unmapped/Legacy Items */}
                {groupedInventory.unmapped.length > 0 && (
                  <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
                    <div className="px-6 py-4 bg-gray-100 border-b border-gray-200">
                      <div className="flex items-center gap-3">
                        <h3 className="text-lg font-semibold text-gray-500">
                          Unmapped/Legacy Items
                        </h3>
                        <span className="px-2.5 py-0.5 bg-gray-200 text-gray-600 text-sm font-medium rounded-full">
                          {groupedInventory.unmapped.length} items
                        </span>
                      </div>
                    </div>
                    <div className="overflow-x-auto">
                      <table className="w-full min-w-[800px] table-fixed">
                        <thead className="bg-gray-50">
                          <tr>
                            <th className="w-[18%] px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">SKU</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Product Name</th>
                            <th className="w-[12%] px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">Quantity</th>
                            <th className="w-[15%] px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Last Updated</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-200">
                          {groupedInventory.unmapped.map((item) => (
                            <tr key={item.id} className="hover:bg-gray-50">
                              <td className="px-6 py-4 text-sm font-mono text-gray-600 truncate">
                                {item.sku || '-'}
                              </td>
                              <td className="px-6 py-4 text-sm text-gray-900 truncate">
                                {item.product_name}
                              </td>
                              <td className="px-6 py-4 text-center">
                                <span className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-semibold ${item.quantity === 0
                                  ? (false ? 'bg-red-600 text-white' : 'bg-red-100 text-red-800')
                                  : item.quantity < 10
                                    ? (false ? 'bg-yellow-600 text-white' : 'bg-yellow-100 text-yellow-800')
                                    : (false ? 'bg-green-600 text-white' : 'bg-green-100 text-green-800')
                                  }`}>
                                  {item.quantity}
                                </span>
                              </td>
                              <td className="px-6 py-4 text-sm text-gray-500">
                                {new Date((item as any).updated_at || (item as any).created_at || Date.now()).toLocaleDateString()}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                )}
              </>
            )}
          </div>
        </main>
      </div>
    </div>
  )
}
