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

        const { data: customers, error } = await supabase
            .from('customers')
            .select('id, status, created_at, customer_level')

        if (error) throw error

        let totalActive = 0
        let newThisMonth = 0
        let inactiveCount = 0

        let premiumCount = 0
        let regularCount = 0
        let occasionalCount = 0

        const now = new Date()
        const currentMonth = now.getMonth()
        const currentYear = now.getFullYear()

        for (const c of (customers || [])) {
            const isActive = c.status === 'active'
            
            if (isActive) {
                totalActive++
            } else {
                inactiveCount++
            }

            const createdAt = new Date(c.created_at)
            if (createdAt.getMonth() === currentMonth && createdAt.getFullYear() === currentYear) {
                newThisMonth++
            }

            if (isActive) {
                if (c.customer_level === 'ss') premiumCount++
                else if (c.customer_level === 'dbr') regularCount++
                else occasionalCount++ // cf, retailer, or null
            }
        }

        // Segments map to UI
        const segments = [
            { name: 'Regular', value: regularCount, color: '#3b82f6', tailwindBg: 'bg-blue-500' },
            { name: 'Premium', value: premiumCount, color: '#10b981', tailwindBg: 'bg-green-500' },
            { name: 'Occasional', value: occasionalCount, color: '#f59e0b', tailwindBg: 'bg-orange-500' },
            { name: 'Inactive', value: inactiveCount, color: '#e5e7eb', tailwindBg: 'bg-gray-200' }
        ]

        return NextResponse.json({
            totalActive,
            newThisMonth,
            atRisk: inactiveCount, // using inactive count as "At Risk" metric for simplicity
            segments: segments.filter(s => s.value > 0) // only send ones > 0 for chart, but maybe we want all to match legend. Let's keep all.
        })

    } catch (error: any) {
        console.error('Customer Insights API error:', error)
        return NextResponse.json(
            { error: 'Failed to fetch customer insights data' },
            { status: 500 }
        )
    }
}
