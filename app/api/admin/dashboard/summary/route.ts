/**
 * Admin Dashboard Summary API
 * 
 * V2 Architecture: 
 * All heavy calculations, KPI aggregation, stock value maps, and UOM matching 
 * have been aggressively pushed down to PostgreSQL via an optimized RPC.
 */

import { createClient } from '@supabase/supabase-js'
import { NextResponse } from 'next/server'

export const dynamic = 'force-dynamic'

export async function GET(request: Request) {
    try {
        const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY
        const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL

        if (!serviceRoleKey || !supabaseUrl) {
            return NextResponse.json(
                { error: 'Server configuration error' },
                { status: 500 }
            )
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

        // Parse range param
        const url = new URL(request.url)
        const range = url.searchParams.get('range') || '30d'

        let rangeDays: number
        if (range === '7d') {
            rangeDays = 7
        } else if (range === '12m') {
            rangeDays = 365
        } else {
            // Default 30d
            rangeDays = 30
        }

        // ─── HIGH PERFORMANCE DATABASE EXECUTION ────────────────────────────────
        // Calls the highly optimized V2 RPC defined in supabase_dashboard_optimizations.sql
        const { data: rpcData, error: rpcError } = await supabase.rpc('get_dashboard_summary_v2', { range_days: rangeDays })

        if (rpcError || !rpcData) {
            console.error("RPC V2 Failed. Did you run the SQL migration? Error:", rpcError)
            return NextResponse.json(
                { error: 'Failed to fetch dashboard summary natively' },
                { status: 500 }
            )
        }

        return NextResponse.json(rpcData);

    } catch (error: any) {
        console.error('Dashboard summary API error:', error)
        return NextResponse.json(
            { error: process.env.NODE_ENV === 'development' ? (error.message || 'Internal server error') : 'Internal server error' },
            { status: 500 }
        )
    }
}
