/**
 * Admin API Route: Create Customer with Login Credentials
 * 
 * This route allows ONLY superadmin users to create customer accounts
 * with email/password credentials for the customer-facing app.
 * 
 * Flow:
 * 1. Create Supabase Auth user with email + password
 * 2. Create customer record in customers table
 * 3. Update profile with role='customer' and customer_id link
 * 
 * Authentication:
 * - Must be called with Authorization header: "Bearer <access_token>"
 * - The access token must belong to a superadmin user with active status
 * 
 * Request Body:
 * {
 *   "email": "customer@example.com",
 *   "password": "securePassword123",
 *   "name": "Customer Name",
 *   "phone": "1234567890",
 *   "address": "Customer Address",
 *   "customer_level": "cf" | "ss" | "dbr" | "retailer",
 *   "gstin": "27ABCDE1234F2Z5" (optional),
 *   "status": "active" | "inactive"
 * }
 */

import { createClient } from '@supabase/supabase-js'
import { NextResponse } from 'next/server'

const ALLOWED_LEVELS = ['cf', 'ss', 'dbr', 'retailer'] as const

export async function POST(request: Request) {
  try {
    // Check for service role key
    const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY
    if (!serviceRoleKey) {
      console.error('SUPABASE_SERVICE_ROLE_KEY is not set')
      return NextResponse.json(
        { error: 'Server configuration error' },
        { status: 500 }
      )
    }

    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
    if (!supabaseUrl) {
      console.error('NEXT_PUBLIC_SUPABASE_URL is not set')
      return NextResponse.json(
        { error: 'Server configuration error' },
        { status: 500 }
      )
    }

    // Create admin client with service role key
    const supabaseAdmin: any = createClient(supabaseUrl, serviceRoleKey, {
      auth: {
        autoRefreshToken: false,
        persistSession: false
      }
    })

    // Read Authorization header
    const authHeader = request.headers.get('authorization')
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return NextResponse.json(
        { error: 'Missing or invalid Authorization header' },
        { status: 401 }
      )
    }

    const accessToken = authHeader.substring(7)

    // Validate the caller using admin client
    const { data: callerData, error: callerError } = await supabaseAdmin.auth.getUser(accessToken)

    if (callerError || !callerData?.user) {
      return NextResponse.json(
        { error: 'Invalid or expired access token' },
        { status: 401 }
      )
    }

    const callerId = callerData.user.id

    // Confirm caller is superadmin + active
    const { data: callerProfile, error: profileError } = await supabaseAdmin
      .from('profiles')
      .select('role, status')
      .eq('id', callerId)
      .single()

    if (profileError || !callerProfile) {
      return NextResponse.json(
        { error: 'Failed to verify caller permissions' },
        { status: 403 }
      )
    }

    if (callerProfile.role !== 'superadmin' || callerProfile.status !== 'active') {
      return NextResponse.json(
        { error: 'Only active superadmin users can create customer accounts' },
        { status: 403 }
      )
    }

    // Read JSON body
    let body
    try {
      body = await request.json()
    } catch (parseError) {
      return NextResponse.json(
        { error: 'Invalid JSON in request body' },
        { status: 400 }
      )
    }

    const { email, password, name, phone, address, customer_level, gstin, status } = body

    // Validate required fields
    if (!email || typeof email !== 'string' || !email.trim()) {
      return NextResponse.json(
        { error: 'Email is required' },
        { status: 400 }
      )
    }

    if (!password || typeof password !== 'string' || password.length < 6) {
      return NextResponse.json(
        { error: 'Password is required and must be at least 6 characters' },
        { status: 400 }
      )
    }

    if (!name || typeof name !== 'string' || !name.trim()) {
      return NextResponse.json(
        { error: 'Customer name is required' },
        { status: 400 }
      )
    }

    if (!customer_level || !ALLOWED_LEVELS.includes(customer_level)) {
      return NextResponse.json(
        { error: `Customer level is required. Must be one of: ${ALLOWED_LEVELS.join(', ')}` },
        { status: 400 }
      )
    }

    // Check if email already exists in customers table
    const { data: existingCustomer } = await supabaseAdmin
      .from('customers')
      .select('id, email')
      .eq('email', email.trim().toLowerCase())
      .maybeSingle()

    if (existingCustomer) {
      return NextResponse.json(
        { error: 'A customer with this email already exists' },
        { status: 409 }
      )
    }

    // Step 1: Create Supabase Auth user with email + password
    const { data: authData, error: authError } = await supabaseAdmin.auth.admin.createUser({
      email: email.trim().toLowerCase(),
      password: password,
      email_confirm: true, // Auto-confirm the email so they can log in immediately
      user_metadata: {
        name: name.trim(),
        customer_level: customer_level,
        is_customer: true
      }
    })

    if (authError) {
      console.error('Error creating auth user:', authError)
      return NextResponse.json(
        { error: `Failed to create user account: ${authError.message}` },
        { status: 400 }
      )
    }

    if (!authData?.user?.id) {
      return NextResponse.json(
        { error: 'User creation failed: No user ID returned' },
        { status: 500 }
      )
    }

    const authUserId = authData.user.id

    // Step 2: Create the customer record in customers table
    const customerPayload: any = {
      name: name.trim(),
      phone: phone?.trim() || null,
      address: address?.trim() || null,
      customer_level: customer_level,
      gstin: gstin?.trim()?.toUpperCase() || null,
      status: status || 'active',
      email: email.trim().toLowerCase(),
      auth_user_id: authUserId
    }

    const { data: customerData, error: customerError } = await supabaseAdmin
      .from('customers')
      .insert(customerPayload)
      .select('id')
      .single()

    if (customerError) {
      console.error('Error creating customer record:', customerError)
      // Rollback: delete the auth user we just created
      await supabaseAdmin.auth.admin.deleteUser(authUserId)
      return NextResponse.json(
        { error: `Failed to create customer record: ${customerError.message}` },
        { status: 400 }
      )
    }

    // Step 3: Update the profile with customer role and customer_id
    // The profile should have been auto-created by a trigger when the auth user was created
    // Wait briefly for the trigger to fire
    await new Promise(resolve => setTimeout(resolve, 500))

    const { error: profileUpdateError } = await supabaseAdmin
      .from('profiles')
      .update({
        role: 'customer',
        status: status || 'active',
        must_set_password: false,
        customer_id: customerData.id,
        full_name: name.trim()
      })
      .eq('id', authUserId)

    if (profileUpdateError) {
      console.error('Error updating profile:', profileUpdateError)
      // Try upsert as fallback (in case trigger didn't create the profile)
      const { error: upsertError } = await supabaseAdmin
        .from('profiles')
        .upsert({
          id: authUserId,
          role: 'customer',
          status: status || 'active',
          must_set_password: false,
          customer_id: customerData.id,
          full_name: name.trim()
        })

      if (upsertError) {
        console.error('Error upserting profile:', upsertError)
        // Don't rollback - customer and auth user are created, profile can be fixed manually
        return NextResponse.json({
          success: true,
          customer_id: customerData.id,
          auth_user_id: authUserId,
          warning: 'Customer created but profile update failed. The customer role may need to be set manually.'
        })
      }
    }

    // Return success
    return NextResponse.json({
      success: true,
      customer_id: customerData.id,
      auth_user_id: authUserId
    })

  } catch (error: any) {
    console.error('Error in create-customer-user API:', error)
    return NextResponse.json(
      { error: process.env.NODE_ENV === 'development' ? (error.message || 'Internal server error') : 'Internal server error' },
      { status: 500 }
    )
  }
}
