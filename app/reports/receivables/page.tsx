'use client'

/**
 * Receivables Landing Page
 * Route: /reports/receivables
 * 
 * Redirects to /reports/receivables/outstanding
 */

import { useEffect } from 'react'
import { useRouter } from 'next/navigation'

export default function ReceivablesRedirectPage() {
    const router = useRouter()

    useEffect(() => {
        router.replace('/reports/receivables/outstanding')
    }, [router])

    return (
        <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-slate-900">
            <div className="text-center">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600 mx-auto mb-4"></div>
                <p className="text-gray-500 dark:text-gray-400">Loading receivables...</p>
            </div>
        </div>
    )
}
