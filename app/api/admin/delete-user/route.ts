/**
 * Admin API Route: Delete User Permanently
 * 
 * This route allows ONLY superadmin users to delete existing users.
 * It removes the user from both auth.users and profiles tables.
 * 
 * Authentication:
 * - Must be called with Authorization header: "Bearer <access_token>"
 * - The access token must belong to a superadmin user with active status
 * 
 * Request Body:
 * {
 *   "userId": "<uuid>"
 * }
 * 
 * Response:
 * {
 *   "success": true,
 *   "deleted_user_id": "<uuid>"
 * }
 */

import { createClient } from '@supabase/supabase-js'
import { NextResponse } from 'next/server'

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
                { error: 'Only superadmin users can delete users' },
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

        const { userId } = body

        // Validate userId exists
        if (!userId || typeof userId !== 'string' || !userId.trim()) {
            return NextResponse.json(
                { error: 'userId is required and must be a non-empty string' },
                { status: 400 }
            )
        }

        // Prevent self-deletion
        if (userId === callerId) {
            return NextResponse.json(
                { error: 'You cannot delete your own account' },
                { status: 400 }
            )
        }

        // Check if the user exists
        const { data: targetUser, error: targetUserError } = await supabaseAdmin.auth.admin.getUserById(userId)

        if (targetUserError || !targetUser?.user) {
            return NextResponse.json(
                { error: 'User not found' },
                { status: 404 }
            )
        }

        // Delete the profile first (if exists)
        const { error: profileDeleteError } = await supabaseAdmin
            .from('profiles')
            .delete()
            .eq('id', userId)

        if (profileDeleteError) {
            console.error('Error deleting profile:', profileDeleteError)
            // Continue anyway - we still want to delete the auth user
        }

        // Delete the user from auth.users using admin API
        const { error: deleteError } = await supabaseAdmin.auth.admin.deleteUser(userId)

        if (deleteError) {
            console.error('Error deleting user from auth:', deleteError)
            return NextResponse.json(
                { error: `Failed to delete user: ${deleteError.message}` },
                { status: 500 }
            )
        }

        // Return success response
        return NextResponse.json({
            success: true,
            deleted_user_id: userId
        })

    } catch (error: any) {
        console.error('Error in delete-user API:', error)
        return NextResponse.json(
            { error: process.env.NODE_ENV === 'development' ? (error.message || 'Internal server error') : 'Internal server error' },
            { status: 500 }
        )
    }
}
