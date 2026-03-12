
import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@supabase/supabase-js'

export async function DELETE(
    req: NextRequest,
    { params }: { params: Promise<{ id: string }> }
) {
    const { id: customerId } = await params
    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
    const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY

    if (!supabaseUrl || !serviceRoleKey) {
        return NextResponse.json(
            { error: 'Server configuration error' },
            { status: 500 }
        )
    }

    const supabaseAdmin: any = createClient(supabaseUrl, serviceRoleKey, {
        auth: { persistSession: false, autoRefreshToken: false }
    })

    const authHeader = req.headers.get('authorization')
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
        return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }
    const accessToken = authHeader.substring(7)
    const { data: userAuth, error: authError } = await supabaseAdmin.auth.getUser(accessToken)
    if (authError || !userAuth?.user) {
        return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    try {
        // 1. Fetch customer details
        const { data: customer, error: fetchError } = await supabaseAdmin
            .from('customers')
            .select('customer_level, auth_user_id')
            .eq('id', customerId)
            .single()

        if (fetchError || !customer) {
            return NextResponse.json(
                { error: 'Customer not found' },
                { status: 404 }
            )
        }

        const { customer_level, auth_user_id } = customer

        // 2. Delete role-specific record first (to clear FK on customers table)
        let roleDeleteError = null

        if (customer_level === 'cf') {
            const { error } = await supabaseAdmin
                .from('cfs')
                .delete()
                .eq('customer_id', customerId)
            roleDeleteError = error
        } else if (customer_level === 'ss') {
            const { error } = await supabaseAdmin
                .from('super_stockists')
                .delete()
                .eq('customer_id', customerId)
            roleDeleteError = error
        } else if (customer_level === 'dbr') {
            const { error } = await supabaseAdmin
                .from('distributors')
                .delete()
                .eq('customer_id', customerId)
            roleDeleteError = error
        }

        if (roleDeleteError) {
            // Check for hierarchy constraints (e.g. deleting CF that has SS children)
            if (roleDeleteError.code === '23503') { // foreign_key_violation
                return NextResponse.json(
                    { error: 'Cannot delete customer because they have dependent records (children). Please delete the children first.' },
                    { status: 400 }
                )
            }
            throw roleDeleteError
        }

        // 3. Delete customer record
        const { error: deleteError } = await supabaseAdmin
            .from('customers')
            .delete()
            .eq('id', customerId)

        if (deleteError) {
            throw deleteError
        }

        // 4. Delete auth user if exists
        if (auth_user_id) {
            const { error: authError } = await supabaseAdmin.auth.admin.deleteUser(auth_user_id)
            if (authError) {
                console.error('Error deleting auth user:', authError)
                // Non-fatal, proceed
            }
        }

        return NextResponse.json({ success: true })

    } catch (error: any) {
        console.error('Error deleting customer:', error)
        return NextResponse.json(
            { error: process.env.NODE_ENV === 'development' ? (error.message || 'Failed to delete customer') : 'Failed to delete customer' },
            { status: 500 }
        )
    }
}
