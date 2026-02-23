'use client'

/**
 * React Query Provider
 * 
 * Global QueryClientProvider for TanStack React Query.
 * Configured with ERP-optimized defaults:
 * - staleTime: 5 minutes (reference data stays fresh)
 * - gcTime: 30 minutes (cache kept in memory)
 * - refetchOnWindowFocus: false (ERP users switch tabs frequently)
 * - retry: 1 (fail fast, show error, let user retry manually)
 */

import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { useState, type ReactNode } from 'react'

function makeQueryClient() {
    return new QueryClient({
        defaultOptions: {
            queries: {
                // Data stays "fresh" for 5 minutes — no refetch during this window
                staleTime: 5 * 60 * 1000,
                // Keep unused cache for 30 minutes before garbage collection
                gcTime: 30 * 60 * 1000,
                // ERP users constantly switch tabs — don't refetch on every focus
                refetchOnWindowFocus: false,
                // Don't refetch when component remounts (page navigation)
                refetchOnMount: false,
                // Retry once on failure, then show error
                retry: 1,
                retryDelay: 1000,
            },
        },
    })
}

export function QueryProvider({ children }: { children: ReactNode }) {
    // Create QueryClient once per session — useState ensures it survives re-renders
    // but creates a new one per browser session (no cross-user leakage)
    const [queryClient] = useState(() => makeQueryClient())

    return (
        <QueryClientProvider client={queryClient}>
            {children}
        </QueryClientProvider>
    )
}
