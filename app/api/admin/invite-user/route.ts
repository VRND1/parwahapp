/**
 * Admin API Route: Invite User by Email
 * 
 * This route allows ONLY superadmin users to invite new users by email.
 * Since public signup is disabled, this is the secure way to add new users.
 * 
 * Authentication:
 * - Must be called with Authorization header: "Bearer <access_token>"
 * - The access token must belong to a superadmin user with active status
 * 
 * Request Body:
 * {
 *   "email": "user@example.com",
 *   "role": "operations_admin" | "finance_admin" | "mis_admin" | "readonly_admin" | "superadmin"
 * }
 * 
 * Response:
 * {
 *   "success": true,
 *   "user_id": "<uuid>"
 * }
 */

import { createClient } from '@supabase/supabase-js'
import { NextResponse } from 'next/server'

const ALLOWED_ROLES = [
  'superadmin',
  'operations_admin',
  'finance_admin',
  'mis_admin',
  'readonly_admin'
] as const

type AllowedRole = typeof ALLOWED_ROLES[number]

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
        { error: 'Missing or invalid Authorization header. Must be: Bearer <access_token>' },
        { status: 401 }
      )
    }

    const accessToken = authHeader.substring(7) // Remove "Bearer " prefix

    // Validate the caller using admin client
    const { data: callerData, error: callerError } = await supabaseAdmin.auth.getUser(accessToken)

    if (callerError || !callerData?.user) {
      return NextResponse.json(
        { error: 'Invalid or expired access token' },
        { status: 401 }
      )
    }

    const callerId = callerData.user.id

    // Confirm caller is superadmin + active by reading profiles
    const { data: callerProfile, error: profileError } = await supabaseAdmin
      .from('profiles')
      .select('role, status')
      .eq('id', callerId)
      .single()

    if (profileError || !callerProfile) {
      console.error('Error fetching caller profile:', profileError)
      return NextResponse.json(
        { error: 'Failed to verify caller permissions' },
        { status: 403 }
      )
    }

    if (callerProfile.role !== 'superadmin' || callerProfile.status !== 'active') {
      return NextResponse.json(
        { error: 'Only superadmin users can invite new users' },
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

    const { email, role } = body

    // Validate email exists
    if (!email || typeof email !== 'string' || !email.trim()) {
      return NextResponse.json(
        { error: 'Email is required and must be a non-empty string' },
        { status: 400 }
      )
    }

    // Validate role exists and is allowed
    if (!role || typeof role !== 'string') {
      return NextResponse.json(
        { error: 'Role is required and must be a string' },
        { status: 400 }
      )
    }

    if (!ALLOWED_ROLES.includes(role as AllowedRole)) {
      return NextResponse.json(
        {
          error: `Invalid role. Must be one of: ${ALLOWED_ROLES.join(', ')}`
        },
        { status: 400 }
      )
    }

    // Get the frontend URL from environment or use default
    const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000'

    // Invite the user by email
    const { data: inviteData, error: inviteError } = await supabaseAdmin.auth.admin.inviteUserByEmail(
      email.trim(),
      {
        redirectTo: `${siteUrl}/auth/confirm`
      }
    )

    if (inviteError) {
      console.error('Error inviting user:', inviteError)
      return NextResponse.json(
        { error: `Failed to invite user: ${inviteError.message}` },
        { status: 400 }
      )
    }

    if (!inviteData?.user?.id) {
      return NextResponse.json(
        { error: 'User invitation failed: No user ID returned' },
        { status: 500 }
      )
    }

    const invitedUserId = inviteData.user.id

    // Update the invited user's profiles row with role, status, and must_set_password
    const { error: updateError } = await supabaseAdmin
      .from('profiles')
      .update({
        role: role as AllowedRole,
        status: 'inactive',  // User stays inactive until they set their password
        must_set_password: true
      })
      .eq('id', invitedUserId)

    if (updateError) {
      console.error('Error updating user profile:', updateError)
      // Note: User was invited but profile update failed
      // This is a critical error but we still return a meaningful message
      return NextResponse.json(
        {
          error: 'User was invited but failed to update profile. Please update manually.',
          user_id: invitedUserId,
          warning: 'Profile update failed'
        },
        { status: 500 }
      )
    }

    // Return success response
    return NextResponse.json({
      success: true,
      user_id: invitedUserId
    })

  } catch (error: any) {
    console.error('Error in invite-user API:', error)
    return NextResponse.json(
      { error: process.env.NODE_ENV === 'development' ? (error.message || 'Internal server error') : 'Internal server error' },
      { status: 500 }
    )
  }
}

