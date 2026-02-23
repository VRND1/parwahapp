'use client'

import { Bell, Search, Menu, Sun, Moon } from 'lucide-react'


interface HeaderProps {
    userEmail?: string
    onSignOut: () => void
    onMenuClick?: () => void
}

export function Header({ userEmail, onSignOut, onMenuClick }: HeaderProps) {



    const toggleTheme = () => {

    }

    return (
        <header className="h-16 bg-white border-b border-gray-200 flex items-center justify-between px-4 md:px-6 sticky top-0 z-30 transition-colors duration-300">
            <div className="flex items-center gap-4 lg:hidden">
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
                {/* Dark mode has been deliberately completely removed */}

                <button className="relative p-2 text-gray-400 hover:text-gray-600 :text-gray-200 hover:bg-gray-100 :bg-slate-800 rounded-full transition-colors hidden sm:block">
                    <Bell size={20} />
                    <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-red-500 rounded-full border-2 border-white"></span>
                </button>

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
