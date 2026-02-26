import { createClient } from '@supabase/supabase-js'
import dotenv from 'dotenv'
dotenv.config()

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY!

const supabase = createClient(supabaseUrl, supabaseServiceKey)

async function cleanupOrders() {
    console.log('Cleaning up all draft orders without total_amount != 100 (which we created)...')

    // We'll delete orders that match the conditions we used earlier (total_amount=100, pending invoice, not dispatched, draft)
    const { data: toDelete, error: fetchErr } = await supabase
        .from('orders')
        .select('id')
        .eq('status', 'draft')
        .eq('total_amount', 100)
        .eq('invoice_status', 'pending')
        .eq('dispatch_status', 'not_dispatched')

    if (fetchErr) {
        console.error('Error fetching orders:', fetchErr)
        return
    }

    if (!toDelete || toDelete.length === 0) {
        console.log('No test orders found to clean up.')
        return
    }

    console.log(`Found ${toDelete.length} test orders to delete. Deleting...`)

    const ids = toDelete.map(row => row.id)

    const { error: delErr } = await supabase
        .from('orders')
        .delete()
        .in('id', ids)

    if (delErr) {
        console.error('Error deleting orders:', delErr)
        return
    }

    console.log(`Successfully deleted ${toDelete.length} test orders!`)
}

cleanupOrders()
