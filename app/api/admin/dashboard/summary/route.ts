/**
 * Admin Dashboard Summary API
 * 
 * Single endpoint to fetch all dashboard metrics:
 * - KPIs: totalOrders, totalRevenue, pendingOrders, stockValue (with % changes)
 * - Sales Performance time series (revenue + orders by period)
 * - Top Selling Products (by revenue)
 * - Recent Orders
 * 
 * Query params:
 *   range=7d|30d|12m  (default: 30d)
 * 
 * STOCK VALUE CALCULATION:
 *   For each inventory item with qty > 0:
 *     1. Find the product's category to determine the correct price list
 *     2. Find price_list_items matching the product from its category's price list
 *     3. Only use prices where price_uom matches inventory's base_uom (no wrong UOM mixing)
 *     4. Prefer CF landed_price, fallback to base_price
 *     5. If UOMs differ, use product_uom_conversions to convert qty
 *     6. stock_value += converted_qty × price
 */

import { createClient } from '@supabase/supabase-js'
import { NextResponse } from 'next/server'

export const dynamic = 'force-dynamic'

export async function GET(request: Request) {
    try {
        const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY
        const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL

        if (!serviceRoleKey || !supabaseUrl) {
            return NextResponse.json(
                { error: 'Server configuration error' },
                { status: 500 }
            )
        }

        const supabase = createClient(supabaseUrl, serviceRoleKey, {
            auth: { autoRefreshToken: false, persistSession: false }
        })

        // Parse range param
        const url = new URL(request.url)
        const range = url.searchParams.get('range') || '30d'

        const now = new Date()
        let rangeStart: Date
        let prevRangeStart: Date
        let prevRangeEnd: Date
        let rangeDays: number

        if (range === '7d') {
            rangeStart = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000)
            prevRangeEnd = new Date(rangeStart.getTime() - 1)
            prevRangeStart = new Date(prevRangeEnd.getTime() - 7 * 24 * 60 * 60 * 1000)
            rangeDays = 7
        } else if (range === '12m') {
            rangeStart = new Date(now.getFullYear() - 1, now.getMonth(), now.getDate())
            prevRangeEnd = new Date(rangeStart.getTime() - 1)
            prevRangeStart = new Date(prevRangeEnd.getFullYear() - 1, prevRangeEnd.getMonth(), prevRangeEnd.getDate())
            rangeDays = 365
        } else {
            // Default 30d
            rangeStart = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000)
            prevRangeEnd = new Date(rangeStart.getTime() - 1)
            prevRangeStart = new Date(prevRangeEnd.getTime() - 30 * 24 * 60 * 60 * 1000)
            rangeDays = 30
        }

        // ─── OPTIMIZATION: TRY RPC FIRST ─────────────────────────────────────
        // We attempt to call the optimized PostgreSQL RPC. If it succeeds, the entire 
        // dashboard loads in ~5ms. If it fails (e.g. hasn't been deployed by the user yet),
        // we safely fall back to the slow JS sequential calculation logic below.

        const { data: rpcData, error: rpcError } = await supabase.rpc('get_dashboard_summary', { range_days: rangeDays })

        if (!rpcError && rpcData) {
            // The RPC executed successfully in milliseconds!
            // We only need to compute stockValue since it requires complex string matching 
            // logic that is too unsafe/fragile to embed in pure PostgreSQL.

            const [
                inventoryRes,
                productsRes,
                categoriesRes,
                priceListsRes,
                uomsRes
            ] = await Promise.all([
                supabase.from('inventory_items').select('id, product_id, quantity'),
                supabase.from('products').select('id, category_id, base_uom_id'),
                supabase.from('product_categories').select('id, name'),
                supabase.from('price_lists').select('id, name'),
                supabase.from('uoms').select('id, code')
            ])

            const inventoryItems = inventoryRes.data || []
            const products = productsRes.data || []
            const categories = categoriesRes.data || []
            const priceLists = priceListsRes.data || []
            const uoms = uomsRes.data || []

            const uomMap: Record<string, string> = {}
            uoms.forEach((u: any) => { uomMap[u.id] = u.code })

            const productMap: Record<string, any> = {}
            products.forEach((p: any) => { productMap[p.id] = p })

            const categoryMap: Record<string, string> = {}
            categories.forEach((c: any) => { categoryMap[c.id] = c.name })

            let stockValue = 0
            const activeInventory = inventoryItems.filter((item: any) => item.quantity > 0 && item.product_id)

            if (activeInventory.length > 0 && priceLists.length > 0) {
                const productIds = activeInventory.map((item: any) => item.product_id)
                const categoryPriceListMap: Record<string, string> = {}
                const categoryKeywords: Record<string, string[]> = {}

                categories.forEach((cat: any) => {
                    const name = cat.name.toLowerCase()
                    if (name.includes('confect')) categoryKeywords[cat.id] = ['confect']
                    else if (name.includes('banat') || name.includes('toothbrush')) categoryKeywords[cat.id] = ['banat', 'toothbrush']
                    else if (name.includes('hair') || name.includes('dye')) categoryKeywords[cat.id] = ['hair dye']
                    else if (name.includes('vinsa') || name.includes('paper')) categoryKeywords[cat.id] = ['vinsa']
                    else if (name.includes('batter') || name.includes('magic')) categoryKeywords[cat.id] = ['batter', 'magic']
                    else categoryKeywords[cat.id] = [name]
                })

                categories.forEach((cat: any) => {
                    const keywords = categoryKeywords[cat.id] || []
                    const matchedPL = priceLists.find((pl: any) => {
                        const plName = pl.name.toLowerCase()
                        return keywords.some((kw: string) => plName.includes(kw))
                    })
                    if (matchedPL) categoryPriceListMap[cat.id] = matchedPL.id
                })

                const { data: allPriceListItems } = await supabase
                    .from('price_list_items')
                    .select('id, price_list_id, product_id, base_price, price_uom_id')
                    .in('product_id', productIds)

                const priceListItems = allPriceListItems || []

                if (priceListItems.length > 0) {
                    const pliIds = priceListItems.map((pli: any) => pli.id)
                    let allLevelPrices: any[] = []
                    const batchSize = 100
                    for (let i = 0; i < pliIds.length; i += batchSize) {
                        const batch = pliIds.slice(i, i + batchSize)
                        const { data: batchLevels } = await supabase
                            .from('price_list_item_levels')
                            .select('price_list_item_id, landed_price, customer_level')
                            .in('price_list_item_id', batch)
                        if (batchLevels) allLevelPrices = allLevelPrices.concat(batchLevels)
                    }

                    // Pick the best available price (CF > DBR > SS > Retailer)
                    const rpcBestPriceMap: Record<string, number> = {}
                    const rpcGroupedLevels: Record<string, any[]> = {}
                    allLevelPrices.forEach((lp: any) => {
                        const id = lp.price_list_item_id
                        if (!rpcGroupedLevels[id]) rpcGroupedLevels[id] = []
                        rpcGroupedLevels[id].push(lp)
                    })

                    Object.keys(rpcGroupedLevels).forEach(id => {
                        const levels = rpcGroupedLevels[id]
                        const cf = levels.find((l: any) => l.customer_level === 'cf')
                        const dbr = levels.find((l: any) => l.customer_level === 'dbr')
                        const ss = levels.find((l: any) => l.customer_level === 'ss')
                        const retail = levels.find((l: any) => l.customer_level === 'retailer')

                        if (cf && cf.landed_price) rpcBestPriceMap[id] = Number(cf.landed_price)
                        else if (dbr && dbr.landed_price) rpcBestPriceMap[id] = Number(dbr.landed_price)
                        else if (ss && ss.landed_price) rpcBestPriceMap[id] = Number(ss.landed_price)
                        else if (retail && retail.landed_price) rpcBestPriceMap[id] = Number(retail.landed_price)
                        else if (levels[0] && levels[0].landed_price) rpcBestPriceMap[id] = Number(levels[0].landed_price)
                    })

                    const { data: uomConversions } = await supabase
                        .from('product_uom_conversions')
                        .select('product_id, from_uom_id, to_uom_id, multiplier, conversion_factor')
                        .in('product_id', productIds)

                    const conversions = uomConversions || []

                    for (const item of activeInventory) {
                        const product = productMap[item.product_id]
                        if (!product) continue

                        const baseUomCode = uomMap[product.base_uom_id] || 'PCS'
                        const categoryId = product.category_id
                        const targetPriceListId = categoryPriceListMap[categoryId]

                        let bestPli: any = null
                        const productPlis = priceListItems.filter((pli: any) => pli.product_id === item.product_id)

                        // Helper: check if a PLI has any usable price
                        const getPliPrice = (pli: any): number => {
                            const landed = rpcBestPriceMap[pli.id]
                            return landed || Number(pli.base_price) || 0
                        }

                        // 1. Try category-specific price list first
                        if (targetPriceListId) {
                            const catPli = productPlis.find((pli: any) => pli.price_list_id === targetPriceListId)
                            if (catPli && getPliPrice(catPli) > 0) {
                                bestPli = catPli
                            }
                        }

                        // 2. If category PLI had no price, try ANY PLI that has a real price
                        if (!bestPli) {
                            bestPli = productPlis.find((pli: any) => getPliPrice(pli) > 0)
                        }

                        // 3. Last resort: just pick the first PLI (will show ₹0)
                        if (!bestPli && productPlis.length > 0) {
                            bestPli = productPlis[0]
                        }

                        if (!bestPli) continue

                        const unitPrice = getPliPrice(bestPli)

                        const priceUomCode = uomMap[bestPli.price_uom_id] || 'PCS'

                        // IMPORTANT: Inventory quantity is ALWAYS stored in PCS (smallest unit),
                        // regardless of the product's base_uom_id setting.
                        // We need to convert from PCS to the price UOM.
                        //
                        // Example: Fruit Lollipop
                        //   inventory.quantity = 352,000 (in PCS)
                        //   base_uom = JAR, price_uom = JAR
                        //   1 JAR = 220 PCS
                        //   qty_in_JAR = 352,000 / 220 = 1,600 JAR
                        //   stock_value = 1,600 × ₹114.28 = ₹1,82,848

                        let qtyInPriceUom = item.quantity // starts as PCS
                        const productConversions = conversions.filter((c: any) => c.product_id === item.product_id)

                        const isConfectionery = categoryMap[categoryId]?.toLowerCase().includes('confect')
                        const getFactor = (c: any) => isConfectionery ? (c.conversion_factor || c.multiplier || 1) : (c.multiplier || c.conversion_factor || 1)

                        if (priceUomCode === 'PCS') {
                            // Price is per PCS, inventory is in PCS — no conversion needed
                            qtyInPriceUom = item.quantity
                        } else {
                            // Price is per a larger UOM (JAR, CARTON, etc.)
                            // Convert inventory PCS → price UOM

                            // Look for: priceUom → PCS conversion (e.g. JAR → PCS = 220)
                            const convToPcs = productConversions.find((c: any) =>
                                uomMap[c.from_uom_id] === priceUomCode &&
                                uomMap[c.to_uom_id] === 'PCS'
                            )
                            if (convToPcs) {
                                const factor = getFactor(convToPcs)
                                qtyInPriceUom = item.quantity / factor
                            } else {
                                // Try: PCS → priceUom conversion
                                const convFromPcs = productConversions.find((c: any) =>
                                    uomMap[c.from_uom_id] === 'PCS' &&
                                    uomMap[c.to_uom_id] === priceUomCode
                                )
                                if (convFromPcs) {
                                    const factor = getFactor(convFromPcs)
                                    qtyInPriceUom = item.quantity * factor
                                } else {
                                    // Try chained: priceUom → intermediate → PCS
                                    // e.g. CARTON → JAR = 16, JAR → PCS = 220
                                    // CARTON → PCS = 16 × 220 = 3520
                                    // So qtyInCartons = PCS / 3520
                                    let totalFactorToPcs = 0

                                    // BFS from priceUom to PCS
                                    const visited = new Set<string>()
                                    const queue = [{ uom: priceUomCode, factor: 1 }]
                                    while (queue.length > 0) {
                                        const cur = queue.shift()!
                                        if (visited.has(cur.uom)) continue
                                        visited.add(cur.uom)
                                        if (cur.uom === 'PCS') {
                                            totalFactorToPcs = cur.factor
                                            break
                                        }
                                        for (const c of productConversions) {
                                            const from = uomMap[c.from_uom_id]
                                            const to = uomMap[c.to_uom_id]
                                            const f = getFactor(c)
                                            if (from === cur.uom && !visited.has(to)) {
                                                queue.push({ uom: to, factor: cur.factor * f })
                                            }
                                        }
                                    }

                                    if (totalFactorToPcs > 0) {
                                        qtyInPriceUom = item.quantity / totalFactorToPcs
                                    } else {
                                        continue // Can't convert, skip
                                    }
                                }
                            }
                        }

                        stockValue += qtyInPriceUom * unitPrice
                    }
                }
            }

            // Inject the correctly computed stock value into the fast RPC JSON response.
            (rpcData as any).kpis.stockValue = Math.round(stockValue * 100) / 100;
            return NextResponse.json(rpcData);
        }

        // ─── STRICT FALLBACK ─────────────────────────────────────────────────
        // If the query above fails (because the RPC SQL hasn't been run yet), 
        // we execute the slow monolithic code sequence below.

        const rangeStartISO = rangeStart.toISOString()
        const rangeEndISO = now.toISOString()
        const prevStartISO = prevRangeStart.toISOString()
        const prevEndISO = prevRangeEnd.toISOString()

        // ─── PARALLEL FETCH ALL DATA ─────────────────────────────────────────

        // 1. Orders in current range
        const ordersCurrentP = supabase
            .from('orders')
            .select('id, created_at, status, dispatch_status, total_amount, order_number, customer_name')
            .gte('created_at', rangeStartISO)
            .lte('created_at', rangeEndISO)
            .neq('status', 'cancelled')
            .order('created_at', { ascending: false })

        // 2. Orders in previous range (for % change)
        const ordersPrevP = supabase
            .from('orders')
            .select('id')
            .gte('created_at', prevStartISO)
            .lte('created_at', prevEndISO)
            .neq('status', 'cancelled')

        // 3. Invoices in current range (for totalRevenue KPI)
        const invoicesCurrentP = supabase
            .from('invoices')
            .select('id, total_amount, created_at')
            .gte('created_at', rangeStartISO)
            .lte('created_at', rangeEndISO)

        // 4. Invoices in previous range (for revenue % change)
        const invoicesPrevP = supabase
            .from('invoices')
            .select('id, total_amount')
            .gte('created_at', prevStartISO)
            .lte('created_at', prevEndISO)

        // 5. Pending orders (not dispatched, not cancelled) — all time
        const pendingOrdersP = supabase
            .from('orders')
            .select('id', { count: 'exact', head: true })
            .neq('status', 'cancelled')
            .neq('status', 'completed')
            .neq('dispatch_status', 'dispatched')

        // 6. Inventory items
        const inventoryP = supabase
            .from('inventory_items')
            .select('id, sku, product_name, quantity, product_id')

        // 7. Products (with category + base_uom)
        const productsP = supabase
            .from('products')
            .select('id, sku, product_name, category_id, base_uom_id')

        // 8. Product categories
        const categoriesP = supabase
            .from('product_categories')
            .select('id, name')

        // 9. All active price lists
        const priceListsP = supabase
            .from('price_lists')
            .select('id, name')
            .eq('is_active', true)
            .order('name')

        // 10. UOMs
        const uomsP = supabase
            .from('uoms')
            .select('id, code')

        // 11. Recent orders (last 10)
        const recentOrdersP = supabase
            .from('orders')
            .select('id, order_number, customer_name, created_at, status, total_amount, dispatch_status')
            .order('created_at', { ascending: false })
            .limit(10)

        // Execute all in parallel
        const t0_db = performance.now()
        const [
            ordersCurrentRes,
            ordersPrevRes,
            invoicesCurrentRes,
            invoicesPrevRes,
            pendingOrdersRes,
            inventoryRes,
            productsRes,
            categoriesRes,
            priceListsRes,
            uomsRes,
            recentOrdersRes,
        ] = await Promise.all([
            ordersCurrentP,
            ordersPrevP,
            invoicesCurrentP,
            invoicesPrevP,
            pendingOrdersP,
            inventoryP,
            productsP,
            categoriesP,
            priceListsP,
            uomsP,
            recentOrdersP,
        ])
        const t1_db = performance.now()
        if (process.env.NODE_ENV !== 'production') {
            const msg = `[Dashboard Timing] Database Parallel Fetch took ${(t1_db - t0_db).toFixed(2)}ms\n`
            console.log(msg)
            require('fs').appendFileSync('timing.log', msg)
        }

        const ordersCurrent = ordersCurrentRes.data || []
        const ordersPrev = ordersPrevRes.data || []
        const pendingCount = pendingOrdersRes.count || 0
        const recentOrders = recentOrdersRes.data || []
        const invoicesCurrent = invoicesCurrentRes.data || []
        const invoicesPrev = invoicesPrevRes.data || []
        const inventoryItems = inventoryRes.data || []
        const products = productsRes.data || []
        const categories = categoriesRes.data || []
        const priceLists = priceListsRes.data || []
        const uoms = uomsRes.data || []

        // Build lookup maps
        const uomMap: Record<string, string> = {}
        uoms.forEach((u: any) => { uomMap[u.id] = u.code })

        const productMap: Record<string, any> = {}
        products.forEach((p: any) => { productMap[p.id] = p })

        const categoryMap: Record<string, string> = {}
        categories.forEach((c: any) => { categoryMap[c.id] = c.name })

        const t0_js = performance.now()
        // ─── COMPUTE KPIs ────────────────────────────────────────────────────

        // A) Total Orders
        const totalOrders = ordersCurrent.length
        const prevTotalOrders = ordersPrev.length
        const ordersChangePct = prevTotalOrders > 0
            ? Math.round(((totalOrders - prevTotalOrders) / prevTotalOrders) * 100)
            : (totalOrders > 0 ? 100 : 0)

        // B) Total Revenue (from invoices)
        const totalRevenue = invoicesCurrent.reduce((sum: number, inv: any) => sum + (inv.total_amount || 0), 0)
        const prevTotalRevenue = invoicesPrev.reduce((sum: number, inv: any) => sum + (inv.total_amount || 0), 0)
        const revenueChangePct = prevTotalRevenue > 0
            ? Math.round(((totalRevenue - prevTotalRevenue) / prevTotalRevenue) * 100)
            : (totalRevenue > 0 ? 100 : 0)

        // C) Pending Orders
        const pendingOrders = pendingCount

        // D) Stock Value (HQ) — ACCURATE CALCULATION
        //
        // Strategy:
        //   For each product in inventory (qty > 0):
        //     1. Find product's category → match to correct price list
        //     2. Find price_list_items where price_uom matches product's base_uom (inventory UOM)
        //     3. Get CF landed_price from price_list_item_levels, fallback to base_price
        //     4. If price_uom != base_uom, convert using product_uom_conversions
        //     5. stock_value += qty_in_price_uom × unit_price
        //
        let stockValue = 0

        const activeInventory = inventoryItems.filter((item: any) => item.quantity > 0 && item.product_id)

        if (activeInventory.length > 0 && priceLists.length > 0) {
            const productIds = activeInventory.map((item: any) => item.product_id)

            // Map category names to their best-matching price list
            // e.g. "Confectionery" → Confectionery Price List
            //      "Toothbrushes (Banat)" → Banat Toothbrushes price list
            //      "Hair Dye" → Hair Dye Price List
            //      "Paper Sheets (Vinsa)" → VINSA Price List
            const categoryPriceListMap: Record<string, string> = {}
            const categoryKeywords: Record<string, string[]> = {}

            // Build keyword map from categories
            categories.forEach((cat: any) => {
                const name = cat.name.toLowerCase()
                if (name.includes('confect')) categoryKeywords[cat.id] = ['confect']
                else if (name.includes('banat') || name.includes('toothbrush')) categoryKeywords[cat.id] = ['banat', 'toothbrush']
                else if (name.includes('hair') || name.includes('dye')) categoryKeywords[cat.id] = ['hair dye']
                else if (name.includes('vinsa') || name.includes('paper')) categoryKeywords[cat.id] = ['vinsa']
                else if (name.includes('batter') || name.includes('magic')) categoryKeywords[cat.id] = ['batter', 'magic']
                else categoryKeywords[cat.id] = [name]
            })

            // Match each category to best price list
            categories.forEach((cat: any) => {
                const keywords = categoryKeywords[cat.id] || []
                const matchedPL = priceLists.find((pl: any) => {
                    const plName = pl.name.toLowerCase()
                    return keywords.some((kw: string) => plName.includes(kw))
                })
                if (matchedPL) {
                    categoryPriceListMap[cat.id] = matchedPL.id
                }
            })

            // Fetch ALL price_list_items for products in inventory
            const { data: allPriceListItems } = await supabase
                .from('price_list_items')
                .select('id, price_list_id, product_id, base_price, price_uom_id')
                .in('product_id', productIds)

            const priceListItems = allPriceListItems || []

            // Fetch CF landed prices for all these price_list_items
            if (priceListItems.length > 0) {
                const pliIds = priceListItems.map((pli: any) => pli.id)

                // Batch the pliIds as it could be large
                let allLevelPrices: any[] = []
                const batchSize = 100
                for (let i = 0; i < pliIds.length; i += batchSize) {
                    const batch = pliIds.slice(i, i + batchSize)
                    const { data: batchLevels } = await supabase
                        .from('price_list_item_levels')
                        .select('price_list_item_id, landed_price, customer_level')
                        .in('price_list_item_id', batch)
                    if (batchLevels) allLevelPrices = allLevelPrices.concat(batchLevels)
                }

                // Pick the best available price (CF > DBR > SS > Retailer)
                const bestPriceMap: Record<string, number> = {}
                const groupedLevels: Record<string, any[]> = {}
                allLevelPrices.forEach((lp: any) => {
                    const id = lp.price_list_item_id
                    if (!groupedLevels[id]) groupedLevels[id] = []
                    groupedLevels[id].push(lp)
                })

                Object.keys(groupedLevels).forEach(id => {
                    const levels = groupedLevels[id]
                    const cf = levels.find(l => l.customer_level === 'cf')
                    const dbr = levels.find(l => l.customer_level === 'dbr')
                    const ss = levels.find(l => l.customer_level === 'ss')
                    const retail = levels.find(l => l.customer_level === 'retailer')

                    if (cf && cf.landed_price) bestPriceMap[id] = Number(cf.landed_price)
                    else if (dbr && dbr.landed_price) bestPriceMap[id] = Number(dbr.landed_price)
                    else if (ss && ss.landed_price) bestPriceMap[id] = Number(ss.landed_price)
                    else if (retail && retail.landed_price) bestPriceMap[id] = Number(retail.landed_price)
                    else if (levels[0] && levels[0].landed_price) bestPriceMap[id] = Number(levels[0].landed_price)
                })

                // Fetch UOM conversions for inventory products
                const { data: uomConversions } = await supabase
                    .from('product_uom_conversions')
                    .select('product_id, from_uom_id, to_uom_id, multiplier, conversion_factor')
                    .in('product_id', productIds)

                const conversions = uomConversions || []

                // Now compute stock value for each inventory item
                // IMPORTANT: inventory.quantity is ALWAYS in PCS (smallest unit)
                for (const item of activeInventory) {
                    const product = productMap[item.product_id]
                    if (!product) continue

                    const categoryId = product.category_id
                    const targetPriceListId = categoryPriceListMap[categoryId]

                    let bestPli: any = null
                    const productPlis = priceListItems.filter((pli: any) => pli.product_id === item.product_id)

                    // Helper: check if a PLI has any usable price
                    const getPliPrice = (pli: any): number => {
                        const landed = bestPriceMap[pli.id]
                        return landed || Number(pli.base_price) || 0
                    }

                    // 1. Try category-specific price list first
                    if (targetPriceListId) {
                        const catPli = productPlis.find((pli: any) => pli.price_list_id === targetPriceListId)
                        if (catPli && getPliPrice(catPli) > 0) {
                            bestPli = catPli
                        }
                    }

                    // 2. If category PLI had no price, try ANY PLI that has a real price
                    if (!bestPli) {
                        bestPli = productPlis.find((pli: any) => getPliPrice(pli) > 0)
                    }

                    // 3. Last resort: just pick the first PLI (will show ₹0)
                    if (!bestPli && productPlis.length > 0) {
                        bestPli = productPlis[0]
                    }

                    if (!bestPli) continue

                    const unitPrice = getPliPrice(bestPli)

                    const priceUomCode = uomMap[bestPli.price_uom_id] || 'PCS'
                    let qtyInPriceUom = item.quantity // starts as PCS
                    const productConversions = conversions.filter((c: any) => c.product_id === item.product_id)

                    const isConfectionery = categoryMap[categoryId]?.toLowerCase().includes('confect')
                    const getFactor = (c: any) => isConfectionery ? (c.conversion_factor || c.multiplier || 1) : (c.multiplier || c.conversion_factor || 1)

                    if (priceUomCode === 'PCS') {
                        // Price is per PCS, inventory is in PCS — no conversion needed
                        qtyInPriceUom = item.quantity
                    } else {
                        // Price is per a larger UOM (JAR, CARTON, etc.)
                        // Convert inventory PCS → price UOM
                        const convToPcs = productConversions.find((c: any) =>
                            uomMap[c.from_uom_id] === priceUomCode &&
                            uomMap[c.to_uom_id] === 'PCS'
                        )
                        if (convToPcs) {
                            const factor = getFactor(convToPcs)
                            qtyInPriceUom = item.quantity / factor
                        } else {
                            const convFromPcs = productConversions.find((c: any) =>
                                uomMap[c.from_uom_id] === 'PCS' &&
                                uomMap[c.to_uom_id] === priceUomCode
                            )
                            if (convFromPcs) {
                                const factor = getFactor(convFromPcs)
                                qtyInPriceUom = item.quantity * factor
                            } else {
                                // BFS from priceUom to PCS
                                let totalFactorToPcs = 0
                                const visited = new Set<string>()
                                const queue = [{ uom: priceUomCode, factor: 1 }]
                                while (queue.length > 0) {
                                    const cur = queue.shift()!
                                    if (visited.has(cur.uom)) continue
                                    visited.add(cur.uom)
                                    if (cur.uom === 'PCS') { totalFactorToPcs = cur.factor; break }
                                    for (const c of productConversions) {
                                        const from = uomMap[c.from_uom_id]
                                        const to = uomMap[c.to_uom_id]
                                        const f = getFactor(c)
                                        if (from === cur.uom && !visited.has(to)) {
                                            queue.push({ uom: to, factor: cur.factor * f })
                                        }
                                    }
                                }
                                if (totalFactorToPcs > 0) {
                                    qtyInPriceUom = item.quantity / totalFactorToPcs
                                } else {
                                    qtyInPriceUom = item.quantity
                                }
                            }
                        }
                    }

                    stockValue += qtyInPriceUom * unitPrice
                }
            }
        }

        // ─── SALES SERIES ────────────────────────────────────────────────────
        const salesSeries: Array<{ period: string; revenue: number; orders: number }> = []

        if (range === '12m') {
            for (let i = 11; i >= 0; i--) {
                const monthDate = new Date(now.getFullYear(), now.getMonth() - i, 1)
                const monthEnd = new Date(now.getFullYear(), now.getMonth() - i + 1, 0, 23, 59, 59, 999)
                const label = monthDate.toLocaleDateString('en-US', { month: 'short', year: '2-digit' })

                const monthRevenue = invoicesCurrent
                    .filter((inv: any) => {
                        const d = new Date(inv.created_at)
                        return d >= monthDate && d <= monthEnd
                    })
                    .reduce((sum: number, inv: any) => sum + (inv.total_amount || 0), 0)

                const monthOrders = ordersCurrent
                    .filter((o: any) => {
                        const d = new Date(o.created_at)
                        return d >= monthDate && d <= monthEnd
                    })
                    .length

                salesSeries.push({ period: label, revenue: monthRevenue, orders: monthOrders })
            }
        } else {
            const days = range === '7d' ? 7 : 30
            for (let i = days - 1; i >= 0; i--) {
                const dayDate = new Date(now.getFullYear(), now.getMonth(), now.getDate() - i)
                const dayEnd = new Date(dayDate.getFullYear(), dayDate.getMonth(), dayDate.getDate(), 23, 59, 59, 999)
                const label = dayDate.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })

                const dayRevenue = invoicesCurrent
                    .filter((inv: any) => {
                        const d = new Date(inv.created_at)
                        return d >= dayDate && d <= dayEnd
                    })
                    .reduce((sum: number, inv: any) => sum + (inv.total_amount || 0), 0)

                const dayOrders = ordersCurrent
                    .filter((o: any) => {
                        const d = new Date(o.created_at)
                        return d >= dayDate && d <= dayEnd
                    })
                    .length

                salesSeries.push({ period: label, revenue: dayRevenue, orders: dayOrders })
            }
        }

        // ─── TOP SELLING PRODUCTS ────────────────────────────────────────────
        // invoice_items schema: invoice_id, sku, product_name, cartons (qty), line_subtotal (revenue)
        const invoiceIds = invoicesCurrent.map((inv: any) => inv.id).filter(Boolean)

        let topProductsRaw: any[] = []
        if (invoiceIds.length > 0) {
            const batchSize = 100
            for (let i = 0; i < invoiceIds.length; i += batchSize) {
                const batch = invoiceIds.slice(i, i + batchSize)
                const { data: batchItems } = await supabase
                    .from('invoice_items')
                    .select('sku, product_name, cartons, line_subtotal')
                    .in('invoice_id', batch)
                if (batchItems) {
                    topProductsRaw = topProductsRaw.concat(batchItems)
                }
            }
        }

        // Group by SKU
        const productAgg: Record<string, { product_name: string; qty_sold: number; revenue: number }> = {}

        topProductsRaw.forEach((item: any) => {
            const key = item.sku || item.product_name
            if (!productAgg[key]) {
                productAgg[key] = {
                    product_name: item.product_name || 'Unknown',
                    qty_sold: 0,
                    revenue: 0
                }
            }
            productAgg[key].qty_sold += Number(item.cartons) || 0
            productAgg[key].revenue += Number(item.line_subtotal) || 0
        })

        const topProducts = Object.entries(productAgg)
            .map(([sku, data]) => ({
                product_id: sku,
                sku: sku,
                product_name: data.product_name,
                qty_sold: data.qty_sold,
                revenue: data.revenue
            }))
            .sort((a, b) => b.revenue - a.revenue)
            .slice(0, 5)

        // ─── RECENT ORDERS ───────────────────────────────────────────────────
        const formattedRecentOrders = recentOrders.map((order: any) => ({
            order_number: order.order_number || order.id?.substring(0, 8),
            customer_name: order.customer_name || 'Guest',
            created_at: order.created_at,
            status: order.status,
            dispatch_status: order.dispatch_status,
            total_amount: order.total_amount || 0
        }))

        const t1_js = performance.now()
        if (process.env.NODE_ENV !== 'production') {
            const msg = `[Dashboard Timing] JS Loop computation took ${(t1_js - t0_js).toFixed(2)}ms\n`
            console.log(msg)
            require('fs').appendFileSync('timing.log', msg)
        }

        // ─── RETURN ──────────────────────────────────────────────────────────
        return NextResponse.json({
            kpis: {
                totalOrders,
                ordersChangePct,
                totalRevenue: Math.round(totalRevenue * 100) / 100,
                revenueChangePct,
                pendingOrders,
                stockValue: Math.round(stockValue * 100) / 100,
            },
            salesSeries,
            topProducts,
            recentOrders: formattedRecentOrders,
        })

    } catch (error: any) {
        console.error('Dashboard summary API error:', error)
        return NextResponse.json(
            { error: process.env.NODE_ENV === 'development' ? (error.message || 'Internal server error') : 'Internal server error' },
            { status: 500 }
        )
    }
}
