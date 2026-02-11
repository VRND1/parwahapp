'use client'

/**
 * Shared Report Page Layout
 * 
 * Provides consistent layout for all report pages with:
 * - Sidebar integration
 * - Header
 * - Page title and breadcrumb
 * - Loading/error states
 */

import { ReactNode, useMemo, useState } from 'react'
import { useRouter } from 'next/navigation'
import { Sidebar } from '../dashboard/Sidebar'
import { Header } from '../dashboard/Header'
import { signOut } from '@/lib/auth'
import { AlertCircle, ChevronRight, type LucideIcon } from 'lucide-react'

interface ReportPageLayoutProps {
    children: ReactNode
    user: any
    profile: any
    title: string
    subtitle?: string
    icon: ReactNode
    breadcrumb?: Array<{ label: string; href?: string }>
    error?: string | null
}

export function ReportPageLayout({
    children,
    user,
    profile,
    title,
    subtitle,
    icon,
    breadcrumb = [],
    error
}: ReportPageLayoutProps) {
    const router = useRouter()
    // Mobile sidebar state
    const [isSidebarOpen, setIsSidebarOpen] = useState(false)

    // Sign out handler
    const handleSignOut = async () => {
        await signOut()
        router.push('/login')
    }

    return (
        <div className="min-h-screen bg-gray-50 dark:bg-slate-900">
            <Sidebar userRole={profile?.role} isOpen={isSidebarOpen} onClose={() => setIsSidebarOpen(false)} />

            <div className="sidebar-offset transition-all duration-300">
                <Header userEmail={user?.email} onSignOut={handleSignOut} onMenuClick={() => setIsSidebarOpen(true)} />

                <main className="p-6 md:p-8">
                    {/* Breadcrumb */}
                    {breadcrumb.length > 0 && (
                        <nav className="mb-4 flex items-center gap-2 text-sm">
                            <button
                                onClick={() => router.push('/reports')}
                                className="text-gray-500 dark:text-gray-400 hover:text-primary-600 dark:hover:text-primary-400 transition-colors"
                            >
                                Reports
                            </button>
                            {breadcrumb.map((item, index) => (
                                <div key={index} className="flex items-center gap-2">
                                    <ChevronRight size={14} className="text-gray-400" />
                                    {item.href ? (
                                        <button
                                            onClick={() => router.push(item.href!)}
                                            className="text-gray-500 dark:text-gray-400 hover:text-primary-600 dark:hover:text-primary-400 transition-colors"
                                        >
                                            {item.label}
                                        </button>
                                    ) : (
                                        <span className="text-gray-700 dark:text-gray-300 font-medium">
                                            {item.label}
                                        </span>
                                    )}
                                </div>
                            ))}
                        </nav>
                    )}

                    {/* Page Header */}
                    <div className="mb-6">
                        <div className="flex items-center gap-3 mb-2">
                            <div className="p-2 bg-primary-100 dark:bg-primary-900/30 rounded-lg">
                                {icon}
                            </div>
                            <div>
                                <h1 className="text-2xl md:text-3xl font-bold text-gray-900 dark:text-white">
                                    {title}
                                </h1>
                                {subtitle && (
                                    <p className="text-sm text-gray-500 dark:text-gray-400">
                                        {subtitle}
                                    </p>
                                )}
                            </div>
                        </div>
                    </div>

                    {/* Error Display */}
                    {error && (
                        <div className="mb-6 p-4 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg flex items-start gap-3">
                            <AlertCircle className="text-red-600 shrink-0 mt-0.5" size={20} />
                            <div>
                                <p className="text-red-800 dark:text-red-200 font-medium">Error</p>
                                <p className="text-red-600 dark:text-red-300 text-sm">{error}</p>
                            </div>
                        </div>
                    )}

                    {/* Page Content */}
                    {children}
                </main>
            </div>
        </div>
    )
}

/**
 * Loading state component for report pages
 */
export function ReportLoadingState() {
    return (
        <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-slate-900">
            <div className="text-center">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600 mx-auto mb-4"></div>
                <p className="text-gray-500 dark:text-gray-400">Loading report...</p>
            </div>
        </div>
    )
}

/**
 * Access denied component for report pages
 */
export function ReportAccessDenied({ onBack }: { onBack?: () => void }) {
    const router = useRouter()

    return (
        <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-slate-900 p-4">
            <div className="max-w-md w-full bg-white dark:bg-slate-800 rounded-xl shadow-lg p-8 text-center">
                <div className="w-16 h-16 bg-yellow-100 dark:bg-yellow-900/30 rounded-full flex items-center justify-center mx-auto mb-4">
                    <AlertCircle className="text-yellow-600" size={32} />
                </div>
                <h1 className="text-xl font-bold text-gray-900 dark:text-white mb-2">Access Denied</h1>
                <p className="text-gray-500 dark:text-gray-400 mb-6">
                    You don't have permission to access this report.
                </p>
                <button
                    onClick={() => onBack ? onBack() : router.push('/dashboard')}
                    className="bg-primary-600 text-white px-4 py-2 rounded-lg hover:bg-primary-700 transition-colors w-full font-medium"
                >
                    Back to Dashboard
                </button>
            </div>
        </div>
    )
}
