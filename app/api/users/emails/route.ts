import { createClient } from '@supabase/supabase-js'
import { NextResponse } from 'next/server'

export async function POST(request: Request) {
  try {
    const { userIds } = await request.json()

    if (!userIds || !Array.isArray(userIds)) {
      return NextResponse.json({ error: 'User IDs array required' }, { status: 400 })
    }

    // Check for service role key
    const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY
    if (!serviceRoleKey) {
      console.error('SUPABASE_SERVICE_ROLE_KEY is not set')
      return NextResponse.json({ error: 'Server configuration error' }, { status: 500 })
    }

    // Use service role key for admin access
    const supabaseAdmin: any = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      serviceRoleKey
    )

    // --- Validate Authorization ---
    const authHeader = request.headers.get('authorization')
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }
    const accessToken = authHeader.substring(7)
    const { data: userAuth, error: authError } = await supabaseAdmin.auth.getUser(accessToken)
    if (authError || !userAuth?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const emailMap: Record<string, string> = {}

    // Fetch emails for all user IDs
    for (const userId of userIds) {
      try {
        const { data: user, error } = await supabaseAdmin.auth.admin.getUserById(userId)
        if (!error && user?.user?.email) {
          emailMap[userId] = user.user.email
        }
      } catch (err) {
        console.error(`Error fetching email for user ${userId}:`, err)
      }
    }

    return NextResponse.json({ emails: emailMap })
  } catch (error: any) {
    console.error('Error in emails API:', error)
    return NextResponse.json({ error: process.env.NODE_ENV === 'development' ? (error.message || 'Internal server error') : 'Internal server error' }, { status: 500 })
  }
}

