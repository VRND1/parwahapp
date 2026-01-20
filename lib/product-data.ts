/**
 * Shared utilities for fetching and managing product, category, and inventory data
 * Used by Orders and Inventory pages
 */

import { supabase } from './supabase'

// Cache for checking if the product_uom_conversions table is accessible
// Defaulting to false to prevent 400 errors - the table may not exist or have schema issues
// Set this to null and uncomment the check below when the table is properly set up
let uomConversionsTableAccessible: boolean | null = false

/**
 * Check if the product_uom_conversions table is accessible
 * Currently disabled due to table schema/RLS issues causing 400 errors
 * Set uomConversionsTableAccessible to null above to re-enable checking
 */
async function checkUomConversionsTableAccessible(): Promise<boolean> {
  // Return cached result - currently hardcoded to false to prevent 400 errors
  // When the product_uom_conversions table is properly set up, change the 
  // uomConversionsTableAccessible variable above to null to enable auto-detection
  if (uomConversionsTableAccessible !== null) {
    return uomConversionsTableAccessible
  }

  // The code below is for when we want to re-enable auto-detection
  // Currently skipped since uomConversionsTableAccessible is set to false

  if (!supabase) {
    uomConversionsTableAccessible = false
    return false
  }

  try {
    // Try a simple query to check table accessibility
    const { error } = await supabase
      .from('product_uom_conversions')
      .select('*')
      .limit(1)

    if (error) {
      uomConversionsTableAccessible = false
    } else {
      uomConversionsTableAccessible = true
    }
  } catch {
    uomConversionsTableAccessible = false
  }

  return uomConversionsTableAccessible
}

export interface ProductCategory {
  id: string
  name: string
}

export interface Product {
  id: string
  sku: string
  product_name: string
  category_id: string | null
  base_uom_id: string | null
  gst_percent: number | null
  is_active: boolean
}

export interface InventoryItem {
  id: string
  product_name: string
  sku: string | null
  quantity: number
  product_id?: string | null
}

export interface UOMConversion {
  id: string
  product_id: string
  from_uom_id: string
  to_uom_id: string
  conversion_factor: number
}

export interface UOM {
  id: string
  code: string
  name: string
}

/**
 * Fetch all product categories
 */
export async function fetchProductCategories(): Promise<ProductCategory[]> {
  if (!supabase) return []

  try {
    const { data, error } = await supabase
      .from('product_categories')
      .select('id, name')
      .order('name')

    if (error) {
      console.error('Error fetching product categories:', error)
      return []
    }

    return data || []
  } catch (err) {
    console.error('Error in fetchProductCategories:', err)
    return []
  }
}

/**
 * Fetch all active products
 */
export async function fetchProducts(activeOnly: boolean = true): Promise<Product[]> {
  if (!supabase) return []

  try {
    let query = supabase
      .from('products')
      .select('id, sku, product_name, category_id, base_uom_id, gst_percent, is_active')
      .order('product_name')

    if (activeOnly) {
      query = query.eq('is_active', true)
    }

    const { data, error } = await query

    if (error) {
      console.error('Error fetching products:', error)
      return []
    }

    return data || []
  } catch (err) {
    console.error('Error in fetchProducts:', err)
    return []
  }
}

/**
 * Fetch all inventory items
 */
export async function fetchInventoryItems(): Promise<InventoryItem[]> {
  if (!supabase) return []

  try {
    const { data, error } = await supabase
      .from('inventory_items')
      .select('id, product_name, sku, quantity, product_id')
      .order('product_name')

    if (error) {
      console.error('Error fetching inventory items:', error)
      return []
    }

    return data || []
  } catch (err) {
    console.error('Error in fetchInventoryItems:', err)
    return []
  }
}

/**
 * Build a map of SKU -> inventory quantity
 */
export function buildInventoryBySkuMap(inventoryItems: InventoryItem[]): Record<string, number> {
  const map: Record<string, number> = {}
  inventoryItems.forEach(item => {
    if (item.sku) {
      map[item.sku] = item.quantity
    }
  })
  return map
}

/**
 * Build a map of SKU -> inventory_item_id
 */
export function buildInventoryIdBySkuMap(inventoryItems: InventoryItem[]): Record<string, string> {
  const map: Record<string, string> = {}
  inventoryItems.forEach(item => {
    if (item.sku) {
      map[item.sku] = item.id
    }
  })
  return map
}

/**
 * Fetch UOM conversions for a product by SKU
 * Silently returns empty array if table doesn't exist
 */
export async function fetchUOMConversionsBySku(sku: string): Promise<UOMConversion[]> {
  if (!supabase) return []

  try {
    // First check if the product_uom_conversions table is accessible
    const tableAccessible = await checkUomConversionsTableAccessible()
    if (!tableAccessible) {
      return []
    }

    // First get product by SKU
    const { data: product, error: productError } = await supabase
      .from('products')
      .select('id')
      .eq('sku', sku)
      .maybeSingle()

    if (productError || !product) {
      return []
    }

    // Fetch conversions for this product
    const { data, error } = await supabase
      .from('product_uom_conversions')
      .select('*')
      .eq('product_id', product.id)

    if (error) {
      // Mark table as inaccessible if we get an error
      uomConversionsTableAccessible = false
      return []
    }

    return data || []
  } catch (err) {
    // Silently handle - table might not exist
    return []
  }
}

/**
 * Fetch UOM by code
 */
export async function fetchUOMByCode(code: string): Promise<UOM | null> {
  if (!supabase) return null

  try {
    const { data, error } = await supabase
      .from('uoms')
      .select('id, code, name')
      .eq('code', code)
      .maybeSingle()

    if (error) {
      console.error('Error fetching UOM:', error)
      return null
    }

    return data || null
  } catch (err) {
    console.error('Error in fetchUOMByCode:', err)
    return null
  }
}

/**
 * Get conversion factor between two UOMs for a product
 * Returns null if table doesn't exist or conversion not found (no error thrown)
 */
export async function getConversionFactor(
  productId: string,
  fromUomCode: string,
  toUomCode: string
): Promise<number | null> {
  if (!supabase || !productId || !fromUomCode || !toUomCode) return null

  try {
    // First check if the product_uom_conversions table is accessible
    // This prevents 400 errors from being logged in the console
    const tableAccessible = await checkUomConversionsTableAccessible()
    if (!tableAccessible) {
      return null
    }

    // Get UOM IDs
    const { data: fromUom, error: fromError } = await supabase
      .from('uoms')
      .select('id')
      .eq('code', fromUomCode)
      .maybeSingle()

    const { data: toUom, error: toError } = await supabase
      .from('uoms')
      .select('id')
      .eq('code', toUomCode)
      .maybeSingle()

    if (fromError || toError || !fromUom || !toUom) {
      // Table might not exist, silently return null
      return null
    }

    // Direct conversion
    const { data: direct, error: directError } = await supabase
      .from('product_uom_conversions')
      .select('conversion_factor')
      .eq('product_id', productId)
      .eq('from_uom_id', fromUom.id)
      .eq('to_uom_id', toUom.id)
      .maybeSingle()

    // If error, return null silently
    if (directError) {
      // Mark table as inaccessible if we get an error here
      uomConversionsTableAccessible = false
      return null
    }

    if (direct) {
      return direct.conversion_factor
    }

    // Try reverse conversion
    const { data: reverse, error: reverseError } = await supabase
      .from('product_uom_conversions')
      .select('conversion_factor')
      .eq('product_id', productId)
      .eq('from_uom_id', toUom.id)
      .eq('to_uom_id', fromUom.id)
      .maybeSingle()

    if (reverseError) {
      // Mark table as inaccessible if we get an error here
      uomConversionsTableAccessible = false
      return null
    }

    if (reverse) {
      return 1 / reverse.conversion_factor
    }

    return null
  } catch (err) {
    // Silently handle errors - table might not exist yet
    return null
  }
}

/**
 * Get all conversion factors for a product (returns map of conversion factors)
 * Silently returns empty object if table doesn't exist
 */
export async function getProductConversions(productId: string): Promise<{
  jar_per_carton?: number;
  pcs_per_jar?: number;
}> {
  if (!supabase || !productId) return {}

  try {
    // Fetch both conversions in parallel, but handle errors gracefully
    const [jarPerCarton, pcsPerJar] = await Promise.all([
      getConversionFactor(productId, 'CARTON', 'JAR').catch(() => null),
      getConversionFactor(productId, 'JAR', 'PCS').catch(() => null)
    ])

    return {
      jar_per_carton: jarPerCarton || undefined,
      pcs_per_jar: pcsPerJar || undefined
    }
  } catch (err) {
    // Silently return empty - table might not exist
    return {}
  }
}

/**
 * Find or create inventory item by SKU and link it to product
 * Returns the inventory_item_id
 */
export async function getOrCreateInventoryItemBySku(
  sku: string,
  productName: string,
  productId: string
): Promise<string | null> {
  if (!supabase) return null

  try {
    // First, try to find existing inventory item by SKU
    const { data: existing, error: findError } = await supabase
      .from('inventory_items')
      .select('id, product_id')
      .eq('sku', sku)
      .maybeSingle()

    if (findError && findError.code !== 'PGRST116') {
      console.error('Error finding inventory item:', findError)
      return null
    }

    if (existing) {
      // If inventory item exists but doesn't have product_id, update it
      if (!existing.product_id) {
        const { error: updateError } = await supabase
          .from('inventory_items')
          .update({ product_id: productId })
          .eq('id', existing.id)

        if (updateError) {
          console.error('Error updating inventory item product_id:', updateError)
          // Continue anyway - return the ID
        }
      }
      return existing.id
    }

    // If not found, create a new inventory item with quantity 0 and product_id
    const { data: newItem, error: createError } = await supabase
      .from('inventory_items')
      .insert({
        sku,
        product_name: productName,
        product_id: productId,
        quantity: 0
      })
      .select('id')
      .single()

    if (createError) {
      console.error('Error creating inventory item:', createError)
      return null
    }

    return newItem?.id || null
  } catch (err) {
    console.error('Error in getOrCreateInventoryItemBySku:', err)
    return null
  }
}

