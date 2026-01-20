import {
    LayoutDashboard,
    ShoppingCart,
    Package,
    Users,
    UserCircle,
    FileText,
    Settings,
    LogOut
} from 'lucide-react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'

const navItems = [
    { href: '/dashboard', label: 'Overview', icon: LayoutDashboard },
    { href: '/orders', label: 'Orders', icon: ShoppingCart },
    { href: '/inventory', label: 'Inventory', icon: Package },
    { href: '/customers', label: 'Customers', icon: UserCircle, roles: ['superadmin'] },
    { href: '/users', label: 'Users', icon: Users, roles: ['superadmin'] },
    { href: '/reports', label: 'Reports', icon: FileText, roles: ['mis_admin', 'superadmin'] },
    { href: '/settings', label: 'Settings', icon: Settings },
]

interface SidebarProps {
    userRole?: string
}

export function Sidebar({ userRole }: SidebarProps) {
    const pathname = usePathname()

    return (
        <aside className="w-64 bg-white border-r border-gray-200 hidden md:flex flex-col h-screen fixed left-0 top-0">
            <div className="p-6 border-b border-gray-200">
                <h1 className="text-2xl font-bold text-primary-600 flex items-center gap-2">
                    <div className="w-8 h-8 bg-primary-600 rounded-lg flex items-center justify-center text-white">
                        E
                    </div>
                    ERP v1
                </h1>
            </div>

            <nav className="flex-1 p-4 space-y-1 overflow-y-auto">
                {navItems.map((item) => {
                    if (item.roles && !item.roles.includes(userRole || '')) return null

                    const Icon = item.icon
                    const isActive = pathname === item.href

                    return (
                        <Link
                            key={item.href}
                            href={item.href}
                            className={`flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-colors ${isActive
                                ? 'bg-primary-50 text-primary-700'
                                : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
                                }`}
                        >
                            <Icon size={20} />
                            {item.label}
                        </Link>
                    )
                })}
            </nav>

            <div className="p-4 border-t border-gray-200">
                <div className="flex items-center gap-3 px-4 py-3 rounded-lg bg-gray-50">
                    <div className="w-8 h-8 rounded-full bg-primary-100 flex items-center justify-center text-primary-700 font-bold">
                        {userRole?.charAt(0).toUpperCase()}
                    </div>
                    <div className="flex-1 overflow-hidden">
                        <p className="text-sm font-medium text-gray-900 truncate capitalize">{userRole?.replace('_', ' ')}</p>
                        <p className="text-xs text-gray-500 truncate">Online</p>
                    </div>
                </div>
            </div>
        </aside>
    )
}
