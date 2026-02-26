import { SupabaseClient } from '@supabase/supabase-js'

export class RateLimitError extends Error {
    constructor(message = 'Too many requests') {
        super(message)
        this.name = 'RateLimitError'
    }
}

interface RateLimitParams {
    supabaseAdmin: SupabaseClient
    key: string
    limit: number
    windowSeconds: number
}

/**
 * Ensures a specific key has not exceeded its request limit within a window.
 * Uses a single select-then-upsert loop to minimize race condition issues without needing DB RPCs.
 * Throws RateLimitError on rejection.
 */
export async function rateLimitOrThrow({ supabaseAdmin, key, limit, windowSeconds }: RateLimitParams): Promise<void> {
    const now = new Date()

    // Try up to 2 times to handle race conditions safely
    let attempts = 2
    while (attempts > 0) {
        attempts--

        // 1. Fetch current counter state
        const { data: current, error: fetchError } = await supabaseAdmin
            .from('rate_limits')
            .select('count, window_start')
            .eq('key', key)
            .maybeSingle()

        // If an unexpected error occurs (e.g. table not existing yet), 
        // we log it and fail OPEN so we don't block normal traffic
        if (fetchError && fetchError.code !== 'PGRST116') {
            console.error('[RateLimit] Fetch error:', fetchError)
            return
        }

        const windowStart = current?.window_start ? new Date(current.window_start) : new Date(0)
        const elapsedMs = now.getTime() - windowStart.getTime()
        const windowMs = windowSeconds * 1000

        let newCount = 1
        let newWindowStart = now.toISOString()

        // Still within the current window?
        if (current && elapsedMs < windowMs) {
            newCount = current.count + 1
            newWindowStart = current.window_start
        }

        // Exceeded the limit?
        if (newCount > limit) {
            throw new RateLimitError()
        }

        // 2. Upsert
        const { error: upsertError } = await supabaseAdmin
            .from('rate_limits')
            .upsert({
                key,
                count: newCount,
                window_start: newWindowStart,
                updated_at: now.toISOString()
            }, { onConflict: 'key' })

        if (!upsertError) {
            return // Success!
        }

        // Upsert failed (maybe a race condition, or table issue)
        console.error(`[RateLimit] Upsert error for key ${key} (attempts left: ${attempts}):`, upsertError)
    }
}

export function extractClientIp(req: Request): string {
    const xForwardedFor = req.headers.get('x-forwarded-for')
    if (xForwardedFor) {
        const ips = xForwardedFor.split(',').map(s => s.trim())
        return ips[0]
    }
    const realIp = req.headers.get('x-real-ip')
    if (realIp) return realIp
    return 'unknown-ip'
}
