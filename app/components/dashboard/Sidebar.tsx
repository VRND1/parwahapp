'use client'

/**
 * ERP-Grade Sidebar Component
 * 
 * Professional sidebar navigation with:
 * - Collapsible sub-menus
 * - Nested Reports navigation
 * - Role-based access control
 * - Dark mode support
 * - Smooth animations
 * - Mobile responsive slide-in drawer
 * - Resizable sidebar (drag handle like VS Code)
 */

import { useState, useMemo, useEffect, useCallback, useRef } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import {
    LayoutDashboard,
    ShoppingCart,
    Package,
    Users,
    UserCircle,
    FileText,
    Settings,
    ChevronDown,
    ChevronRight,
    Receipt,
    CreditCard,
    Truck,
    TrendingUp,
    BookOpen,
    Calendar,
    BarChart3,
    ShoppingBag,
    AlertCircle,
    X,
    GripVertical,
    PackagePlus,
    Boxes,
    Layers,
    type LucideIcon
} from 'lucide-react'

// Navigation item type with optional children
interface NavItem {
    href: string
    label: string
    icon: LucideIcon
    roles?: string[]
    children?: NavItem[]
    adminOnly?: boolean
}

// Main navigation configuration
const navItems: NavItem[] = [
    { href: '/dashboard', label: 'Overview', icon: LayoutDashboard },
    { href: '/orders', label: 'Orders', icon: ShoppingCart },
    { href: '/inventory', label: 'Inventory', icon: Package },
    { href: '/customers', label: 'Customers', icon: UserCircle, roles: ['superadmin'] },
    { href: '/users', label: 'Users', icon: Users, roles: ['superadmin'] },
    {
        href: '/reports',
        label: 'Reports',
        icon: FileText,
        roles: ['mis_admin', 'superadmin', 'admin', 'finance_admin'],
        children: [
            { href: '/reports/invoices', label: 'Invoices', icon: Receipt },
            {
                href: '/reports/receivables',
                label: 'Receivables',
                icon: BookOpen,
                children: [
                    { href: '/reports/receivables/outstanding', label: 'Outstanding', icon: AlertCircle },
                    { href: '/reports/receivables/customer-ledger', label: 'Customer Ledger', icon: BookOpen },
                ]
            },
            { href: '/reports/payments', label: 'Payments', icon: CreditCard },
            { href: '/reports/dispatch', label: 'Dispatch', icon: Truck },
            {
                href: '/reports/sales',
                label: 'Sales',
                icon: TrendingUp,
                children: [
                    { href: '/reports/sales/daily', label: 'Daily Summary', icon: Calendar },
                    { href: '/reports/sales/monthly', label: 'Monthly Summary', icon: BarChart3 },
                    { href: '/reports/sales/products', label: 'Product Sales', icon: ShoppingBag },
                ]
            },
        ]
    },
    {
        href: '/catalog',
        label: 'Catalog',
        icon: Boxes,
        roles: ['superadmin', 'operations_admin', 'admin'],
        children: [
            { href: '/catalog/products', label: 'Manage Products', icon: Package },
            { href: '/catalog/categories', label: 'Manage Categories', icon: Layers },
        ]
    },
    { href: '/settings', label: 'Settings', icon: Settings },
]

const SIDEBAR_MIN_WIDTH = 200
const SIDEBAR_MAX_WIDTH = 420
const SIDEBAR_DEFAULT_WIDTH = 256
const STORAGE_KEY = 'parwahfin-sidebar-width'

interface SidebarProps {
    userRole?: string
    isOpen?: boolean
    onClose?: () => void
}

// Individual nav item component
function NavItemComponent({
    item,
    pathname,
    depth = 0,
    userRole,
    onNavigate
}: {
    item: NavItem
    pathname: string
    depth?: number
    userRole?: string
    onNavigate?: () => void
}) {
    const hasChildren = item.children && item.children.length > 0
    const isActive = pathname === item.href || pathname.startsWith(item.href + '/')
    const isExpanded = pathname.startsWith(item.href)

    const [isOpen, setIsOpen] = useState(isExpanded)

    const Icon = item.icon

    // Base padding increases with depth
    const paddingLeft = depth === 0 ? 'pl-4' : depth === 1 ? 'pl-8' : 'pl-12'

    // Don't render if role restricted
    if (item.roles && !item.roles.includes(userRole || '')) {
        return null
    }

    // Filter children by role
    const visibleChildren = item.children?.filter(child =>
        !child.roles || child.roles.includes(userRole || '')
    )

    if (hasChildren && visibleChildren && visibleChildren.length > 0) {
        return (
            <div className="space-y-0.5">
                {/* Parent item (collapsible) */}
                <button
                    onClick={() => setIsOpen(!isOpen)}
                    className={`w-full flex items-center justify-between pr-3 ${paddingLeft} py-2.5 rounded-lg text-sm font-medium transition-all duration-200 ${isActive
                        ? 'bg-primary-50 dark:bg-primary-900/20 text-primary-700 dark:text-primary-400'
                        : 'text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-slate-800 hover:text-gray-900 dark:hover:text-white'
                        }`}
                >
                    <div className="flex items-center gap-3">
                        <Icon size={18} className={isActive ? 'text-primary-600' : ''} />
                        <span>{item.label}</span>
                    </div>
                    <ChevronDown
                        size={16}
                        className={`transition-transform duration-200 ${isOpen ? 'rotate-180' : ''}`}
                    />
                </button>

                {/* Children (expandable) */}
                <div className={`overflow-hidden transition-all duration-300 ease-in-out ${isOpen ? 'max-h-[500px] opacity-100' : 'max-h-0 opacity-0'
                    }`}>
                    <div className="py-1 space-y-0.5">
                        {visibleChildren.map(child => (
                            <NavItemComponent
                                key={child.href}
                                item={child}
                                pathname={pathname}
                                depth={depth + 1}
                                userRole={userRole}
                                onNavigate={onNavigate}
                            />
                        ))}
                    </div>
                </div>
            </div>
        )
    }

    // Leaf item (no children)
    return (
        <Link
            href={item.href}
            onClick={onNavigate}
            className={`flex items-center gap-3 ${paddingLeft} pr-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-200 ${isActive
                ? 'bg-primary-50 dark:bg-primary-900/20 text-primary-700 dark:text-primary-400 border-l-3 border-primary-600'
                : 'text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-slate-800 hover:text-gray-900 dark:hover:text-white'
                }`}
        >
            <Icon size={depth > 0 ? 16 : 18} className={isActive ? 'text-primary-600' : ''} />
            <span>{item.label}</span>
        </Link>
    )
}

export function Sidebar({ userRole, isOpen, onClose }: SidebarProps) {
    const pathname = usePathname()
    const [sidebarWidth, setSidebarWidth] = useState(SIDEBAR_DEFAULT_WIDTH)
    const [isDragging, setIsDragging] = useState(false)
    const dragRef = useRef<{ startX: number; startWidth: number } | null>(null)

    // Load saved width from localStorage
    useEffect(() => {
        try {
            const saved = localStorage.getItem(STORAGE_KEY)
            if (saved) {
                const w = parseInt(saved, 10)
                if (w >= SIDEBAR_MIN_WIDTH && w <= SIDEBAR_MAX_WIDTH) {
                    setSidebarWidth(w)
                }
            }
        } catch { }
    }, [])

    // Set CSS custom property so all pages can use it
    useEffect(() => {
        document.documentElement.style.setProperty('--sidebar-width', `${sidebarWidth}px`)
    }, [sidebarWidth])

    // Drag handlers
    const handleMouseDown = useCallback((e: React.MouseEvent) => {
        e.preventDefault()
        e.stopPropagation()
        setIsDragging(true)
        dragRef.current = { startX: e.clientX, startWidth: sidebarWidth }
    }, [sidebarWidth])

    const handleTouchStart = useCallback((e: React.TouchEvent) => {
        e.stopPropagation()
        setIsDragging(true)
        const touch = e.touches[0]
        dragRef.current = { startX: touch.clientX, startWidth: sidebarWidth }
    }, [sidebarWidth])

    useEffect(() => {
        if (!isDragging) return

        const handleMouseMove = (e: MouseEvent) => {
            if (!dragRef.current) return
            const delta = e.clientX - dragRef.current.startX
            const newWidth = Math.min(SIDEBAR_MAX_WIDTH, Math.max(SIDEBAR_MIN_WIDTH, dragRef.current.startWidth + delta))
            setSidebarWidth(newWidth)
            document.documentElement.style.setProperty('--sidebar-width', `${newWidth}px`)
        }

        const handleTouchMove = (e: TouchEvent) => {
            if (!dragRef.current) return
            const touch = e.touches[0]
            const delta = touch.clientX - dragRef.current.startX
            const newWidth = Math.min(SIDEBAR_MAX_WIDTH, Math.max(SIDEBAR_MIN_WIDTH, dragRef.current.startWidth + delta))
            setSidebarWidth(newWidth)
            document.documentElement.style.setProperty('--sidebar-width', `${newWidth}px`)
        }

        const handleMouseUp = () => {
            setIsDragging(false)
            dragRef.current = null
            // Save to localStorage
            try {
                localStorage.setItem(STORAGE_KEY, String(sidebarWidth))
            } catch { }
        }

        const handleTouchEnd = () => {
            setIsDragging(false)
            dragRef.current = null
            try {
                localStorage.setItem(STORAGE_KEY, String(sidebarWidth))
            } catch { }
        }

        // Add listeners to document for smooth dragging even when mouse leaves the handle
        document.addEventListener('mousemove', handleMouseMove)
        document.addEventListener('mouseup', handleMouseUp)
        document.addEventListener('touchmove', handleTouchMove)
        document.addEventListener('touchend', handleTouchEnd)

        // Prevent text selection while dragging
        document.body.style.userSelect = 'none'
        document.body.style.cursor = 'col-resize'

        return () => {
            document.removeEventListener('mousemove', handleMouseMove)
            document.removeEventListener('mouseup', handleMouseUp)
            document.removeEventListener('touchmove', handleTouchMove)
            document.removeEventListener('touchend', handleTouchEnd)
            document.body.style.userSelect = ''
            document.body.style.cursor = ''
        }
    }, [isDragging, sidebarWidth])

    // Save width when dragging ends
    useEffect(() => {
        if (!isDragging) {
            try {
                localStorage.setItem(STORAGE_KEY, String(sidebarWidth))
            } catch { }
        }
    }, [isDragging, sidebarWidth])

    // Close sidebar on route change (mobile)
    useEffect(() => {
        if (onClose) onClose()
    }, [pathname])

    // Close on Escape key
    useEffect(() => {
        const handleEscape = (e: KeyboardEvent) => {
            if (e.key === 'Escape' && isOpen && onClose) {
                onClose()
            }
        }
        document.addEventListener('keydown', handleEscape)
        return () => document.removeEventListener('keydown', handleEscape)
    }, [isOpen, onClose])

    // Prevent body scroll when mobile sidebar is open
    useEffect(() => {
        if (isOpen) {
            document.body.style.overflow = 'hidden'
        } else {
            document.body.style.overflow = ''
        }
        return () => { document.body.style.overflow = '' }
    }, [isOpen])

    // Double-click to reset
    const handleDoubleClick = useCallback(() => {
        setSidebarWidth(SIDEBAR_DEFAULT_WIDTH)
        document.documentElement.style.setProperty('--sidebar-width', `${SIDEBAR_DEFAULT_WIDTH}px`)
        try {
            localStorage.setItem(STORAGE_KEY, String(SIDEBAR_DEFAULT_WIDTH))
        } catch { }
    }, [])

    const sidebarContent = (
        <>
            {/* Logo / Brand */}
            <div className="p-5 border-b border-gray-200 dark:border-slate-700 flex items-center justify-between">
                <Link href="/dashboard" className="flex items-center gap-3" onClick={onClose}>
                    <div className="w-10 h-10 bg-gradient-to-br from-primary-600 to-primary-700 rounded-xl flex items-center justify-center text-white font-bold text-lg shadow-lg shadow-primary-600/25">
                        P
                    </div>
                    <div>
                        <h1 className="text-lg font-bold text-gray-900 dark:text-white">ParWahFin</h1>
                        <p className="text-xs text-gray-500 dark:text-gray-400">Enterprise v1.0</p>
                    </div>
                </Link>
                {/* Close button - only visible on mobile */}
                {onClose && (
                    <button
                        onClick={onClose}
                        className="lg:hidden p-2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 hover:bg-gray-100 dark:hover:bg-slate-800 rounded-lg transition-colors"
                        aria-label="Close sidebar"
                    >
                        <X size={20} />
                    </button>
                )}
            </div>

            {/* Navigation */}
            <nav className="flex-1 p-3 space-y-1 overflow-y-auto scrollbar-thin scrollbar-thumb-gray-300 dark:scrollbar-thumb-slate-600">
                {/* Section: Main */}
                <div className="mb-6">
                    <p className="px-4 py-2 text-xs font-semibold text-gray-400 dark:text-gray-500 uppercase tracking-wider">
                        Main
                    </p>
                    {navItems.slice(0, 4).map((item) => (
                        <NavItemComponent
                            key={item.href}
                            item={item}
                            pathname={pathname}
                            userRole={userRole}
                            onNavigate={onClose}
                        />
                    ))}
                </div>

                {/* Section: Management */}
                <div className="mb-6">
                    <p className="px-4 py-2 text-xs font-semibold text-gray-400 dark:text-gray-500 uppercase tracking-wider">
                        Management
                    </p>
                    {navItems.slice(4, 6).map((item) => (
                        <NavItemComponent
                            key={item.href}
                            item={item}
                            pathname={pathname}
                            userRole={userRole}
                            onNavigate={onClose}
                        />
                    ))}
                </div>

                {/* Section: Catalog */}
                <div className="mb-6">
                    <p className="px-4 py-2 text-xs font-semibold text-gray-400 dark:text-gray-500 uppercase tracking-wider">
                        Catalog
                    </p>
                    {navItems.slice(6, 7).map((item) => (
                        <NavItemComponent
                            key={item.href}
                            item={item}
                            pathname={pathname}
                            userRole={userRole}
                            onNavigate={onClose}
                        />
                    ))}
                </div>

                {/* Section: System */}
                <div>
                    <p className="px-4 py-2 text-xs font-semibold text-gray-400 dark:text-gray-500 uppercase tracking-wider">
                        System
                    </p>
                    {navItems.slice(7).map((item) => (
                        <NavItemComponent
                            key={item.href}
                            item={item}
                            pathname={pathname}
                            userRole={userRole}
                            onNavigate={onClose}
                        />
                    ))}
                </div>
            </nav>

            {/* User Info Footer */}
            <div className="p-4 border-t border-gray-200 dark:border-slate-700">
                <div className="flex items-center gap-3 px-3 py-2.5 rounded-xl bg-gray-50 dark:bg-slate-800">
                    <div className="w-9 h-9 rounded-full bg-gradient-to-br from-primary-500 to-primary-700 flex items-center justify-center text-white font-semibold text-sm shadow-md">
                        {userRole?.charAt(0).toUpperCase() || 'U'}
                    </div>
                    <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-gray-900 dark:text-white truncate capitalize">
                            {userRole?.replace(/_/g, ' ') || 'User'}
                        </p>
                        <div className="flex items-center gap-1.5">
                            <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></div>
                            <span className="text-xs text-gray-500 dark:text-gray-400">Online</span>
                        </div>
                    </div>
                </div>
            </div>
        </>
    )

    return (
        <>
            {/* Desktop sidebar - always visible on lg+ screens */}
            <aside
                className="bg-white dark:bg-slate-900 border-r border-gray-200 dark:border-slate-700 hidden md:flex flex-col h-screen fixed left-0 top-0 z-40"
                style={{ width: `${sidebarWidth}px` }}
            >
                {sidebarContent}

                {/* Resize Handle */}
                <div
                    className={`absolute right-0 top-0 h-full w-[5px] cursor-col-resize z-50 group transition-colors duration-150
                        ${isDragging ? 'bg-primary-500' : 'bg-transparent hover:bg-primary-400/50'}`}
                    onMouseDown={handleMouseDown}
                    onTouchStart={handleTouchStart}
                    onDoubleClick={handleDoubleClick}
                    title="Drag to resize sidebar. Double-click to reset."
                >
                    {/* Visual indicator line */}
                    <div className={`absolute right-0 top-1/2 -translate-y-1/2 w-[3px] h-8 rounded-full transition-all duration-200
                        ${isDragging
                            ? 'bg-primary-500 opacity-100 h-full'
                            : 'bg-gray-300 dark:bg-slate-600 opacity-0 group-hover:opacity-100'
                        }`}
                    />
                </div>
            </aside>

            {/* Mobile/Tablet sidebar - slide-in drawer */}
            <div
                className={`lg:hidden fixed inset-0 z-50 transition-opacity duration-300 ${isOpen ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'
                    }`}
            >
                {/* Backdrop overlay */}
                <div
                    className="absolute inset-0 bg-black/50 backdrop-blur-sm"
                    onClick={onClose}
                />
                {/* Sidebar drawer */}
                <aside
                    className={`absolute left-0 top-0 h-full w-72 max-w-[85vw] bg-white dark:bg-slate-900 border-r border-gray-200 dark:border-slate-700 flex flex-col shadow-2xl transition-transform duration-300 ease-in-out ${isOpen ? 'translate-x-0' : '-translate-x-full'
                        }`}
                >
                    {sidebarContent}
                </aside>
            </div>
        </>
    )
}
