'use client'

/**
 * Reports Landing Page
 * Route: /reports
 * 
 * Redirects to /reports/invoices (main invoice register)
 */

import { useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { ModernLoader } from '../components/ModernLoader'

export default function ReportsRedirectPage() {
    const router = useRouter()

    useEffect(() => {
        // Redirect to the default reports page (Invoices)
        router.replace('/reports/invoices')
    }, [router])

    return <ModernLoader label="Loading reports..." />
}
