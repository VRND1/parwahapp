import { createClient } from '@supabase/supabase-js'
import dotenv from 'dotenv'
import path from 'path'

dotenv.config({ path: path.resolve(process.cwd(), '.env') })

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY

if (!supabaseUrl || !supabaseKey) {
    console.error('Missing Supabase env vars')
    process.exit(1)
}

const supabase = createClient(supabaseUrl, supabaseKey)

async function checkSchema() {
    const { data: cols, error } = await supabase
        .from('information_schema.columns')
        .select('column_name')
        .eq('table_name', 'order_items')

    if (error) {
        console.error('Error:', error)
        return
    }

    console.log('Columns:', cols?.map(c => c.column_name))
}

checkSchema()
