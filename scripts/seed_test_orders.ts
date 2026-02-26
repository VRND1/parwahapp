import { createClient } from '@supabase/supabase-js'
import dotenv from 'dotenv'

dotenv.config()

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY!

if (!supabaseUrl || !supabaseServiceKey) {
    console.error('Missing Supabase environment variables! Ensure .env file is present with NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY')
    process.exit(1)
}

const supabase = createClient(supabaseUrl, supabaseServiceKey)

async function seedOrders() {
    console.log('Fetching necessary data to create orders...')

    // 1. Get a customer to assign orders to
    const { data: profiles, error: profileErr } = await supabase
        .from('profiles')
        .select('id')
        .eq('role', 'customer')
        .limit(1)

    if (profileErr || !profiles || profiles.length === 0) {
        console.error('Error fetching customer profile:', profileErr)
        console.log('Please ensure at least one active customer exists.')
        return
    }

    const customerProfileId = profiles[0].id

    const { data: customers, error: customerErr } = await supabase
        .from('customers')
        .select('id')
        .eq('profile_id', customerProfileId)
        .limit(1)

    if (customerErr || !customers || customers.length === 0) {
        console.error('Error fetching customer record:', customerErr)
        return
    }
    const customerId = customers[0].id

    // 2. Get some products and their inventory to create order items
    const { data: inventoryItems, error: invErr } = await supabase
        .from('inventory')
        .select('*')
        .gt('quantity', 0)
        .limit(5)

    if (invErr || !inventoryItems || inventoryItems.length === 0) {
        console.error('Error fetching inventory items:', invErr)
        return
    }

    // 3. Get generic active UOM
    const { data: uoms, error: uomErr } = await supabase
        .from('uoms')
        .select('id')
        .eq('is_active', true)
        .limit(1)

    if (uomErr || !uoms || uoms.length === 0) {
        console.error('Error fetching UOMs:', uomErr)
        return
    }
    const uomId = uoms[0].id

    console.log(`Found Customer ID: ${customerId}`)
    console.log(`Creating 100 test orders for testing pagination...`)

    let successCount = 0

    // We will insert orders sequentially to avoid overwhelming rate limits
    for (let i = 1; i <= 100; i++) {
        // Pick a random product from our fetched inventory
        const randomInv = inventoryItems[Math.floor(Math.random() * inventoryItems.length)]

        // Create the order
        const { data: orderData, error: orderErr } = await supabase
            .from('orders')
            .insert({
                customer_id: customerId,
                created_by: customerProfileId,
                seller_id: null,
                status: 'draft',
                total_amount: Math.floor(Math.random() * 5000) + 100, // Random amount between 100 - 5100
                invoice_status: 'pending',
                dispatch_status: 'not_dispatched',
                internal_remarks: `TEST ORDER ${i} - Do not process`,
                brand_id: null
            })
            .select()
            .single()

        if (orderErr) {
            console.error(`Error creating order ${i}:`, orderErr)
            continue
        }

        // Create 1 order item for this order
        const { error: itemErr } = await supabase
            .from('order_items')
            .insert({
                order_id: orderData.id,
                category_id: randomInv.category_id,
                product_id: randomInv.product_id,
                order_uom_id: uomId,
                quantity: Math.floor(Math.random() * 5) + 1, // 1 to 5 items
                unit_price: 100,
                total_price: 100 * (Math.floor(Math.random() * 5) + 1),
                status: 'draft'
            })

        if (itemErr) {
            console.error(`Error creating order item for order ${i}:`, itemErr)
        } else {
            successCount++
            if (i % 10 === 0) {
                console.log(`Created ${i}/100 test orders...`)
            }
        }
    }

    console.log(`\nSuccessfully created ${successCount} test orders!`)
    console.log('You can now check the Orders page to see pagination in action.')
}

seedOrders()
