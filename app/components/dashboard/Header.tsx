'use client'

import { Bell, Search, Menu, Sun, Moon } from 'lucide-react'
import { useTheme } from '@/lib/theme-context'

interface HeaderProps {
    userEmail?: string
    onSignOut: () => void
    onMenuClick?: () => void
}

export function Header({ userEmail, onSignOut, onMenuClick }: HeaderProps) {
    const { resolvedTheme, setTheme } = useTheme()
    const isDark = resolvedTheme === 'dark'

    const toggleTheme = () => {
        setTheme(isDark ? 'light' : 'dark')
    }

    return (
        <header className="h-16 bg-white dark:bg-slate-900 border-b border-gray-200 dark:border-slate-700 flex items-center justify-between px-4 md:px-6 sticky top-0 z-30 transition-colors duration-300">
            <div className="flex items-center gap-4 lg:hidden">
                <button
                    onClick={onMenuClick}
                    className="p-2 text-gray-500 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-slate-800 rounded-lg transition-colors"
                    aria-label="Open menu"
                >
                    <Menu size={24} />
                </button>
            </div>

            <div className="hidden md:flex items-center max-w-md w-full">
                <div className="relative w-full">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 dark:text-gray-500" size={18} />
                    <input
                        type="text"
                        placeholder="Search..."
                        className="w-full pl-10 pr-4 py-2 rounded-lg border border-gray-200 dark:border-slate-600 bg-white dark:bg-slate-800 text-gray-900 dark:text-gray-100 placeholder:text-gray-400 dark:placeholder:text-gray-500 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent text-sm transition-colors"
                    />
                </div>
            </div>

            <div className="flex items-center gap-2 md:gap-4">
                {/* Stylish Theme Toggle Button */}
                <button
                    onClick={toggleTheme}
                    className="relative p-1 w-12 h-7 md:w-14 md:h-8 rounded-full bg-gradient-to-r from-gray-200 to-gray-300 dark:from-slate-700 dark:to-slate-600 shadow-inner transition-all duration-300 ease-in-out hover:shadow-md group"
                    aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
                >
                    {/* Sliding Background */}
                    <span
                        className={`absolute top-1 w-5 h-5 md:w-6 md:h-6 rounded-full shadow-lg transform transition-all duration-500 ease-[cubic-bezier(0.68,-0.55,0.265,1.55)] flex items-center justify-center ${isDark
                            ? 'translate-x-[1.35rem] md:translate-x-6 bg-gradient-to-br from-indigo-500 to-purple-600'
                            : 'translate-x-0 bg-gradient-to-br from-amber-400 to-orange-500'
                            }`}
                    >
                        {/* Icon with rotation animation */}
                        <span className={`transition-transform duration-500 ${isDark ? 'rotate-0' : 'rotate-0'}`}>
                            {isDark ? (
                                <Moon size={12} className="text-white animate-pulse" />
                            ) : (
                                <Sun size={12} className="text-white" />
                            )}
                        </span>
                    </span>

                    {/* Background icons for visual context */}
                    <span className="absolute left-1.5 top-1/2 -translate-y-1/2 opacity-60 hidden md:block">
                        <Sun size={12} className={`text-amber-500 dark:text-gray-500 transition-all duration-300 ${isDark ? 'opacity-30' : 'opacity-0'}`} />
                    </span>
                    <span className="absolute right-1.5 top-1/2 -translate-y-1/2 opacity-60 hidden md:block">
                        <Moon size={12} className={`text-gray-400 dark:text-indigo-300 transition-all duration-300 ${isDark ? 'opacity-0' : 'opacity-30'}`} />
                    </span>
                </button>

                <button className="relative p-2 text-gray-400 hover:text-gray-600 dark:text-gray-400 dark:hover:text-gray-200 hover:bg-gray-100 dark:hover:bg-slate-800 rounded-full transition-colors hidden sm:block">
                    <Bell size={20} />
                    <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-red-500 rounded-full border-2 border-white dark:border-slate-900"></span>
                </button>

                <div className="h-8 w-px bg-gray-200 dark:bg-slate-700 mx-2 hidden sm:block"></div>

                <div className="flex items-center gap-3">
                    <div className="text-right hidden md:block">
                        <p className="text-sm font-medium text-gray-900 dark:text-gray-100">{userEmail}</p>
                    </div>
                    <button
                        onClick={onSignOut}
                        className="text-sm text-gray-500 dark:text-gray-400 hover:text-red-600 dark:hover:text-red-400 font-medium transition-colors whitespace-nowrap"
                    >
                        Sign Out
                    </button>
                </div>
            </div>
        </header>
    )
}
