import { createClient } from '@supabase/supabase-js'
import { NextResponse } from 'next/server'

export const dynamic = 'force-dynamic'

export async function GET(request: Request) {
    try {
        const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY
        const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL

        if (!serviceRoleKey || !supabaseUrl) {
            return NextResponse.json({ error: 'Server configuration error' }, { status: 500 })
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

        // Fetch recent dispatch activities, order by recently updated or created
        const { data, error } = await supabase
            .from('v_dispatch_register')
            .select('*')
            .order('dispatch_updated_at', { ascending: false, nullsFirst: false })
            .limit(100)

        if (error) throw error

        let pendingCount = 0
        let deliveredCount = 0
        
        const pendingItems: any[] = []
        const deliveredItems: any[] = []

        for (const row of (data || [])) {
            const isDispatched = row.dispatch_status === 'dispatched'
            const isPending = row.dispatch_status === 'pending' || row.dispatch_status === 'not_dispatched'

            // Count totals based on status
            if (isDispatched) deliveredCount++
            else if (isPending) pendingCount++

            // Populate the respective array to 5
            const uiItem = {
                id: row.invoice_number || row.order_id?.slice(0, 8).toUpperCase() || 'UNKNOWN',
                customer: row.customer_name || 'N/A',
                route: row.price_list_name || 'Standard Route',
                status: isDispatched ? 'Delivered' : 'Pending',
                direction: isDispatched ? 'outbound' : 'pending'
            }

            if (isDispatched && deliveredItems.length < 5) {
                deliveredItems.push(uiItem)
            } else if (isPending && pendingItems.length < 5) {
                pendingItems.push(uiItem)
            }
        }

        return NextResponse.json({
            summary: {
                pendingCount,
                deliveredCount
            },
            items: {
                pending: pendingItems,
                delivered: deliveredItems
            }
        })

    } catch (error: any) {
        console.error('Dispatch Status API error:', error)
        return NextResponse.json(
            { error: 'Failed to fetch dispatch data' },
            { status: 500 }
        )
    }
}
