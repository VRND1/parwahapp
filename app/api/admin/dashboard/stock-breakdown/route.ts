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

        const authHeader = request.headers.get('authorization')
        if (!authHeader || !authHeader.startsWith('Bearer ')) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
        }
        const accessToken = authHeader.substring(7)
        const { data: userAuth, error: authError } = await supabase.auth.getUser(accessToken)
        if (authError || !userAuth?.user) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
        }

        const [
            inventoryRes,
            productsRes,
            categoriesRes,
            priceListsRes,
            uomsRes
        ] = await Promise.all([
            supabase.from('inventory_items').select('id, product_id, quantity'),
            supabase.from('products').select('id, product_name, sku, category_id, base_uom_id'),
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

        let totalValue = 0
        const itemsBreakdown: any[] = []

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

                const { data: uomConversions } = await supabase
                    .from('product_uom_conversions')
                    .select('product_id, from_uom_id, to_uom_id, multiplier, conversion_factor')
                    .in('product_id', productIds)

                const conversions = uomConversions || []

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

                    let qtyInPriceUom = item.quantity
                    const productConversions = conversions.filter((c: any) => c.product_id === item.product_id)

                    const isConfectionery = categoryMap[categoryId]?.toLowerCase().includes('confect')
                    const getFactor = (c: any) => isConfectionery ? (c.conversion_factor || c.multiplier || 1) : (c.multiplier || c.conversion_factor || 1)

                    if (priceUomCode === 'PCS') {
                        qtyInPriceUom = item.quantity
                    } else {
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
                                let totalFactorToPcs = 0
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
                                    // Fallback if no conversion path to PCS exists, just show raw qty
                                    qtyInPriceUom = item.quantity
                                }
                            }
                        }
                    }

                    const productTotalValue = qtyInPriceUom * unitPrice
                    totalValue += productTotalValue

                    itemsBreakdown.push({
                        product_id: product.id,
                        product_name: product.product_name,
                        sku: product.sku,
                        category_name: categoryMap[categoryId] || 'Uncategorized',
                        inventory_pcs: item.quantity,
                        qty_in_price_uom: Number(qtyInPriceUom.toFixed(2)),
                        price_uom: priceUomCode,
                        unit_price: unitPrice,
                        total_value: Number(productTotalValue.toFixed(2))
                    })
                }
            }
        }

        return NextResponse.json({
            total_value: Number(totalValue.toFixed(2)),
            breakdown: itemsBreakdown
        })

    } catch (error: any) {
        console.error('Stock breakdown API error:', error)
        return NextResponse.json(
            { error: process.env.NODE_ENV === 'development' ? (error.message || 'Internal server error') : 'Internal server error' },
            { status: 500 }
        )
    }
}
