
import { createClient } from '@supabase/supabase-js'
import dotenv from 'dotenv'
import path from 'path'

// Load env
dotenv.config({ path: path.resolve(process.cwd(), '.env.local') })

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY

if (!supabaseUrl || !supabaseKey) {
    console.error('Missing Supabase env vars')
    process.exit(1)
}

const supabase = createClient(supabaseUrl, supabaseKey)

async function debugShampoo() {
    console.log('Fetching "shampoo"...')
    const { data: products, error } = await supabase
        .from('products')
        .select('id, product_name, sku, base_uom_id')
        .ilike('product_name', '%shampoo%')

    if (error) {
        console.error('Error fetching products:', error)
        return
    }

    if (!products || products.length === 0) {
        console.log('No products found matching "shampoo"')
        return
    }

    for (const p of products) {
        console.log(`\nProduct: ${p.product_name} (SKU: ${p.sku}, ID: ${p.id})`)

        // Fetch conversions
        const { data: conversions, error: convError } = await supabase
            .from('product_uom_conversions')
            .select('*, from_uom:from_uom_id(code), to_uom:to_uom_id(code)')
            .eq('product_id', p.id)

        if (convError) {
            console.error('Error fetching conversions:', convError)
        } else {
            console.table(conversions.map((c: any) => ({
                from: c.from_uom?.code,
                to: c.to_uom?.code,
                factor: c.conversion_factor,
                mult: c.multiplier
            })))
        }

        // Check price list items
        const { data: pli } = await supabase
            .from('price_list_items')
            .select('*')
            .eq('product_id', p.id)

        if (pli && pli.length > 0) {
            console.log('Price List Items:', pli.length)
            console.table(pli)
        }
    }
}

debugShampoo()
