'use client'

/**
 * Settings Page
 * 
 * ERP-grade settings page with sections for:
 * - Appearance (Light/Dark mode)
 * - Profile Information
 * - Security
 * - Notifications (placeholder)
 * - System Information
 */

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { useAuth, isSupabaseConfigured, signOut } from '@/lib/auth'
import { useTheme } from '@/lib/theme-context'
import { supabase } from '@/lib/supabase'
import { Sidebar } from '../components/dashboard/Sidebar'
import { Header } from '../components/dashboard/Header'
import {
    Settings,
    Sun,
    Moon,
    Monitor,
    User,
    Shield,
    Bell,
    Info,
    AlertCircle,
    CheckCircle,
    X,
    Eye,
    EyeOff,
    Save,
    Palette
} from 'lucide-react'

export default function SettingsPage() {
    const { user, profile, loading: authLoading, error: authError } = useAuth()
    const { theme, resolvedTheme, setTheme } = useTheme()
    const router = useRouter()

    const [mounted, setMounted] = useState(false)
    const [error, setError] = useState<string | null>(null)
    const [success, setSuccess] = useState<string | null>(null)
    const [isSidebarOpen, setIsSidebarOpen] = useState(false)

    // Password change state
    const [showPasswordForm, setShowPasswordForm] = useState(false)
    const [passwordData, setPasswordData] = useState({
        currentPassword: '',
        newPassword: '',
        confirmPassword: ''
    })
    const [showPasswords, setShowPasswords] = useState({
        current: false,
        new: false,
        confirm: false
    })
    const [changingPassword, setChangingPassword] = useState(false)

    // Notification preferences (placeholder state)
    const [notifications, setNotifications] = useState({
        emailOrders: true,
        emailInventory: false,
        emailReports: true,
        systemAlerts: true
    })

    useEffect(() => {
        setMounted(true)

        if (!authLoading && !user) {
            router.push('/login')
            return
        }

        if (!authLoading && profile && profile.status === 'inactive') {
            router.push('/login?error=inactive')
            return
        }
    }, [user, profile, authLoading, router])

    const handleSignOut = async () => {
        await signOut()
        router.push('/login')
    }

    const handlePasswordChange = async () => {
        if (!supabase || !user) return

        // Validation
        if (!passwordData.newPassword || !passwordData.confirmPassword) {
            setError('Please fill in all password fields')
            return
        }

        if (passwordData.newPassword.length < 6) {
            setError('New password must be at least 6 characters')
            return
        }

        if (passwordData.newPassword !== passwordData.confirmPassword) {
            setError('New passwords do not match')
            return
        }

        setChangingPassword(true)
        setError(null)

        try {
            const { error: updateError } = await supabase.auth.updateUser({
                password: passwordData.newPassword
            })

            if (updateError) {
                throw updateError
            }

            setSuccess('Password changed successfully')
            setPasswordData({ currentPassword: '', newPassword: '', confirmPassword: '' })
            setShowPasswordForm(false)
        } catch (err: any) {
            setError(err.message || 'Failed to change password')
        } finally {
            setChangingPassword(false)
        }
    }

    // Auto-dismiss messages
    useEffect(() => {
        if (success) {
            const timer = setTimeout(() => setSuccess(null), 5000)
            return () => clearTimeout(timer)
        }
    }, [success])

    useEffect(() => {
        if (error) {
            const timer = setTimeout(() => setError(null), 8000)
            return () => clearTimeout(timer)
        }
    }, [error])

    // Loading state
    if (!mounted || authLoading) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-slate-900">
                <div className="text-center">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600 mx-auto mb-4"></div>
                    <p className="text-gray-500 dark:text-gray-400">Loading settings...</p>
                </div>
            </div>
        )
    }

    // Error states
    if (!isSupabaseConfigured() || authError) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-slate-900 p-4">
                <div className="max-w-md w-full bg-white dark:bg-slate-800 rounded-xl shadow-lg p-8 text-center">
                    <div className="w-16 h-16 bg-red-100 dark:bg-red-900/30 rounded-full flex items-center justify-center mx-auto mb-4">
                        <AlertCircle className="text-red-600" size={32} />
                    </div>
                    <h1 className="text-xl font-bold text-gray-900 dark:text-white mb-2">
                        {authError ? 'Authentication Error' : 'Configuration Required'}
                    </h1>
                    <p className="text-gray-500 dark:text-gray-400 mb-6">
                        {authError || 'Supabase is not configured.'}
                    </p>
                    <button onClick={() => router.push('/login')} className="btn btn-primary w-full">
                        Back to Login
                    </button>
                </div>
            </div>
        )
    }

    if (!user) return null

    const themeOptions = [
        { value: 'light', label: 'Light', icon: Sun, description: 'Always use light mode' },
        { value: 'dark', label: 'Dark', icon: Moon, description: 'Always use dark mode' },
        { value: 'system', label: 'System', icon: Monitor, description: 'Follow system preference' }
    ] as const

    return (
        <div className="min-h-screen bg-gray-50 dark:bg-slate-900 transition-colors duration-200">
            <Sidebar userRole={profile?.role} isOpen={isSidebarOpen} onClose={() => setIsSidebarOpen(false)} />

            <div className="sidebar-offset transition-all duration-300">
                <Header userEmail={user.email} onSignOut={handleSignOut} onMenuClick={() => setIsSidebarOpen(true)} />

                <main className="p-6 md:p-8">
                    {/* Page Header */}
                    <div className="mb-8">
                        <h1 className="text-2xl md:text-3xl font-bold text-gray-900 dark:text-white flex items-center gap-3">
                            <Settings className="text-primary-600" size={28} />
                            Settings
                        </h1>
                        <p className="text-gray-500 dark:text-gray-400 mt-1">
                            Manage your account preferences and application settings
                        </p>
                    </div>

                    {/* Status Messages */}
                    {error && (
                        <div className="mb-6 p-4 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg flex items-start gap-3">
                            <AlertCircle className="text-red-600 shrink-0 mt-0.5" size={20} />
                            <div className="flex-1">
                                <p className="text-red-800 dark:text-red-200 font-medium">Error</p>
                                <p className="text-red-600 dark:text-red-300 text-sm">{error}</p>
                            </div>
                            <button onClick={() => setError(null)} className="text-red-400 hover:text-red-600">
                                <X size={18} />
                            </button>
                        </div>
                    )}

                    {success && (
                        <div className="mb-6 p-4 bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-lg flex items-start gap-3">
                            <CheckCircle className="text-green-600 shrink-0 mt-0.5" size={20} />
                            <div className="flex-1">
                                <p className="text-green-800 dark:text-green-200 font-medium">Success</p>
                                <p className="text-green-600 dark:text-green-300 text-sm">{success}</p>
                            </div>
                            <button onClick={() => setSuccess(null)} className="text-green-400 hover:text-green-600">
                                <X size={18} />
                            </button>
                        </div>
                    )}

                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                        {/* Left Column - Main Settings */}
                        <div className="lg:col-span-2 space-y-6">

                            {/* Appearance Section */}
                            <div className="bg-white dark:bg-slate-800 rounded-xl border border-gray-200 dark:border-slate-700 shadow-sm overflow-hidden">
                                <div className="px-6 py-4 border-b border-gray-200 dark:border-slate-700 bg-gray-50 dark:bg-slate-800/50">
                                    <div className="flex items-center gap-3">
                                        <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center">
                                            <Palette className="text-white" size={20} />
                                        </div>
                                        <div>
                                            <h2 className="text-lg font-semibold text-gray-900 dark:text-white">Appearance</h2>
                                            <p className="text-sm text-gray-500 dark:text-gray-400">Customize how the application looks</p>
                                        </div>
                                    </div>
                                </div>

                                <div className="p-6">
                                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-4">
                                        Theme Mode
                                    </label>
                                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                                        {themeOptions.map((option) => {
                                            const Icon = option.icon
                                            const isSelected = theme === option.value

                                            return (
                                                <button
                                                    key={option.value}
                                                    onClick={() => setTheme(option.value)}
                                                    className={`relative p-4 rounded-xl border-2 transition-all duration-200 text-left ${isSelected
                                                        ? 'border-primary-500 bg-primary-50 dark:bg-primary-900/20'
                                                        : 'border-gray-200 dark:border-slate-600 hover:border-gray-300 dark:hover:border-slate-500 bg-white dark:bg-slate-700'
                                                        }`}
                                                >
                                                    <div className={`w-12 h-12 rounded-lg flex items-center justify-center mb-3 ${isSelected
                                                        ? 'bg-primary-500 text-white'
                                                        : 'bg-gray-100 dark:bg-slate-600 text-gray-500 dark:text-gray-300'
                                                        }`}>
                                                        <Icon size={24} />
                                                    </div>
                                                    <p className={`font-medium ${isSelected ? 'text-primary-700 dark:text-primary-300' : 'text-gray-900 dark:text-white'
                                                        }`}>
                                                        {option.label}
                                                    </p>
                                                    <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                                                        {option.description}
                                                    </p>
                                                    {isSelected && (
                                                        <div className="absolute top-3 right-3">
                                                            <CheckCircle className="text-primary-500" size={20} />
                                                        </div>
                                                    )}
                                                </button>
                                            )
                                        })}
                                    </div>

                                    <div className="mt-6 p-4 bg-gray-50 dark:bg-slate-700/50 rounded-lg">
                                        <p className="text-sm text-gray-600 dark:text-gray-300">
                                            <span className="font-medium">Current theme:</span>{' '}
                                            <span className="inline-flex items-center gap-1.5">
                                                {resolvedTheme === 'dark' ? <Moon size={14} /> : <Sun size={14} />}
                                                {resolvedTheme.charAt(0).toUpperCase() + resolvedTheme.slice(1)} mode
                                            </span>
                                        </p>
                                    </div>
                                </div>
                            </div>

                            {/* Profile Section */}
                            <div className="bg-white dark:bg-slate-800 rounded-xl border border-gray-200 dark:border-slate-700 shadow-sm overflow-hidden">
                                <div className="px-6 py-4 border-b border-gray-200 dark:border-slate-700 bg-gray-50 dark:bg-slate-800/50">
                                    <div className="flex items-center gap-3">
                                        <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-blue-500 to-cyan-500 flex items-center justify-center">
                                            <User className="text-white" size={20} />
                                        </div>
                                        <div>
                                            <h2 className="text-lg font-semibold text-gray-900 dark:text-white">Profile Information</h2>
                                            <p className="text-sm text-gray-500 dark:text-gray-400">Your account details</p>
                                        </div>
                                    </div>
                                </div>

                                <div className="p-6">
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                        <div className="p-4 bg-gray-50 dark:bg-slate-700/50 rounded-lg">
                                            <p className="text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-1">Full Name</p>
                                            <p className="font-medium text-gray-900 dark:text-white">
                                                {profile?.name || (user.email ? user.email.split('@')[0].charAt(0).toUpperCase() + user.email.split('@')[0].slice(1) : 'Not set')}
                                            </p>
                                        </div>
                                        <div className="p-4 bg-gray-50 dark:bg-slate-700/50 rounded-lg">
                                            <p className="text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-1">Email Address</p>
                                            <p className="font-medium text-gray-900 dark:text-white">{user.email}</p>
                                        </div>
                                        <div className="p-4 bg-gray-50 dark:bg-slate-700/50 rounded-lg">
                                            <p className="text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-1">Role</p>
                                            <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-bold shadow-sm ${resolvedTheme === 'dark'
                                                ? 'bg-blue-600 text-white'
                                                : 'bg-blue-100 text-blue-800'
                                                }`}>
                                                {profile?.role?.replace('_', ' ').toUpperCase() || 'USER'}
                                            </span>
                                        </div>
                                        <div className="p-4 bg-gray-50 dark:bg-slate-700/50 rounded-lg">
                                            <p className="text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-1">Account Status</p>
                                            <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-bold shadow-sm ${profile?.status === 'active'
                                                ? (resolvedTheme === 'dark' ? 'bg-green-600 text-white' : 'bg-green-100 text-green-800')
                                                : (resolvedTheme === 'dark' ? 'bg-red-600 text-white' : 'bg-red-100 text-red-800')
                                                }`}>
                                                {profile?.status?.toUpperCase() || 'UNKNOWN'}
                                            </span>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* Security Section */}
                            <div className="bg-white dark:bg-slate-800 rounded-xl border border-gray-200 dark:border-slate-700 shadow-sm overflow-hidden">
                                <div className="px-6 py-4 border-b border-gray-200 dark:border-slate-700 bg-gray-50 dark:bg-slate-800/50">
                                    <div className="flex items-center justify-between">
                                        <div className="flex items-center gap-3">
                                            <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-orange-500 to-red-500 flex items-center justify-center">
                                                <Shield className="text-white" size={20} />
                                            </div>
                                            <div>
                                                <h2 className="text-lg font-semibold text-gray-900 dark:text-white">Security</h2>
                                                <p className="text-sm text-gray-500 dark:text-gray-400">Manage your password</p>
                                            </div>
                                        </div>
                                        {!showPasswordForm && (
                                            <button
                                                onClick={() => setShowPasswordForm(true)}
                                                className="px-4 py-2 text-sm font-medium text-primary-600 dark:text-primary-400 hover:bg-primary-50 dark:hover:bg-primary-900/20 rounded-lg transition-colors"
                                            >
                                                Change Password
                                            </button>
                                        )}
                                    </div>
                                </div>

                                {showPasswordForm && (
                                    <div className="p-6 space-y-4">
                                        <div>
                                            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                                                New Password
                                            </label>
                                            <div className="relative">
                                                <input
                                                    type={showPasswords.new ? 'text' : 'password'}
                                                    value={passwordData.newPassword}
                                                    onChange={(e) => setPasswordData({ ...passwordData, newPassword: e.target.value })}
                                                    className="w-full px-4 py-2.5 pr-12 border border-gray-300 dark:border-slate-600 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500 dark:bg-slate-700 dark:text-white"
                                                    placeholder="Enter new password"
                                                />
                                                <button
                                                    type="button"
                                                    onClick={() => setShowPasswords({ ...showPasswords, new: !showPasswords.new })}
                                                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
                                                >
                                                    {showPasswords.new ? <EyeOff size={18} /> : <Eye size={18} />}
                                                </button>
                                            </div>
                                        </div>

                                        <div>
                                            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                                                Confirm New Password
                                            </label>
                                            <div className="relative">
                                                <input
                                                    type={showPasswords.confirm ? 'text' : 'password'}
                                                    value={passwordData.confirmPassword}
                                                    onChange={(e) => setPasswordData({ ...passwordData, confirmPassword: e.target.value })}
                                                    className="w-full px-4 py-2.5 pr-12 border border-gray-300 dark:border-slate-600 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500 dark:bg-slate-700 dark:text-white"
                                                    placeholder="Confirm new password"
                                                />
                                                <button
                                                    type="button"
                                                    onClick={() => setShowPasswords({ ...showPasswords, confirm: !showPasswords.confirm })}
                                                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
                                                >
                                                    {showPasswords.confirm ? <EyeOff size={18} /> : <Eye size={18} />}
                                                </button>
                                            </div>
                                        </div>

                                        <div className="flex gap-3 pt-2">
                                            <button
                                                onClick={handlePasswordChange}
                                                disabled={changingPassword}
                                                className="flex items-center gap-2 px-4 py-2 bg-primary-600 text-white rounded-lg font-medium hover:bg-primary-700 disabled:opacity-50 transition-colors"
                                            >
                                                {changingPassword ? (
                                                    <>
                                                        <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                                                        Saving...
                                                    </>
                                                ) : (
                                                    <>
                                                        <Save size={16} />
                                                        Update Password
                                                    </>
                                                )}
                                            </button>
                                            <button
                                                onClick={() => {
                                                    setShowPasswordForm(false)
                                                    setPasswordData({ currentPassword: '', newPassword: '', confirmPassword: '' })
                                                }}
                                                className="px-4 py-2 text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-slate-700 rounded-lg font-medium transition-colors"
                                            >
                                                Cancel
                                            </button>
                                        </div>
                                    </div>
                                )}

                                {!showPasswordForm && (
                                    <div className="p-6">
                                        <p className="text-sm text-gray-500 dark:text-gray-400">
                                            Keep your account secure by using a strong, unique password that you don't use for other accounts.
                                        </p>
                                    </div>
                                )}
                            </div>
                        </div>

                        {/* Right Column - Quick Settings & Info */}
                        <div className="space-y-6">

                            {/* Notifications Section */}
                            <div className="bg-white dark:bg-slate-800 rounded-xl border border-gray-200 dark:border-slate-700 shadow-sm overflow-hidden">
                                <div className="px-6 py-4 border-b border-gray-200 dark:border-slate-700 bg-gray-50 dark:bg-slate-800/50">
                                    <div className="flex items-center gap-3">
                                        <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-green-500 to-emerald-500 flex items-center justify-center">
                                            <Bell className="text-white" size={20} />
                                        </div>
                                        <div>
                                            <h2 className="text-lg font-semibold text-gray-900 dark:text-white">Notifications</h2>
                                            <p className="text-sm text-gray-500 dark:text-gray-400">Alert preferences</p>
                                        </div>
                                    </div>
                                </div>

                                <div className="p-4 space-y-3">
                                    {[
                                        { key: 'emailOrders', label: 'Order Updates', desc: 'Email for new orders' },
                                        { key: 'emailInventory', label: 'Low Stock Alerts', desc: 'When stock is low' },
                                        { key: 'emailReports', label: 'Weekly Reports', desc: 'Summary emails' },
                                        { key: 'systemAlerts', label: 'System Alerts', desc: 'Important notifications' }
                                    ].map((item) => (
                                        <label key={item.key} className="flex items-center justify-between p-3 bg-gray-50 dark:bg-slate-700/50 rounded-lg cursor-pointer hover:bg-gray-100 dark:hover:bg-slate-700 transition-colors">
                                            <div>
                                                <p className="text-sm font-medium text-gray-900 dark:text-white">{item.label}</p>
                                                <p className="text-xs text-gray-500 dark:text-gray-400">{item.desc}</p>
                                            </div>
                                            <div className="relative">
                                                <input
                                                    type="checkbox"
                                                    checked={notifications[item.key as keyof typeof notifications]}
                                                    onChange={(e) => setNotifications({ ...notifications, [item.key]: e.target.checked })}
                                                    className="sr-only peer"
                                                />
                                                <div className="w-11 h-6 bg-gray-200 dark:bg-slate-600 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-primary-300 dark:peer-focus:ring-primary-800 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-primary-600"></div>
                                            </div>
                                        </label>
                                    ))}
                                </div>
                            </div>

                            {/* System Info */}
                            <div className="bg-white dark:bg-slate-800 rounded-xl border border-gray-200 dark:border-slate-700 shadow-sm overflow-hidden">
                                <div className="px-6 py-4 border-b border-gray-200 dark:border-slate-700 bg-gray-50 dark:bg-slate-800/50">
                                    <div className="flex items-center gap-3">
                                        <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-slate-500 to-slate-700 flex items-center justify-center">
                                            <Info className="text-white" size={20} />
                                        </div>
                                        <div>
                                            <h2 className="text-lg font-semibold text-gray-900 dark:text-white">System Info</h2>
                                            <p className="text-sm text-gray-500 dark:text-gray-400">Application details</p>
                                        </div>
                                    </div>
                                </div>

                                <div className="p-4 space-y-3">
                                    <div className="flex justify-between items-center py-2">
                                        <span className="text-sm text-gray-500 dark:text-gray-400">Version</span>
                                        <span className="text-sm font-medium text-gray-900 dark:text-white">1.0.0</span>
                                    </div>
                                    <div className="flex justify-between items-center py-2 border-t border-gray-100 dark:border-slate-700">
                                        <span className="text-sm text-gray-500 dark:text-gray-400">Environment</span>
                                        <span className="text-sm font-medium text-gray-900 dark:text-white">Production</span>
                                    </div>
                                    <div className="flex justify-between items-center py-2 border-t border-gray-100 dark:border-slate-700">
                                        <span className="text-sm text-gray-500 dark:text-gray-400">Last Login</span>
                                        <span className="text-sm font-medium text-gray-900 dark:text-white">
                                            {new Date().toLocaleDateString()}
                                        </span>
                                    </div>
                                    <div className="flex justify-between items-center py-2 border-t border-gray-100 dark:border-slate-700">
                                        <span className="text-sm text-gray-500 dark:text-gray-400">User ID</span>
                                        <span className="text-xs font-mono text-gray-500 dark:text-gray-400 truncate max-w-[120px]" title={user.id}>
                                            {user.id.slice(0, 8)}...
                                        </span>
                                    </div>
                                </div>
                            </div>

                        </div>
                    </div>
                </main>
            </div>
        </div>
    )
}
