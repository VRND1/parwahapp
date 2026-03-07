/**
 * Shared utilities for fetching and managing product, category, and inventory data
 * Used by Orders and Inventory pages
 */

import { supabase } from './supabase'

// Cache for checking if the product_uom_conversions table is accessible
// Defaulting to false to prevent 400 errors - the table may not exist or have schema issues
// Set this to null and uncomment the check below when the table is properly set up
let uomConversionsTableAccessible: boolean | null = null
let uomConversionsTableLastChecked: number = 0

/**
 * Check if the product_uom_conversions table is accessible
 * Currently disabled due to table schema/RLS issues causing 400 errors
 * Set uomConversionsTableAccessible to null above to re-enable checking
 */
async function checkUomConversionsTableAccessible(): Promise<boolean> {
  // Re-check every 60 seconds instead of caching permanently
  const now = Date.now()
  if (uomConversionsTableAccessible !== null && (now - uomConversionsTableLastChecked) < 60000) {
    return uomConversionsTableAccessible
  }

  if (!supabase) {
    uomConversionsTableAccessible = false
    uomConversionsTableLastChecked = now
    return false
  }

  try {
    const { error } = await supabase
      .from('product_uom_conversions')
      .select('id')
      .limit(1)

    uomConversionsTableAccessible = !error
    uomConversionsTableLastChecked = now
  } catch {
    uomConversionsTableAccessible = false
    uomConversionsTableLastChecked = now
  }

  return uomConversionsTableAccessible
}

export interface ProductCategory {
  id: string
  name: string
  product_subcategories?: { id: string; name: string }[]
}

export interface Product {
  id: string
  sku: string
  product_name: string
  category_id: string | null
  subcategory_id?: string | null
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
      .select('id, name, product_subcategories(id, name)')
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
      .select('id, sku, product_name, category_id, subcategory_id, base_uom_id, gst_percent, is_active')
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
 * Fetch available UOMs for a product based on its UOM conversions
 * Returns an array of UOM codes that can be used for ordering
 * Prioritizes: CARTON > JAR > PCS
 */
export async function fetchAvailableUOMsForProduct(sku: string): Promise<string[]> {
  if (!supabase) return ['CARTON']

  try {
    // Check if the product_uom_conversions table is accessible
    const tableAccessible = await checkUomConversionsTableAccessible()
    if (process.env.NODE_ENV !== 'production') console.log('[UOM Debug] Table accessible:', tableAccessible, 'for SKU:', sku)
    if (!tableAccessible) {
      return ['CARTON', 'JAR', 'PCS']  // Fallback
    }

    // First get product by SKU
    const { data: product, error: productError } = await supabase
      .from('products')
      .select('id, base_uom:uoms!base_uom_id(code)')
      .eq('sku', sku)
      .maybeSingle()

    const baseUomCode = (product as any).base_uom?.code || 'PCS'
    const defaultUoms = Array.from(new Set(['CARTON', baseUomCode]))

    if (process.env.NODE_ENV !== 'production') console.log('[UOM Debug] Product lookup:', product, 'Error:', productError)
    if (productError || !product) {
      return defaultUoms
    }

    // Fetch conversions for this product
    const { data: conversions, error } = await supabase
      .from('product_uom_conversions')
      .select('from_uom_id, to_uom_id')
      .eq('product_id', product.id)

    if (process.env.NODE_ENV !== 'production') console.log('[UOM Debug] Conversions:', conversions, 'Error:', error)
    if (error || !conversions || conversions.length === 0) {
      return defaultUoms
    }

    // Collect unique UOM IDs
    const uomIds = new Set<string>()
    conversions.forEach((conv: any) => {
      if (conv.from_uom_id) uomIds.add(conv.from_uom_id)
      if (conv.to_uom_id) uomIds.add(conv.to_uom_id)
    })

    // Fetch UOM codes
    const { data: uoms, error: uomError } = await supabase
      .from('uoms')
      .select('id, code')
      .in('id', Array.from(uomIds))

    if (uomError || !uoms) {
      return defaultUoms
    }

    // Extract UOM codes
    const uomCodes = new Set(uoms.map(u => u.code))
    // Make sure base UOM and CARTON are available as options even if not in conversions explicitly
    uomCodes.add('CARTON')
    uomCodes.add(baseUomCode)

    const uomCodesArray = Array.from(uomCodes)

    // Define priority order
    const priorityOrder = ['CARTON', 'JAR', 'PCS', 'PAIR', 'UNIT']

    // Sort by priority, keeping unknown UOMs at the end
    const sortedUoms = uomCodesArray.sort((a, b) => {
      const aIndex = priorityOrder.indexOf(a)
      const bIndex = priorityOrder.indexOf(b)
      const aOrder = aIndex === -1 ? 999 : aIndex
      const bOrder = bIndex === -1 ? 999 : bIndex
      return aOrder - bOrder
    })

    return sortedUoms.length > 0 ? sortedUoms : defaultUoms
  } catch (err) {
    console.error('Error fetching available UOMs:', err)
    return ['CARTON', 'PCS']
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
 * Get all conversion factors for a product relative to PCS
 * Returns a map of UOM code -> multiplication factor to get PCS
 * Example: { CARTON: 1000, BOX: 100, SHEET: 10, PCS: 1 }
 */
export async function getProductConversions(productId: string): Promise<Record<string, number>> {
  if (!supabase || !productId) return {}

  try {
    const tableAccessible = await checkUomConversionsTableAccessible()
    if (!tableAccessible) return {}

    // Fetch all UOMs to map IDs to codes
    const { data: allUoms, error: uomError } = await supabase
      .from('uoms')
      .select('id, code')

    if (uomError || !allUoms) return {}

    const uomMap = new Map(allUoms.map(u => [u.id, u.code.toUpperCase()]))

    // Fetch all conversions for this product
    const { data: conversions, error: convError } = await supabase
      .from('product_uom_conversions')
      .select('from_uom_id, to_uom_id, conversion_factor, multiplier')
      .eq('product_id', productId)

    if (convError || !conversions) return {}

    // Build reverse graph: to_uom -> list of { from_uom, factor }
    // We want to find Factor(from) = Factor(to) * conversion_factor
    const reverseGraph = new Map<string, Array<{ from: string, factor: number }>>()

    conversions.forEach((conv: any) => {
      const fromCode = uomMap.get(conv.from_uom_id)
      const toCode = uomMap.get(conv.to_uom_id)
      const factor = conv.conversion_factor || conv.multiplier || 1

      if (fromCode && toCode) {
        if (!reverseGraph.has(toCode)) {
          reverseGraph.set(toCode, [])
        }
        reverseGraph.get(toCode)!.push({ from: fromCode, factor })
      }
    })

    // BFS to calculate factors relative to PCS
    const factors: Record<string, number> = { 'PCS': 1 }
    const queue = ['PCS']
    const visited = new Set<string>(['PCS'])

    while (queue.length > 0) {
      const currentUom = queue.shift()!
      const currentFactor = factors[currentUom]

      // Find all UOMs that convert TO this one
      const incoming = reverseGraph.get(currentUom)
      if (incoming) {
        for (const { from, factor } of incoming) {
          if (!visited.has(from)) {
            // Factor(from) = Factor(current) * conversion_factor
            factors[from] = currentFactor * factor
            visited.add(from)
            queue.push(from)
          }
        }
      }
    }

    return factors
  } catch (err) {
    console.error('Error in getProductConversions:', err)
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
    // Use limit(1) instead of maybeSingle() to handle edge cases where duplicate SKUs might exist in DB
    const { data: existingRows, error: findError } = await supabase
      .from('inventory_items')
      .select('id, product_id')
      .eq('sku', sku)
      .limit(1)

    if (findError) {
      console.error('Error finding inventory item:', findError)
      return null
    }

    if (existingRows && existingRows.length > 0) {
      const existing = existingRows[0]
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

/**
 * Get the FULL chained conversion factor from a UOM to PCS (base unit)
 * This traverses through all intermediate UOMs to get the total conversion
 * 
 * Example for Magic Cell Battery:
 * - CARTON → BOX (10) × BOX → SHEET (10) × SHEET → PCS (10) = 1000 PCS
 * - BOX → SHEET (10) × SHEET → PCS (10) = 100 PCS
 * - SHEET → PCS (10) = 10 PCS
 * - PCS = 1 PCS
 */
export async function getChainedConversionToPcs(
  productId: string,
  fromUomCode: string
): Promise<number> {
  if (!supabase || !productId) return 1

  // If already PCS, return 1
  if (fromUomCode.toUpperCase() === 'PCS') return 1

  try {
    const tableAccessible = await checkUomConversionsTableAccessible()
    if (!tableAccessible) {
      // Return sensible defaults based on UOM
      return getDefaultConversion(fromUomCode)
    }

    // Fetch all UOMs
    const { data: allUoms, error: uomError } = await supabase
      .from('uoms')
      .select('id, code')

    if (uomError || !allUoms) {
      return getDefaultConversion(fromUomCode)
    }

    const uomMap = new Map(allUoms.map(u => [u.id, u.code]))
    const uomIdMap = new Map(allUoms.map(u => [u.code.toUpperCase(), u.id]))

    // Fetch all conversions for this product
    const { data: conversions, error: convError } = await supabase
      .from('product_uom_conversions')
      .select('from_uom_id, to_uom_id, conversion_factor, multiplier')
      .eq('product_id', productId)

    if (convError || !conversions || conversions.length === 0) {
      return getDefaultConversion(fromUomCode)
    }

    // Build a conversion graph
    const conversionGraph = new Map<string, Map<string, number>>()
    conversions.forEach((conv: any) => {
      const fromCode = uomMap.get(conv.from_uom_id)?.toUpperCase()
      const toCode = uomMap.get(conv.to_uom_id)?.toUpperCase()
      const factor = conv.conversion_factor || conv.multiplier || 1

      if (fromCode && toCode) {
        if (!conversionGraph.has(fromCode)) {
          conversionGraph.set(fromCode, new Map())
        }
        conversionGraph.get(fromCode)!.set(toCode, factor)
      }
    })

    // BFS to find path from fromUomCode to PCS
    const startUom = fromUomCode.toUpperCase()
    const targetUom = 'PCS'

    // Track visited UOMs and their cumulative factors
    const visited = new Set<string>()
    const queue: Array<{ uom: string, factor: number }> = [{ uom: startUom, factor: 1 }]

    while (queue.length > 0) {
      const current = queue.shift()!

      if (visited.has(current.uom)) continue
      visited.add(current.uom)

      // Found target
      if (current.uom === targetUom) {
        return Math.round(current.factor)
      }

      // Explore neighbors
      const neighbors = conversionGraph.get(current.uom)
      if (neighbors) {
        neighbors.forEach((factor, nextUom) => {
          if (!visited.has(nextUom)) {
            queue.push({
              uom: nextUom,
              factor: current.factor * factor
            })
          }
        })
      }
    }

    // If no path found, return default
    return getDefaultConversion(fromUomCode)

  } catch (err) {
    console.error('Error in getChainedConversionToPcs:', err)
    return getDefaultConversion(fromUomCode)
  }
}

/**
 * Get sensible default conversion when database is unavailable
 * These defaults are based on typical confectionery pack sizes:
 * - CARTON = 16 JAR × 220 PCS = 3520 PCS
 * - JAR = 220 PCS (typical for candies/eclairs)
 */
function getDefaultConversion(uomCode: string): number {
  const code = uomCode.toUpperCase()
  switch (code) {
    case 'CARTON':
      return 3520 // 16 JAR × 220 PCS (typical for confectionery)
    case 'BOX':
      return 100  // Default for box
    case 'JAR':
      return 220  // Typical for candies/eclairs jar
    case 'SHEET':
      return 10   // Sheet typically 10 pcs (for batteries)
    case 'PCS':
    case 'UNIT':
    default:
      return 1
  }
}

/**
 * Get the chained conversion factor between ANY two UOMs for a product.
 * Uses BFS graph traversal to find the path and compute the cumulative factor.
 * 
 * This is the KEY function for pricing: it converts from the order UOM 
 * (e.g. CARTON) to the price UOM (e.g. JAR), NOT always to PCS.
 * 
 * Example for Confectionery (Fruit Lollipop):
 *   Conversions: 1 CARTON = 16 JAR, 1 JAR = 220 PCS
 *   Price stored per: JAR (₹278.24 for C&F)
 *   
 *   getChainedConversion(productId, 'CARTON', 'JAR') → 16
 *   So 1 CARTON = 16 × ₹278.24 = ₹4,451.84 ✅
 *   
 *   Previously the system used getChainedConversionToPcs which gave:
 *   CARTON → PCS = 3520, then 3520 × ₹278.24 = ₹979,404.80 ❌
 * 
 * @param productId - The product ID
 * @param fromUomCode - Source UOM code (e.g. 'CARTON')
 * @param toUomCode - Target UOM code (e.g. 'JAR')
 * @returns The conversion factor, or 1 if no path found
 */
export async function getChainedConversion(
  productId: string,
  fromUomCode: string,
  toUomCode: string
): Promise<number> {
  if (!supabase || !productId) return 1

  const from = fromUomCode.toUpperCase()
  const to = toUomCode.toUpperCase()

  // Same UOM, no conversion needed
  if (from === to) return 1

  try {
    const tableAccessible = await checkUomConversionsTableAccessible()
    if (!tableAccessible) {
      // Fallback: compute from defaults
      // e.g. CARTON→JAR = defaultConversion(CARTON) / defaultConversion(JAR) = 3520/220 = 16
      const fromToPcs = getDefaultConversion(from)
      const toToPcs = getDefaultConversion(to)
      return toToPcs > 0 ? fromToPcs / toToPcs : 1
    }

    // Fetch all UOMs
    const { data: allUoms, error: uomError } = await supabase
      .from('uoms')
      .select('id, code')

    if (uomError || !allUoms) {
      const fromToPcs = getDefaultConversion(from)
      const toToPcs = getDefaultConversion(to)
      return toToPcs > 0 ? fromToPcs / toToPcs : 1
    }

    const uomMap = new Map(allUoms.map(u => [u.id, u.code.toUpperCase()]))

    // Fetch all conversions for this product
    const { data: conversions, error: convError } = await supabase
      .from('product_uom_conversions')
      .select('from_uom_id, to_uom_id, conversion_factor, multiplier')
      .eq('product_id', productId)

    if (convError || !conversions || conversions.length === 0) {
      const fromToPcs = getDefaultConversion(from)
      const toToPcs = getDefaultConversion(to)
      return toToPcs > 0 ? fromToPcs / toToPcs : 1
    }

    // Build a bidirectional conversion graph
    const conversionGraph = new Map<string, Map<string, number>>()
    conversions.forEach((conv: any) => {
      const fromCode = uomMap.get(conv.from_uom_id)
      const toCode = uomMap.get(conv.to_uom_id)
      const factor = conv.conversion_factor || conv.multiplier || 1

      if (fromCode && toCode) {
        // Forward: 1 fromCode = factor toCode
        if (!conversionGraph.has(fromCode)) {
          conversionGraph.set(fromCode, new Map())
        }
        conversionGraph.get(fromCode)!.set(toCode, factor)

        // Reverse: 1 toCode = 1/factor fromCode
        if (!conversionGraph.has(toCode)) {
          conversionGraph.set(toCode, new Map())
        }
        conversionGraph.get(toCode)!.set(fromCode, 1 / factor)
      }
    })

    // BFS to find path from `from` to `to`
    const visited = new Set<string>()
    const queue: Array<{ uom: string, factor: number }> = [{ uom: from, factor: 1 }]

    while (queue.length > 0) {
      const current = queue.shift()!

      if (visited.has(current.uom)) continue
      visited.add(current.uom)

      // Found target
      if (current.uom === to) {
        return current.factor
      }

      // Explore neighbors
      const neighbors = conversionGraph.get(current.uom)
      if (neighbors) {
        neighbors.forEach((factor, nextUom) => {
          if (!visited.has(nextUom)) {
            queue.push({
              uom: nextUom,
              factor: current.factor * factor
            })
          }
        })
      }
    }

    // No path found — fallback using defaults
    const fromToPcs = getDefaultConversion(from)
    const toToPcs = getDefaultConversion(to)
    return toToPcs > 0 ? fromToPcs / toToPcs : 1

  } catch (err) {
    console.error('Error in getChainedConversion:', err)
    return 1
  }
}
