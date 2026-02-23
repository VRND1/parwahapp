'use client'

/**
 * Shared Loading Skeleton
 * 
 * Provides instant visual feedback when navigating between pages.
 * Used by Next.js loading.tsx files in each route segment.
 */

export function PageLoadingSkeleton() {
    return (
        <div className="min-h-screen bg-gray-50">
            {/* Sidebar placeholder - matches actual sidebar */}
            <aside className="bg-white border-r border-gray-200 hidden md:flex flex-col h-screen fixed left-0 top-0 z-40" style={{ width: 'var(--sidebar-width, 256px)' }}>
                {/* Logo */}
                <div className="p-5 border-b border-gray-200 flex items-center gap-3">
                    <div className="w-10 h-10 bg-gray-200 rounded-xl animate-pulse" />
                    <div className="space-y-1.5">
                        <div className="w-24 h-4 bg-gray-200 rounded animate-pulse" />
                        <div className="w-16 h-3 bg-gray-100 rounded animate-pulse" />
                    </div>
                </div>
                {/* Nav items */}
                <nav className="flex-1 p-3 space-y-1">
                    <div className="px-4 py-2">
                        <div className="w-10 h-3 bg-gray-100 rounded animate-pulse" />
                    </div>
                    {[...Array(4)].map((_, i) => (
                        <div key={i} className="flex items-center gap-3 px-4 py-2.5">
                            <div className="w-5 h-5 bg-gray-200 rounded animate-pulse" />
                            <div className={`h-4 bg-gray-200 rounded animate-pulse`} style={{ width: `${60 + i * 15}px` }} />
                        </div>
                    ))}
                    <div className="px-4 py-2 mt-4">
                        <div className="w-20 h-3 bg-gray-100 rounded animate-pulse" />
                    </div>
                    {[...Array(2)].map((_, i) => (
                        <div key={i} className="flex items-center gap-3 px-4 py-2.5">
                            <div className="w-5 h-5 bg-gray-200 rounded animate-pulse" />
                            <div className="h-4 bg-gray-200 rounded animate-pulse" style={{ width: `${70 + i * 20}px` }} />
                        </div>
                    ))}
                </nav>
            </aside>

            {/* Main content area */}
            <div className="sidebar-offset transition-all duration-300">
                {/* Header bar */}
                <header className="bg-white border-b border-gray-200 px-6 py-3 flex items-center justify-between">
                    <div className="flex items-center gap-4">
                        <div className="w-8 h-8 bg-gray-200 rounded-lg animate-pulse md:hidden" />
                        <div className="w-48 h-10 bg-gray-100 rounded-lg animate-pulse" />
                    </div>
                    <div className="flex items-center gap-3">
                        <div className="w-8 h-8 bg-gray-200 rounded-full animate-pulse" />
                        <div className="w-24 h-4 bg-gray-200 rounded animate-pulse hidden md:block" />
                    </div>
                </header>

                {/* Page content skeleton */}
                <main className="p-6 md:p-8">
                    {/* Title row */}
                    <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-6">
                        <div className="space-y-2">
                            <div className="w-56 h-8 bg-gray-200 rounded-lg animate-pulse" />
                            <div className="w-72 h-4 bg-gray-100 rounded animate-pulse" />
                        </div>
                        <div className="flex gap-3">
                            <div className="w-24 h-10 bg-gray-200 rounded-lg animate-pulse" />
                            <div className="w-32 h-10 bg-primary-200 rounded-lg animate-pulse" />
                        </div>
                    </div>

                    {/* Stats cards row */}
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
                        {[...Array(4)].map((_, i) => (
                            <div key={i} className="bg-white rounded-xl border border-gray-200 p-4 shadow-sm">
                                <div className="flex items-center gap-3">
                                    <div className="w-10 h-10 bg-gray-100 rounded-lg animate-pulse" />
                                    <div className="space-y-1.5">
                                        <div className="w-12 h-6 bg-gray-200 rounded animate-pulse" />
                                        <div className="w-16 h-3 bg-gray-100 rounded animate-pulse" />
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>

                    {/* Table/list skeleton */}
                    <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
                        {/* Table header */}
                        <div className="px-6 py-4 border-b border-gray-100 flex items-center gap-4">
                            <div className="w-48 h-10 bg-gray-100 rounded-lg animate-pulse" />
                            <div className="w-32 h-10 bg-gray-100 rounded-lg animate-pulse" />
                        </div>
                        {/* Table rows */}
                        {[...Array(6)].map((_, i) => (
                            <div key={i} className="px-6 py-4 border-b border-gray-50 flex items-center gap-6" style={{ opacity: 1 - i * 0.12 }}>
                                <div className="w-8 h-8 bg-gray-100 rounded-lg animate-pulse" />
                                <div className="flex-1 space-y-1.5">
                                    <div className="h-4 bg-gray-200 rounded animate-pulse" style={{ width: `${40 + Math.random() * 30}%` }} />
                                    <div className="h-3 bg-gray-100 rounded animate-pulse" style={{ width: `${20 + Math.random() * 20}%` }} />
                                </div>
                                <div className="w-20 h-6 bg-gray-100 rounded-full animate-pulse" />
                                <div className="w-16 h-8 bg-gray-100 rounded-lg animate-pulse" />
                            </div>
                        ))}
                    </div>
                </main>
            </div>
        </div>
    )
}

/** Minimal inline spinner for smaller loading states */
export function InlineSpinner({ size = 'md' }: { size?: 'sm' | 'md' | 'lg' }) {
    const dims = size === 'sm' ? 'w-4 h-4' : size === 'lg' ? 'w-10 h-10' : 'w-6 h-6'
    return (
        <div className={`${dims} border-2 border-gray-200 border-t-primary-600 rounded-full animate-spin`} />
    )
}
