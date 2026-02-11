'use client'

/**
 * Reports Layout Component
 * 
 * Provides the main layout structure for all report pages with:
 * - Sidebar navigation
 * - Tab navigation for report sections
 * - Header
 */

import { ReactNode, useMemo, useState } from 'react'
import { usePathname, useRouter } from 'next/navigation'
import {
    FileText,
    CreditCard,
    Truck,
    TrendingUp,
    AlertCircle,
    Receipt,
    BarChart3
} from 'lucide-react'
import { Sidebar } from '../dashboard/Sidebar'
import { Header } from '../dashboard/Header'
import { signOut } from '@/lib/auth'

interface ReportsLayoutProps {
    children: ReactNode
    user: any
    profile: any
}

const reportTabs = [
    {
        id: 'invoices',
        label: 'Invoices',
        href: '/reports',
        icon: FileText,
        description: 'Invoice register'
    },
    {
        id: 'receivables',
        label: 'Receivables',
        href: '/reports/receivables',
        icon: Receipt,
        description: 'Outstanding & ageing'
    },
    {
        id: 'payments',
        label: 'Payments',
        href: '/reports/payments',
        icon: CreditCard,
        description: 'Payment register'
    },
    {
        id: 'dispatch',
        label: 'Dispatch',
        href: '/reports/dispatch',
        icon: Truck,
        description: 'Dispatch register'
    },
    {
        id: 'sales',
        label: 'Sales',
        href: '/reports/sales',
        icon: TrendingUp,
        description: 'Sales summary'
    },
    {
        id: 'data-quality',
        label: 'Data Quality',
        href: '/reports/data-quality',
        icon: AlertCircle,
        description: 'Admin only',
        adminOnly: true
    }
]

export function ReportsLayout({ children, user, profile }: ReportsLayoutProps) {
    const router = useRouter()
    const pathname = usePathname()
    // Mobile sidebar state
    const [isSidebarOpen, setIsSidebarOpen] = useState(false)

    // Check if user is admin
    const isAdmin = useMemo(() =>
        ['superadmin', 'admin'].includes(profile?.role || ''),
        [profile?.role]
    )

    // Filter tabs based on role
    const visibleTabs = useMemo(() =>
        reportTabs.filter(tab => !tab.adminOnly || isAdmin),
        [isAdmin]
    )

    // Determine active tab
    const activeTab = useMemo(() => {
        if (pathname === '/reports') return 'invoices'
        const segment = pathname.split('/').pop()
        return segment || 'invoices'
    }, [pathname])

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
                    {/* Page Header */}
                    <div className="mb-6">
                        <div className="flex items-center gap-3 mb-2">
                            <div className="p-2 bg-primary-100 dark:bg-primary-900/30 rounded-lg">
                                <BarChart3 className="text-primary-600" size={24} />
                            </div>
                            <div>
                                <h1 className="text-2xl md:text-3xl font-bold text-gray-900 dark:text-white">
                                    Reports
                                </h1>
                                <p className="text-sm text-gray-500 dark:text-gray-400">
                                    Business intelligence and analytics
                                </p>
                            </div>
                        </div>
                    </div>

                    {/* Tab Navigation */}
                    <div className="mb-6">
                        <nav className="flex gap-1 p-1 bg-gray-100 dark:bg-slate-800 rounded-xl overflow-x-auto">
                            {visibleTabs.map(tab => {
                                const Icon = tab.icon
                                const isActive = activeTab === tab.id

                                return (
                                    <button
                                        key={tab.id}
                                        onClick={() => router.push(tab.href)}
                                        className={`flex items-center gap-2 px-4 py-2.5 rounded-lg text-sm font-medium whitespace-nowrap transition-all ${isActive
                                            ? 'bg-white dark:bg-slate-700 text-primary-700 dark:text-primary-400 shadow-sm'
                                            : 'text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white hover:bg-white/50 dark:hover:bg-slate-700/50'
                                            }`}
                                    >
                                        <Icon size={18} />
                                        {tab.label}
                                        {tab.adminOnly && (
                                            <span className="ml-1 px-1.5 py-0.5 bg-orange-100 dark:bg-orange-900/30 text-orange-600 dark:text-orange-400 text-xs rounded">
                                                Admin
                                            </span>
                                        )}
                                    </button>
                                )
                            })}
                        </nav>
                    </div>

                    {/* Report Content */}
                    {children}
                </main>
            </div>
        </div>
    )
}
