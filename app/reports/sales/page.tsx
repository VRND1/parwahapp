'use client'

/**
 * Sales Landing Page
 * Route: /reports/sales
 * 
 * Redirects to /reports/sales/daily
 */

import { useEffect } from 'react'
import { useRouter } from 'next/navigation'

export default function SalesRedirectPage() {
    const router = useRouter()

    useEffect(() => {
        router.replace('/reports/sales/daily')
    }, [router])

    return (
        <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-slate-900">
            <div className="text-center">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600 mx-auto mb-4"></div>
                <p className="text-gray-500 dark:text-gray-400">Loading sales...</p>
            </div>
        </div>
    )
}
