/**
 * Admin API Route: Update Customer User (Password Reset / Update)
 * 
 * This route allows superadmin to:
 * - Reset/change a customer's password
 * - Update customer profile details
 * 
 * Authentication:
 * - Must be called with Authorization header: "Bearer <access_token>"
 * - The access token must belong to a superadmin user
 * 
 * Request Body:
 * {
 *   "customer_id": "<uuid>",
 *   "auth_user_id": "<uuid>",
 *   "new_password": "newPassword123" (optional),
 *   "name": "Updated Name" (optional),
 *   "phone": "1234567890" (optional),
 *   "address": "New Address" (optional),
 *   "customer_level": "cf" (optional),
 *   "gstin": "27ABCDE1234F2Z5" (optional),
 *   "status": "active" | "inactive" (optional),
 *   "email": "new@email.com" (optional - for updating email)
 * }
 */

import { createClient } from '@supabase/supabase-js'
import { NextResponse } from 'next/server'

export async function POST(request: Request) {
  try {
    const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY
    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL

    if (!serviceRoleKey || !supabaseUrl) {
      return NextResponse.json(
        { error: 'Server configuration error' },
        { status: 500 }
      )
    }

    const supabaseAdmin: any = createClient(supabaseUrl, serviceRoleKey, {
      auth: {
        autoRefreshToken: false,
        persistSession: false
      }
    })

    // Validate caller is superadmin
    const authHeader = request.headers.get('authorization')
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return NextResponse.json(
        { error: 'Missing or invalid Authorization header' },
        { status: 401 }
      )
    }

    const accessToken = authHeader.substring(7)
    const { data: callerData, error: callerError } = await supabaseAdmin.auth.getUser(accessToken)

    if (callerError || !callerData?.user) {
      return NextResponse.json(
        { error: 'Invalid or expired access token' },
        { status: 401 }
      )
    }

    const { data: callerProfile } = await supabaseAdmin
      .from('profiles')
      .select('role, status')
      .eq('id', callerData.user.id)
      .single()

    if (!callerProfile || callerProfile.role !== 'superadmin' || callerProfile.status !== 'active') {
      return NextResponse.json(
        { error: 'Only active superadmin users can update customer accounts' },
        { status: 403 }
      )
    }

    // Read body
    let body
    try {
      body = await request.json()
    } catch {
      return NextResponse.json(
        { error: 'Invalid JSON in request body' },
        { status: 400 }
      )
    }

    const { customer_id, auth_user_id, new_password, name, phone, address, customer_level, gstin, status, email } = body

    if (!customer_id) {
      return NextResponse.json(
        { error: 'customer_id is required' },
        { status: 400 }
      )
    }

    // Update customer record in customers table
    const customerUpdate: any = {}
    if (name !== undefined) customerUpdate.name = name.trim()
    if (phone !== undefined) customerUpdate.phone = phone?.trim() || null
    if (address !== undefined) customerUpdate.address = address?.trim() || null
    if (customer_level !== undefined) customerUpdate.customer_level = customer_level
    if (gstin !== undefined) customerUpdate.gstin = gstin?.trim()?.toUpperCase() || null
    if (status !== undefined) customerUpdate.status = status
    if (email !== undefined) customerUpdate.email = email?.trim()?.toLowerCase() || null

    if (Object.keys(customerUpdate).length > 0) {
      const { error: customerUpdateError } = await supabaseAdmin
        .from('customers')
        .update(customerUpdate)
        .eq('id', customer_id)

      if (customerUpdateError) {
        console.error('Error updating customer:', customerUpdateError)
        return NextResponse.json(
          { error: `Failed to update customer: ${customerUpdateError.message}` },
          { status: 400 }
        )
      }
    }

    // If auth_user_id exists, update auth user (password, email, status)
    if (auth_user_id) {
      // Update password if provided
      if (new_password && new_password.length >= 6) {
        const { error: passwordError } = await supabaseAdmin.auth.admin.updateUserById(
          auth_user_id,
          { password: new_password }
        )

        if (passwordError) {
          console.error('Error updating password:', passwordError)
          return NextResponse.json(
            { error: `Failed to update password: ${passwordError.message}` },
            { status: 400 }
          )
        }
      }

      // Update email if changed
      if (email) {
        const { error: emailError } = await supabaseAdmin.auth.admin.updateUserById(
          auth_user_id,
          { email: email.trim().toLowerCase(), email_confirm: true }
        )

        if (emailError) {
          console.error('Error updating email:', emailError)
          // Don't fail the whole request for email update
        }
      }

      // Update profile status if changed
      if (status !== undefined) {
        const { error: profileUpdateError } = await supabaseAdmin
          .from('profiles')
          .update({
            status: status,
            ...(name ? { full_name: name.trim() } : {})
          })
          .eq('id', auth_user_id)

        if (profileUpdateError) {
          console.error('Error updating profile:', profileUpdateError)
        }
      }
    }

    return NextResponse.json({
      success: true,
      customer_id: customer_id
    })

  } catch (error: any) {
    console.error('Error in update-customer-user API:', error)
    return NextResponse.json(
      { error: process.env.NODE_ENV === 'development' ? (error.message || 'Internal server error') : 'Internal server error' },
      { status: 500 }
    )
  }
}
