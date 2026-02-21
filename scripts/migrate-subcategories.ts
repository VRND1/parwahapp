import { createClient } from '@supabase/supabase-js'
import dotenv from 'dotenv'
import path from 'path'
dotenv.config({ path: path.resolve(process.cwd(), '.env') })
const supabase = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.SUPABASE_SERVICE_ROLE_KEY!)

// Extract subcategory from product name/SKU for Confectionery category
const getSubcategory = (productName: string, sku?: string): string | null => {
    const name = productName.toLowerCase()
    const skuLower = (sku || '').toLowerCase()

    if (skuLower === 'conf-choco-eclairs' || skuLower === 'conf-milk-eclairs' || skuLower === 'confo-milk-eclairs') {
        return 'Eclairs'
    }
    if (name.includes('eclair')) return null
    if (skuLower === 'conf-jelly-300') return null
    if (name.startsWith('jelly')) return 'Jelly'

    if (name.endsWith('candy') || name.includes(' candy') ||
        name.includes('imli goli') || name.includes('hearties') ||
        name.includes('coco bite') || name.includes('coffee time') || name.includes('juicy')) {
        return 'Candies'
    }

    if (name.startsWith('enrich')) return 'Enrich'
    if (name.includes('lollipop')) return 'Lollipop'
    if (['mint ball', 'fruit ball', 'mix fruit'].some(t => name.includes(t))) {
        return 'Toffees'
    }

    return null
}

async function run() {
    // get confectionery category
    const { data: cats, error: e1 } = await supabase.from('product_categories').select('id, name').ilike('name', '%confectionery%').limit(1)
    if (e1 || !cats || cats.length === 0) {
        console.log('No Confectionery category found')
        return
    }
    const confCat = cats[0].id

    // ensure all known subcategories exist
    const subcatNames = ['Candies', 'Toffees', 'Enrich', 'Lollipop', 'Eclairs', 'Jelly']
    const subcatsMap: Record<string, string> = {}
    for (const name of subcatNames) {
        let { data: subcat } = await supabase.from('product_subcategories').select('id, name').eq('category_id', confCat).eq('name', name).maybeSingle()
        if (!subcat) {
            const { data } = await supabase.from('product_subcategories').insert({ category_id: confCat, name }).select().single()
            if (data) {
                subcat = data
            }
        }
        if (subcat) {
            subcatsMap[name] = subcat.id
        }
    }

    // get all products
    const { data: prods } = await supabase.from('products').select('id, product_name, sku').eq('category_id', confCat).is('subcategory_id', null)
    if (!prods) return

    let updated = 0
    for (const p of prods) {
        const subName = getSubcategory(p.product_name, p.sku)
        if (subName && subcatsMap[subName]) {
            await supabase.from('products').update({ subcategory_id: subcatsMap[subName] }).eq('id', p.id)
            updated++
            console.log(`Updated ${p.product_name} -> ${subName}`)
        }
    }
    console.log(`Done! Updated ${updated} products. Run this before deploying the UI changes.`)
}

run()
