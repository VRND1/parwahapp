import { createClient } from '@supabase/supabase-js'
import { NextResponse } from 'next/server'

export const dynamic = 'force-dynamic' // Ensure exact numbers never get stuck in cache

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

        const [invRes, prodRes] = await Promise.all([
            supabase.from('inventory_items').select('id, product_id, sku, product_name, quantity').lte('quantity', 25).order('quantity', { ascending: true }),
            supabase.from('products').select('id, product_name, sku, is_active')
        ])

        if (invRes.error) throw invRes.error
        if (prodRes.error) throw prodRes.error

        const products = prodRes.data || []
        const activeProductIds = new Set(products.filter(p => p.is_active).map(p => p.id))
        const activeProductSkus = new Set(products.filter(p => p.is_active).map(p => p.sku))

        let totalAlerts = 0;
        const alerts = []

        for (const item of (invRes.data || [])) {
            const product = products.find(p => p.id === item.product_id || p.sku === item.sku)
            
            // Skip inactive products, or products that could not be mapped
            if (!product || !product.is_active) continue

            const qty = Number(item.quantity) || 0
            const name = product.product_name || item.product_name || 'Unknown Product'
            const sku = product.sku || item.sku || 'N/A'
            
            totalAlerts++;
            
            // Limit to top 5 alerts for the dashboard display
            if (alerts.length >= 5) continue;

            let type: 'critical' | 'warning' | 'info' = 'info'
            let actionLabel: 'Reorder' | 'Review' = 'Review'
            
            if (qty <= 0) {
                type = 'critical'
                actionLabel = 'Reorder'
            } else if (qty <= 10) {
                type = 'warning'
                actionLabel = 'Reorder'
            }

            alerts.push({
                id: item.id,
                type,
                title: name,
                subtitle: `${qty <= 0 ? 'Out of stock' : 'Only ' + qty + ' units left'} • ${sku}`,
                actionLabel
            })
        }

        return NextResponse.json({
            totalAlerts,
            alerts
        })

    } catch (error: any) {
        console.error('Inventory Alerts API error:', error)
        return NextResponse.json(
            { error: 'Failed to fetch inventory alerts data', details: error.message || error },
            { status: 500 }
        )
    }
}
