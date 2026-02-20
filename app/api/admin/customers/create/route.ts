import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@supabase/supabase-js'

export async function POST(req: NextRequest) {
    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
    const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY

    if (!supabaseUrl || !serviceRoleKey) {
        console.error('[create customer] Missing env vars')
        return NextResponse.json(
            { error: 'Server configuration error: missing environment variables' },
            { status: 500 }
        )
    }

    let authUserId: string | null = null
    let supabaseAdmin: any = null

    try {
        const body = await req.json()
        const { customer_level, name, phone, address, gstin, email, password, cf_state_id } = body

        const isHierarchyLevel = ['cf', 'ss', 'dbr'].includes(customer_level)

        // --- Validation ---
        
        // 1. Check login credentials if provided or if it's a hierarchy level (which mandated it before)
        // For now, we'll mandate it for everyone if the user wants "apps for customers"
        // But to be safe and flexible: IF email/pass provided, validate them. 
        // IF it was a hierarchy level, we previously mandated it. 
        // The user request implies we WANT auth for everyone.
        
        // Let's just validate email/pass if they are non-empty Strings OR if we strictly require them.
        // Given the requirement "credentials should be store", we should likely ensure email/pass are present.
        
        if (!email?.trim() || !password) {
             return NextResponse.json(
                { error: 'Login email and password are required for all customers' },
                { status: 400 }
            )
        }

        // 2. State validation (Specific to Hierarchy Levels)
        if (isHierarchyLevel && !cf_state_id) {
            return NextResponse.json(
                { error: 'State is required for CF, SS, and DBR levels' },
                { status: 400 }
            )
        }

        supabaseAdmin = createClient(supabaseUrl, serviceRoleKey, {
            auth: { persistSession: false, autoRefreshToken: false }
        })

        // --- Create auth user if needed ---
        if (email?.trim() && password) {
            const { data: authData, error: authError } = await supabaseAdmin.auth.admin.createUser({
                email: email.trim(),
                password,
                email_confirm: true
            })

            if (authError) {
                console.error('[create customer] Auth error:', authError.message)
                return NextResponse.json({ error: authError.message }, { status: 400 })
            }

            authUserId = authData.user.id
            console.log('[create customer] Auth user created:', authUserId)
        }

        // --- Resolve state name → UUID ---
        let resolvedStateId: string | null = null

        if (cf_state_id) {
            const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i
            if (uuidRegex.test(cf_state_id)) {
                resolvedStateId = cf_state_id
            } else {
                // Look up by name
                const { data: existingState } = await supabaseAdmin
                    .from('states').select('id').eq('name', cf_state_id).single()

                if (existingState) {
                    resolvedStateId = existingState.id
                } else {
                    // Create state
                    const { data: newState, error: stateErr } = await supabaseAdmin
                        .from('states').insert({ name: cf_state_id }).select('id').single()
                    if (stateErr || !newState) {
                        throw new Error(`Failed to create state: ${stateErr?.message}`)
                    }
                    resolvedStateId = newState.id
                }
                console.log('[create customer] State resolved:', cf_state_id, '->', resolvedStateId)
            }
        }

        // ============================================================
        // Direct table inserts (bypassing RPC to avoid hierarchy enforcement)
        // ============================================================

        // Step 1: Insert into customers table
        const { data: newCustomer, error: custErr } = await supabaseAdmin
            .from('customers')
            .insert({
                name,
                phone: phone || null,
                address: address || null,
                customer_level,
                gstin: gstin || null,
                email: email?.trim() || null,
                auth_user_id: authUserId,
                status: 'active'
            })
            .select('id')
            .single()

        if (custErr || !newCustomer) {
            console.error('[create customer] Customer insert error:', custErr?.message)
            throw new Error(`Failed to create customer: ${custErr?.message}`)
        }

        const customerId = newCustomer.id
        console.log('[create customer] Customer created:', customerId)

        // Step 2: Update profile so customer does NOT appear in Users page
        if (authUserId) {
            await new Promise(resolve => setTimeout(resolve, 500))

            const { error: profileUpdateError } = await supabaseAdmin
                .from('profiles')
                .update({
                    role: 'customer',
                    status: 'active',
                    must_set_password: false,
                    customer_id: customerId,
                    full_name: name
                })
                .eq('id', authUserId)

            if (profileUpdateError) {
                console.error('[create customer] Profile update error:', profileUpdateError.message)
                // Fallback: upsert in case trigger hasn't created the profile yet
                await supabaseAdmin
                    .from('profiles')
                    .upsert({
                        id: authUserId,
                        role: 'customer',
                        status: 'active',
                        must_set_password: false,
                        customer_id: customerId,
                        full_name: name
                    })
            }
            console.log('[create customer] Profile updated: role=customer, customer_id=', customerId)
        }

        // Step 3: Insert into level-specific table
        if (customer_level === 'cf') {
            // CF: insert into cfs with state_id and customer_id
            const { error: cfErr } = await supabaseAdmin
                .from('cfs')
                .insert({
                    name,
                    state_id: resolvedStateId,
                    customer_id: customerId,
                    phone: phone || null,
                    email: email?.trim() || null,
                    address: address || null,
                    status: 'active'
                })

            if (cfErr) {
                console.error('[create customer] CF insert error:', cfErr.message)
                throw new Error(`Failed to create CF record: ${cfErr.message}`)
            }
            console.log('[create customer] CF record created')

        } else if (customer_level === 'ss') {
            // SS: needs a cf_id. Find or create a CF in the same state.
            let cfId: string

            const { data: existingCf } = await supabaseAdmin
                .from('cfs')
                .select('id')
                .eq('state_id', resolvedStateId)
                .eq('status', 'active')
                .limit(1)
                .single()

            if (existingCf) {
                cfId = existingCf.id
                console.log('[create customer] Using existing CF in state:', cfId)
            } else {
                // Auto-create a placeholder CF for this state
                const { data: newCf, error: cfCreateErr } = await supabaseAdmin
                    .from('cfs')
                    .insert({
                        name: `Auto-CF (${cf_state_id})`,
                        state_id: resolvedStateId,
                        status: 'active'
                    })
                    .select('id')
                    .single()

                if (cfCreateErr || !newCf) {
                    throw new Error(`Failed to create CF for SS: ${cfCreateErr?.message}`)
                }
                cfId = newCf.id
                console.log('[create customer] Auto-created CF for state:', cfId)
            }

            // Insert into super_stockists
            const { error: ssErr } = await supabaseAdmin
                .from('super_stockists')
                .insert({
                    name,
                    cf_id: cfId,
                    customer_id: customerId,
                    status: 'active'
                })

            if (ssErr) {
                console.error('[create customer] SS insert error:', ssErr.message)
                throw new Error(`Failed to create Super Stockist record: ${ssErr.message}`)
            }
            console.log('[create customer] Super Stockist record created')

        } else if (customer_level === 'dbr') {
            // DBR: needs a super_stockist_id. Find or create CF + SS in the same state.
            let cfId: string
            let ssId: string

            // Find or create CF in this state
            const { data: existingCf } = await supabaseAdmin
                .from('cfs')
                .select('id')
                .eq('state_id', resolvedStateId)
                .eq('status', 'active')
                .limit(1)
                .single()

            if (existingCf) {
                cfId = existingCf.id
            } else {
                const { data: newCf, error: cfCreateErr } = await supabaseAdmin
                    .from('cfs')
                    .insert({
                        name: `Auto-CF (${cf_state_id})`,
                        state_id: resolvedStateId,
                        status: 'active'
                    })
                    .select('id')
                    .single()

                if (cfCreateErr || !newCf) {
                    throw new Error(`Failed to create CF for DBR: ${cfCreateErr?.message}`)
                }
                cfId = newCf.id
            }

            // Find or create SS under that CF
            const { data: existingSs } = await supabaseAdmin
                .from('super_stockists')
                .select('id')
                .eq('cf_id', cfId)
                .eq('status', 'active')
                .limit(1)
                .single()

            if (existingSs) {
                ssId = existingSs.id
            } else {
                const { data: newSs, error: ssCreateErr } = await supabaseAdmin
                    .from('super_stockists')
                    .insert({
                        name: `Auto-SS (${cf_state_id})`,
                        cf_id: cfId,
                        status: 'active'
                    })
                    .select('id')
                    .single()

                if (ssCreateErr || !newSs) {
                    throw new Error(`Failed to create SS for DBR: ${ssCreateErr?.message}`)
                }
                ssId = newSs.id
            }

            // Insert into distributors
            const { error: dbrErr } = await supabaseAdmin
                .from('distributors')
                .insert({
                    name,
                    super_stockist_id: ssId,
                    customer_id: customerId,
                    status: 'active'
                })

            if (dbrErr) {
                console.error('[create customer] DBR insert error:', dbrErr.message)
                throw new Error(`Failed to create Distributor record: ${dbrErr.message}`)
            }
            console.log('[create customer] Distributor record created')
        }
        // retailer: only customers table (already inserted above)

        console.log('[create customer] Success for level:', customer_level)
        return NextResponse.json({
            data: { customer_id: customerId, customer_level }
        }, { status: 200 })

    } catch (err: any) {
        console.error('[create customer] Error:', err.message || err)

        // Clean up orphan auth user on any failure
        if (authUserId && supabaseAdmin) {
            console.log('[create customer] Cleaning up auth user:', authUserId)
            await supabaseAdmin.auth.admin.deleteUser(authUserId).catch(() => { })
        }

        return NextResponse.json(
            { error: err.message || 'Internal server error' },
            { status: err.message ? 400 : 500 }
        )
    }
}
