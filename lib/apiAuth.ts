/**
 * Centralized API Route Authentication & Authorization Guard
 *
 * Usage in route handlers:
 *   const { supabaseAdmin, user, profile } = await requireAdmin(request)
 *   const { supabaseAdmin, user, profile } = await requireAuth(request)
 *
 * Throws ApiAuthError with appropriate status codes:
 *   401 - Missing/invalid/expired token
 *   403 - Insufficient role permissions
 *   500 - Server configuration error
 */

import { createClient, SupabaseClient } from '@supabase/supabase-js'
import { NextResponse } from 'next/server'

// ─── Types ──────────────────────────────────────────────────────────

interface AuthProfile {
    id: string
    role: string
    status: string
    customer_id?: string | null
}

interface AuthResult {
    supabaseAdmin: SupabaseClient
    user: { id: string; email?: string }
    profile: AuthProfile
}

export class ApiAuthError {
    constructor(
        public readonly message: string,
        public readonly status: number
    ) { }

    toResponse(): NextResponse {
        return NextResponse.json(
            { error: this.message },
            { status: this.status }
        )
    }
}

// ─── Admin roles that are allowed to access admin routes ─────────

const ADMIN_ROLES = [
    'superadmin',
    'admin',
    'owner',
    'operations_admin',
    'finance_admin',
    'mis_admin',
] as const

// Only superadmin can perform destructive operations (create/delete users, customers)
const SUPERADMIN_ROLES = ['superadmin'] as const

// ─── Internal: Create admin client (only after auth verified) ────

function createAdminClient(): SupabaseClient {
    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
    const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY

    if (!supabaseUrl || !serviceRoleKey) {
        throw new ApiAuthError('Server configuration error', 500)
    }

    return createClient(supabaseUrl, serviceRoleKey, {
        auth: {
            autoRefreshToken: false,
            persistSession: false,
        },
    })
}

// ─── Internal: Extract and validate Bearer token ─────────────────

function extractBearerToken(request: Request): string {
    const authHeader = request.headers.get('authorization')

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
        throw new ApiAuthError(
            'Missing or invalid Authorization header. Must be: Bearer <access_token>',
            401
        )
    }

    const token = authHeader.substring(7).trim()

    if (!token) {
        throw new ApiAuthError('Empty access token', 401)
    }

    return token
}

// ─── Internal: Verify user identity and fetch profile ────────────

async function verifyCallerIdentity(
    supabaseAdmin: SupabaseClient,
    accessToken: string
): Promise<{ user: { id: string; email?: string }; profile: AuthProfile }> {
    // Step 1: Validate the token and get the user
    const { data: userData, error: userError } =
        await supabaseAdmin.auth.getUser(accessToken)

    if (userError || !userData?.user) {
        throw new ApiAuthError('Invalid or expired access token', 401)
    }

    const userId = userData.user.id

    // Step 2: Fetch the user's profile (source of truth for roles)
    const { data: profile, error: profileError } = await supabaseAdmin
        .from('profiles')
        .select('id, role, status, customer_id')
        .eq('id', userId)
        .single()

    if (profileError || !profile) {
        console.error('[apiAuth] Error fetching caller profile:', profileError)
        throw new ApiAuthError('Failed to verify caller permissions', 403)
    }

    // Step 3: Check that the user's account is active
    if (profile.status !== 'active') {
        throw new ApiAuthError(
            'Your account is inactive. Please contact an administrator.',
            403
        )
    }

    return {
        user: { id: userId, email: userData.user.email },
        profile: profile as AuthProfile,
    }
}

// ─── Public: Require any authenticated user ──────────────────────

/**
 * Verifies that the request is from an authenticated, active user.
 * Returns the admin Supabase client, user info, and profile.
 *
 * Use for routes that any logged-in user should be able to access.
 */
export async function requireAuth(request: Request): Promise<AuthResult> {
    const accessToken = extractBearerToken(request)
    const supabaseAdmin = createAdminClient()
    const { user, profile } = await verifyCallerIdentity(
        supabaseAdmin,
        accessToken
    )

    return { supabaseAdmin, user, profile }
}

// ─── Public: Require admin role ──────────────────────────────────

/**
 * Verifies that the request is from an authenticated, active user
 * with an admin-level role (any admin type).
 *
 * Use for routes that require admin privileges but not necessarily superadmin.
 */
export async function requireAdmin(request: Request): Promise<AuthResult> {
    const result = await requireAuth(request)

    if (!(ADMIN_ROLES as readonly string[]).includes(result.profile.role)) {
        throw new ApiAuthError(
            'Insufficient permissions. Admin role required.',
            403
        )
    }

    return result
}

// ─── Public: Require superadmin role ─────────────────────────────

/**
 * Verifies that the request is from an authenticated, active superadmin.
 *
 * Use for destructive operations: creating/deleting users, customers, etc.
 */
export async function requireSuperadmin(
    request: Request
): Promise<AuthResult> {
    const result = await requireAuth(request)

    if (!(SUPERADMIN_ROLES as readonly string[]).includes(result.profile.role)) {
        throw new ApiAuthError(
            'Only superadmin users can perform this action.',
            403
        )
    }

    return result
}

// ─── Public: Safe error response helper ──────────────────────────

/**
 * Returns a safe JSON error response.
 * In production: hides internal error details.
 * In development: includes error message for debugging.
 */
export function safeErrorResponse(
    error: unknown,
    fallbackMessage = 'Internal server error'
): NextResponse {
    // If it's our known auth error, return it directly
    if (error instanceof ApiAuthError) {
        return error.toResponse()
    }

    const isDev = process.env.NODE_ENV === 'development'
    const errorMessage =
        error instanceof Error ? error.message : 'Unknown error'

    // Always log server-side for debugging
    console.error(`[API Error] ${fallbackMessage}:`, errorMessage)

    return NextResponse.json(
        {
            error: isDev ? errorMessage : fallbackMessage,
        },
        { status: 500 }
    )
}

// ─── Public: UUID validation ─────────────────────────────────────

const UUID_REGEX =
    /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i

export function isValidUUID(value: string): boolean {
    return UUID_REGEX.test(value)
}
