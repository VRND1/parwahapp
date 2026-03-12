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

        // Fetch recent payments from v_payment_register
        const { data, error } = await supabase
            .from('v_payment_register')
            .select('payment_id, amount_received, customer_name, payment_date, payment_mode, status')
            .eq('status', 'POSTED')
            .order('payment_date', { ascending: false })
            .limit(5)

        if (error) throw error

        const payments = (data || []).map(row => ({
            id: row.payment_id,
            amount: new Intl.NumberFormat('en-IN', {
                style: 'currency',
                currency: 'INR',
                minimumFractionDigits: 0,
                maximumFractionDigits: 0
            }).format(row.amount_received || 0),
            customerName: row.customer_name || 'Unknown',
            date: new Date(row.payment_date).toLocaleDateString('en-IN', {
                day: '2-digit',
                month: 'short',
                year: 'numeric'
            }),
            method: row.payment_mode
        }))

        return NextResponse.json({ payments })

    } catch (error: any) {
        console.error('Recent Payments API error:', error)
        return NextResponse.json(
            { error: 'Failed to fetch recent payments data' },
            { status: 500 }
        )
    }
}
