'use client'

import { ReactNode } from 'react'
import { useRouter } from 'next/navigation'
import { Sidebar } from './dashboard/Sidebar'
import { Header } from './dashboard/Header'
import { useAuth, signOut } from '@/lib/auth'

interface PageLayoutProps {
    children: ReactNode
    title: string
    subtitle?: string
    userRole?: string
}

export function PageLayout({ children, title, subtitle, userRole }: PageLayoutProps) {
    const { user } = useAuth()
    const router = useRouter()

    const handleSignOut = async () => {
        await signOut()
        router.push('/login')
    }

    return (
        <div className="min-h-screen bg-gray-50">
            <Sidebar userRole={userRole} />

            <div className="md:ml-64 transition-all duration-300">
                <Header userEmail={user?.email} onSignOut={handleSignOut} />

                <main className="p-6 md:p-8">
                    {/* Page Header */}
                    <div className="mb-6">
                        <h1 className="text-2xl md:text-3xl font-bold text-gray-900">{title}</h1>
                        {subtitle && (
                            <p className="text-gray-500 mt-1">{subtitle}</p>
                        )}
                    </div>

                    {children}
                </main>
            </div>
        </div>
    )
}
