/**
 * Fix VINSA and BANAT products: set price_uom_id to PCS.
 * These products have base_uom=CARTON/CASE but prices are per PCS.
 */
const { createClient } = require('@supabase/supabase-js');
require('dotenv').config();
const s = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY);
const fs = require('fs');

async function main() {
    const lines = []

    // Get PCS UOM id
    const { data: pcsUom } = await s.from('uoms').select('id').eq('code', 'PCS').maybeSingle()
    if (!pcsUom) { console.log('PCS UOM not found!'); return }
    lines.push(`PCS UOM id: ${pcsUom.id}`)

    // Get all UOMs for reference
    const { data: uoms } = await s.from('uoms').select('id, code')
    const uomMap = {}
    if (uoms) uoms.forEach(u => { uomMap[u.id] = u.code })

    // Get VINSA and BANAT products
    const { data: products } = await s.from('products')
        .select('id, product_name, base_uom_id, category_id')
        .or('product_name.ilike.%VINSA%,product_name.ilike.%BANAT%')

    if (!products || products.length === 0) {
        console.log('No VINSA/BANAT products found')
        return
    }

    lines.push(`\nFound ${products.length} VINSA/BANAT products`)

    let fixCount = 0
    for (const p of products) {
        const baseUom = uomMap[p.base_uom_id] || '?'

        // Get price list items for this product
        const { data: plis } = await s.from('price_list_items')
            .select('id, price_uom_id')
            .eq('product_id', p.id)

        for (const pli of (plis || [])) {
            const currentPriceUom = uomMap[pli.price_uom_id] || '?'

            if (pli.price_uom_id !== pcsUom.id) {
                lines.push(`FIX: ${p.product_name} - price_uom ${currentPriceUom} -> PCS`)

                const { error } = await s.from('price_list_items')
                    .update({ price_uom_id: pcsUom.id })
                    .eq('id', pli.id)

                if (error) {
                    lines.push(`  ERROR: ${error.message}`)
                } else {
                    fixCount++
                }
            } else {
                lines.push(`OK: ${p.product_name} - already PCS`)
            }
        }
    }

    lines.push(`\nDone. Fixed ${fixCount} price list items.`)
    fs.writeFileSync('diag_result.txt', lines.join('\n'), 'utf8')
    console.log(`Done. Fixed ${fixCount} items. See diag_result.txt`)
}

main().catch(e => console.error(e));
