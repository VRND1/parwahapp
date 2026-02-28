'use client'

/**
 * Receivables Landing Page
 * Route: /reports/receivables
 * 
 * Redirects to /reports/receivables/outstanding
 */

import { useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { ModernLoader } from '../../components/ModernLoader'

export default function ReceivablesRedirectPage() {
    const router = useRouter()

    useEffect(() => {
        router.replace('/reports/receivables/outstanding')
    }, [router])

    return <ModernLoader label="Loading receivables..." />
}
