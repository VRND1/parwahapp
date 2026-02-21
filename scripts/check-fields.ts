import { createClient } from '@supabase/supabase-js'
import dotenv from 'dotenv'
import path from 'path'
dotenv.config({ path: path.resolve(process.cwd(), '.env') })
const supabase = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.SUPABASE_SERVICE_ROLE_KEY!)

async function run() {
    let { data: catCols, error: err1 } = await supabase.from('product_categories').select('*').limit(1)
    console.log('categories error:', err1?.message)
    console.log('categories columns:', catCols?.[0] ? Object.keys(catCols[0]) : 'no rows')

    let { data: prodCols, error: err2 } = await supabase.from('products').select('*').limit(1)
    console.log('products error:', err2?.message)
    console.log('products columns:', prodCols?.[0] ? Object.keys(prodCols[0]) : 'no rows')
}
run()
