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
 */

import { useState, useMemo } from 'react'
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
    { href: '/settings', label: 'Settings', icon: Settings },
]

interface SidebarProps {
    userRole?: string
}

// Individual nav item component
function NavItemComponent({
    item,
    pathname,
    depth = 0,
    userRole
}: {
    item: NavItem
    pathname: string
    depth?: number
    userRole?: string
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

export function Sidebar({ userRole }: SidebarProps) {
    const pathname = usePathname()

    return (
        <aside className="w-64 bg-white dark:bg-slate-900 border-r border-gray-200 dark:border-slate-700 hidden md:flex flex-col h-screen fixed left-0 top-0 z-40">
            {/* Logo / Brand */}
            <div className="p-5 border-b border-gray-200 dark:border-slate-700">
                <Link href="/dashboard" className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-gradient-to-br from-primary-600 to-primary-700 rounded-xl flex items-center justify-center text-white font-bold text-lg shadow-lg shadow-primary-600/25">
                        E
                    </div>
                    <div>
                        <h1 className="text-lg font-bold text-gray-900 dark:text-white">ERP System</h1>
                        <p className="text-xs text-gray-500 dark:text-gray-400">Enterprise v1.0</p>
                    </div>
                </Link>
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
                        />
                    ))}
                </div>

                {/* Section: System */}
                <div>
                    <p className="px-4 py-2 text-xs font-semibold text-gray-400 dark:text-gray-500 uppercase tracking-wider">
                        System
                    </p>
                    {navItems.slice(6).map((item) => (
                        <NavItemComponent
                            key={item.href}
                            item={item}
                            pathname={pathname}
                            userRole={userRole}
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
        </aside>
    )
}
