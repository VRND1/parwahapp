'use client'

import { useState, useEffect, useRef } from 'react'
import { Bell, Search, Menu, AlertTriangle, X } from 'lucide-react'
import { fetchInventoryItems, InventoryItem } from '@/lib/product-data'

interface HeaderProps {
    userEmail?: string
    onSignOut: () => void
    onMenuClick?: () => void
}

export type AppNotification = {
    id: string
    type: 'low_stock' | 'order_update'
    title: string
    message: string
    timestamp: number
}

export function Header({ userEmail, onSignOut, onMenuClick }: HeaderProps) {
    const [isNotificationOpen, setIsNotificationOpen] = useState(false)
    const [notifications, setNotifications] = useState<AppNotification[]>([])
    const notificationRef = useRef<HTMLDivElement>(null)

    // Poll for notifications
    useEffect(() => {
        const fetchNotifications = async () => {
            try {
                const savedPrefs = localStorage.getItem('notificationPrefs')
                let prefs = { emailInventory: true, emailOrders: true }
                if (savedPrefs) {
                    prefs = { ...prefs, ...JSON.parse(savedPrefs) }
                }

                let newNotifications: AppNotification[] = []
                const dismissedIds: string[] = JSON.parse(localStorage.getItem('dismissedNotifications') || '[]')

                // 1. Check Low Stock (if enabled)
                if (prefs.emailInventory) {
                    const items = await fetchInventoryItems()
                    const zeroStock = items.filter(item => item.quantity <= 0)

                    const activeAlerts = zeroStock
                        .filter(item => !dismissedIds.includes(`stock_${item.id}`))
                        .map(item => ({
                            id: `stock_${item.id}`,
                            type: 'low_stock' as const,
                            title: 'Low Stock Alert',
                            message: `${item.product_name} has reached 0 stock.`,
                            timestamp: Date.now()
                        }))
                    newNotifications = [...newNotifications, ...activeAlerts]

                    // Cleanup restocked items from dismissed list
                    const activeStockIds = items.filter(i => i.quantity > 0).map(i => `stock_${i.id}`)
                    const updatedDismissed = dismissedIds.filter(id => !activeStockIds.includes(id))
                    if (updatedDismissed.length !== dismissedIds.length) {
                        localStorage.setItem('dismissedNotifications', JSON.stringify(updatedDismissed))
                    }
                }

                // 2. Check Order Updates (if enabled)
                if (prefs.emailOrders) {
                    // TODO: Implement real-time order fetching logic later
                    // (Reminder: The user will request this later to show received/cancelled orders)
                }

                setNotifications(newNotifications)
            } catch (err) {
                console.error("Error fetching notifications:", err)
            }
        }

        fetchNotifications()

        const intervalId = setInterval(fetchNotifications, 30000)

        const handleStorageChange = (e: StorageEvent) => {
            if (e.key === 'notificationPrefs' || e.key === 'dismissedNotifications') {
                fetchNotifications()
            }
        }
        window.addEventListener('storage', handleStorageChange)

        const handleCustomUpdate = () => fetchNotifications()
        window.addEventListener('notificationsUpdated', handleCustomUpdate)

        return () => {
            clearInterval(intervalId)
            window.removeEventListener('storage', handleStorageChange)
            window.removeEventListener('notificationsUpdated', handleCustomUpdate)
        }
    }, [])

    // Dismiss logic triggered automatically on notification UI visibility
    useEffect(() => {
        let timer: NodeJS.Timeout

        if (isNotificationOpen && notifications.length > 0) {
            // Mark all currently visible as dismissed immediately upon seeing them
            const dismissedIds: string[] = JSON.parse(localStorage.getItem('dismissedNotifications') || '[]')
            let changed = false

            notifications.forEach(notif => {
                if (!dismissedIds.includes(notif.id)) {
                    dismissedIds.push(notif.id)
                    changed = true
                }
            })

            if (changed) {
                localStorage.setItem('dismissedNotifications', JSON.stringify(dismissedIds))
            }
        } else if (!isNotificationOpen) {
            // Clear the local state explicitly when they close the menu so it disappears
            if (notifications.length > 0) {
                timer = setTimeout(() => {
                    setNotifications([])
                }, 300) // slight delay to allow closing animation
            }
        }
        return () => clearTimeout(timer)
    }, [isNotificationOpen, notifications])

    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (notificationRef.current && !notificationRef.current.contains(event.target as Node)) {
                setIsNotificationOpen(false)
            }
        }
        document.addEventListener('mousedown', handleClickOutside)
        return () => document.removeEventListener('mousedown', handleClickOutside)
    }, [])

    return (
        <header className="h-16 bg-white border-b border-gray-200 flex items-center justify-between px-4 md:px-6 sticky top-0 z-30 transition-colors duration-300">
            <div className="flex items-center gap-4 md:hidden">
                <button
                    onClick={onMenuClick}
                    className="p-2 text-gray-500 hover:bg-gray-100 :bg-slate-800 rounded-lg transition-colors"
                    aria-label="Open menu"
                >
                    <Menu size={24} />
                </button>
            </div>

            <div className="hidden md:flex items-center max-w-md w-full">
                <div className="relative w-full">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                    <input
                        type="text"
                        placeholder="Search..."
                        className="w-full pl-10 pr-4 py-2 rounded-lg border border-gray-200 bg-white text-gray-900 placeholder:text-gray-400 :text-gray-500 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent text-sm transition-colors"
                    />
                </div>
            </div>

            <div className="flex items-center gap-2 md:gap-4">
                <div className="relative hidden sm:block" ref={notificationRef}>
                    <button
                        onClick={() => setIsNotificationOpen(!isNotificationOpen)}
                        className="relative p-2 text-gray-400 hover:text-gray-600 :text-gray-200 hover:bg-gray-100 :bg-slate-800 rounded-full transition-colors"
                    >
                        <Bell size={20} />
                        {notifications.length > 0 && (
                            <span className="absolute top-1.5 right-1.5 w-2.5 h-2.5 bg-red-500 rounded-full border-2 border-white"></span>
                        )}
                    </button>

                    {isNotificationOpen && (
                        <div className="absolute right-0 mt-2 w-80 bg-white rounded-xl shadow-lg border border-gray-200 overflow-hidden z-50 transform origin-top-right transition-all">
                            <div className="p-4 border-b border-gray-100 bg-gray-50 flex justify-between items-center">
                                <h3 className="font-semibold text-gray-900">Notifications</h3>
                                {notifications.length > 0 && (
                                    <span className="text-xs font-medium bg-red-100 text-red-600 px-2 py-0.5 rounded-full">
                                        {notifications.length} new
                                    </span>
                                )}
                            </div>

                            <div className="max-h-96 overflow-y-auto">
                                {notifications.length === 0 ? (
                                    <div className="p-8 text-center text-gray-500">
                                        <Bell className="mx-auto mb-2 opacity-20" size={32} />
                                        <p className="text-sm">No new notifications</p>
                                    </div>
                                ) : (
                                    <div className="divide-y divide-gray-100 bg-white">
                                        {notifications.map((item) => (
                                            <div
                                                key={item.id}
                                                className="p-4 hover:bg-red-50/50 transition-colors flex gap-3 group"
                                            >
                                                <div className={`mt-0.5 p-1.5 rounded-full shrink-0 h-fit ${item.type === 'low_stock' ? 'bg-red-100 text-red-600' : 'bg-blue-100 text-blue-600'}`}>
                                                    <AlertTriangle size={16} />
                                                </div>
                                                <div className="flex-1 min-w-0">
                                                    <p className="text-sm font-medium text-gray-900 truncate">
                                                        {item.title}
                                                    </p>
                                                    <p className="text-xs text-gray-500 mt-1 line-clamp-2">
                                                        {item.type === 'low_stock' ? (
                                                            <span dangerouslySetInnerHTML={{ __html: item.message.replace(item.message.split(' has reached')[0], `<span class="font-medium text-gray-700">${item.message.split(' has reached')[0]}</span>`) }} />
                                                        ) : (
                                                            item.message
                                                        )}
                                                    </p>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </div>
                        </div>
                    )}
                </div>

                <div className="h-8 w-px bg-gray-200 mx-2 hidden sm:block"></div>

                <div className="flex items-center gap-3">
                    <div className="text-right hidden md:block">
                        <p className="text-sm font-medium text-gray-900">{userEmail}</p>
                    </div>
                    <button
                        onClick={onSignOut}
                        className="text-sm text-gray-500 hover:text-red-600 :text-red-400 font-medium transition-colors whitespace-nowrap"
                    >
                        Sign Out
                    </button>
                </div>
            </div>
        </header>
    )
}
