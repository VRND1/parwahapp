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

        const { data: rows, error } = await supabase
            .from('v_outstanding_invoices')
            .select('*')
            
        if (error) throw error

        let bucket0_30 = 0
        let bucket31_60 = 0
        let bucket60Plus = 0
        
        const customerMap = new Map<string, {name: string, amount: number, maxDays: number}>()
        const now = new Date().getTime()

        for (const row of (rows || [])) {
            const invoiceDate = new Date(row.invoice_date).getTime()
            const diffDays = Math.ceil((now - invoiceDate) / (1000 * 60 * 60 * 24))
            const amount = Number(row.balance_due) || 0

            if (diffDays <= 30) {
                bucket0_30 += amount
            } else if (diffDays <= 60) {
                bucket31_60 += amount
            } else {
                bucket60Plus += amount
            }
            
            const custId = row.customer_id
            if (!customerMap.has(custId)) {
                customerMap.set(custId, { name: row.customer_name || 'Unknown', amount: 0, maxDays: 0 })
            }
            const cust = customerMap.get(custId)!
            cust.amount += amount
            if (diffDays > cust.maxDays) cust.maxDays = diffDays
        }

        const formatINR = (val: number) => {
            return new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', minimumFractionDigits: 0, maximumFractionDigits: 0 }).format(val)
        }

        const buckets = [
            { label: '0-30 Days', value: formatINR(bucket0_30), colorClass: 'bg-green-50 text-green-700' },
            { label: '31-60 Days', value: formatINR(bucket31_60), colorClass: 'bg-orange-50 text-orange-700' },
            { label: '60+ Days', value: formatINR(bucket60Plus), colorClass: 'bg-red-50 text-red-700' }
        ]

        const topCustomers = Array.from(customerMap.values())
            .sort((a, b) => b.amount - a.amount)
            .slice(0, 4)
            .map(c => {
                let status = 'On Track'
                if (c.maxDays > 60) status = 'Overdue'
                else if (c.maxDays > 30) status = 'Due Soon'

                return {
                    name: c.name,
                    daysLabel: c.maxDays > 0 ? `${c.maxDays} days` : 'Current',
                    amount: new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', minimumFractionDigits: 0, maximumFractionDigits: 0 }).format(c.amount),
                    status
                }
            })

        return NextResponse.json({
            buckets,
            customers: topCustomers
        })

    } catch (error: any) {
        console.error('Receivables API error:', error)
        return NextResponse.json(
            { error: 'Failed to fetch receivables data' },
            { status: 500 }
        )
    }
}
