'use client'

/**
 * Sales Landing Page
 * Route: /reports/sales
 * 
 * Redirects to /reports/sales/daily
 */

import { useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { ModernLoader } from '../../components/ModernLoader'

export default function SalesRedirectPage() {
    const router = useRouter()

    useEffect(() => {
        router.replace('/reports/sales/daily')
    }, [router])

    return <ModernLoader label="Loading sales..." />
}
