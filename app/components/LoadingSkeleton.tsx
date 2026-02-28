'use client'

/**
 * Shared Loading Skeleton -> Replaced with ModernLoader
 * 
 * Provides instant visual feedback when navigating between pages.
 * Used by Next.js loading.tsx files in each route segment.
 */

import { ModernLoader } from './ModernLoader'

export function PageLoadingSkeleton() {
    return <ModernLoader />
}
