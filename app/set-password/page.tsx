'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { supabase, isSupabaseConfigured } from '@/lib/supabase'
import { useAuth } from '@/lib/auth'
import {
  Lock,
  Eye,
  EyeOff,
  AlertCircle,
  Loader2,
  Shield,
  CheckCircle2,
  KeyRound,
  BarChart3,
  Package,
  Users
} from 'lucide-react'

export default function SetPasswordPage() {
  const router = useRouter()
  const { user, profile, loading: authLoading } = useAuth()
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [loading, setLoading] = useState(false)
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)
  const [checkingSession, setCheckingSession] = useState(true)
  const [sessionValid, setSessionValid] = useState(false)

  // Guard: Prevent users who don't need password setup from accessing this page
  useEffect(() => {
    // Wait for auth to finish loading
    if (authLoading) {
      return
    }

    // If no user, redirect to login
    if (!user) {
      router.replace('/login')
      return
    }

    // Wait for profile to load
    if (user && !profile) {
      return
    }

    // If user and profile exist but must_set_password is false, redirect to dashboard
    if (user && profile && (profile as any).must_set_password === false) {
      router.replace('/dashboard')
      return
    }
  }, [user, profile, authLoading, router])

  useEffect(() => {
    const checkSession = async () => {
      if (!isSupabaseConfigured()) {
        setError('Supabase is not configured')
        setCheckingSession(false)
        return
      }

      if (!supabase) {
        setError('Supabase client is not available')
        setCheckingSession(false)
        return
      }

      try {
        const { data: { session }, error: sessionError } = await supabase.auth.getSession()

        if (sessionError || !session) {
          setError('Session expired or invalid invite. Please contact admin.')
          setSessionValid(false)
        } else {
          setSessionValid(true)
        }
      } catch (err: any) {
        console.error('Error checking session:', err)
        setError('Failed to verify session. Please try again.')
        setSessionValid(false)
      } finally {
        setCheckingSession(false)
      }
    }

    checkSession()
  }, [])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setSuccess('')
    setLoading(true)

    // Validate passwords match
    if (password !== confirmPassword) {
      setError('Passwords do not match')
      setLoading(false)
      return
    }

    // Validate minimum length
    if (password.length < 8) {
      setError('Password must be at least 8 characters long')
      setLoading(false)
      return
    }

    if (!supabase) {
      setError('Supabase client is not available')
      setLoading(false)
      return
    }

    try {
      // Step 1: Update password
      const { error: updateError } = await supabase.auth.updateUser({ password })

      if (updateError) {
        setError(updateError.message || 'Failed to set password')
        setLoading(false)
        return
      }

      // Step 2: Get current user
      const { data: { user }, error: userError } = await supabase.auth.getUser()

      if (userError || !user) {
        setError('Failed to get user information. Please try again.')
        setLoading(false)
        return
      }

      // Step 3: Update profile to set must_set_password = false AND status = active
      const { error: profileUpdateError } = await supabase
        .from('profiles')
        .update({ 
          must_set_password: false,
          status: 'active'
        })
        .eq('id', user.id)

      if (profileUpdateError) {
        console.error('Error updating profile:', profileUpdateError)
        setError(`Password was set, but failed to update profile: ${profileUpdateError.message}. Please contact admin.`)
        setLoading(false)
        return
      }

      // Success - both password and profile updated
      setSuccess('Password set successfully! Redirecting to login...')
      
      // Redirect to login after a short delay
      setTimeout(() => {
        router.replace('/login')
      }, 1500)
    } catch (err: any) {
      console.error('Error setting password:', err)
      setError(err.message || 'Failed to set password')
      setLoading(false)
    }
  }

  const features = [
    { icon: BarChart3, title: 'Real-time Analytics', desc: 'Track performance metrics' },
    { icon: Package, title: 'Inventory Control', desc: 'Manage stock efficiently' },
    { icon: Users, title: 'Team Management', desc: 'Role-based access control' },
    { icon: Shield, title: 'Secure & Reliable', desc: 'Enterprise-grade security' },
  ]

  // Configuration Error
  if (!isSupabaseConfigured()) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 p-4">
        <div className="max-w-md w-full bg-white rounded-2xl shadow-2xl p-8 text-center">
          <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <AlertCircle className="text-red-600" size={32} />
          </div>
          <h1 className="text-xl font-bold text-gray-900 mb-2">Configuration Required</h1>
          <p className="text-gray-500">Supabase is not configured. Please check your .env.local file.</p>
        </div>
      </div>
    )
  }

  // Checking Session
  if (checkingSession) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 p-4">
        <div className="max-w-md w-full bg-white rounded-2xl shadow-2xl p-8 text-center">
          <div className="w-16 h-16 bg-primary-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <Loader2 className="text-primary-600 animate-spin" size={32} />
          </div>
          <h1 className="text-xl font-bold text-gray-900 mb-2">Verifying Session</h1>
          <p className="text-gray-500">Please wait while we verify your session...</p>
        </div>
      </div>
    )
  }

  // Invalid Session
  if (!sessionValid) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 p-4">
        <div className="max-w-md w-full bg-white rounded-2xl shadow-2xl p-8 text-center">
          <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <AlertCircle className="text-red-600" size={32} />
          </div>
          <h1 className="text-xl font-bold text-gray-900 mb-2">Session Invalid</h1>
          <p className="text-gray-500 mb-6">{error || 'Session expired or invalid invite. Please contact admin.'}</p>
          <button
            onClick={() => router.push('/login')}
            className="w-full py-3 bg-primary-600 text-white rounded-xl font-semibold hover:bg-primary-700 transition-colors"
          >
            Go to Login
          </button>
        </div>
      </div>
    )
  }

  // Loading auth or waiting for profile
  if (authLoading || !user || !profile) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 p-4">
        <div className="max-w-md w-full bg-white rounded-2xl shadow-2xl p-8 text-center">
          <div className="w-16 h-16 bg-primary-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <Loader2 className="text-primary-600 animate-spin" size={32} />
          </div>
          <h1 className="text-xl font-bold text-gray-900 mb-2">Loading</h1>
          <p className="text-gray-500">Please wait while we verify your access...</p>
        </div>
      </div>
    )
  }

  // If must_set_password is false, don't render the form (redirect should happen in useEffect)
  if ((profile as any).must_set_password === false) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 p-4">
        <div className="max-w-md w-full bg-white rounded-2xl shadow-2xl p-8 text-center">
          <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <CheckCircle2 className="text-green-600" size={32} />
          </div>
          <h1 className="text-xl font-bold text-gray-900 mb-2">Redirecting</h1>
          <p className="text-gray-500">You don't need to set your password. Redirecting to dashboard...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen flex">
      {/* Left Panel - Branding & Features */}
      <div className="hidden lg:flex lg:w-1/2 xl:w-3/5 bg-gradient-to-br from-primary-600 via-primary-700 to-primary-900 relative overflow-hidden">
        {/* Background Pattern */}
        <div className="absolute inset-0 opacity-10">
          <div className="absolute top-0 left-0 w-96 h-96 bg-white rounded-full -translate-x-1/2 -translate-y-1/2"></div>
          <div className="absolute bottom-0 right-0 w-[500px] h-[500px] bg-white rounded-full translate-x-1/4 translate-y-1/4"></div>
          <div className="absolute top-1/2 left-1/2 w-72 h-72 bg-white rounded-full -translate-x-1/2 -translate-y-1/2"></div>
        </div>

        {/* Content */}
        <div className="relative z-10 flex flex-col justify-between p-12 xl:p-16 w-full">
          {/* Logo */}
          <div>
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 bg-white/20 backdrop-blur-sm rounded-xl flex items-center justify-center">
                <span className="text-2xl font-bold text-white">E</span>
              </div>
              <div>
                <h1 className="text-2xl font-bold text-white">ERP System</h1>
                <p className="text-primary-100 text-sm">Enterprise Resource Planning</p>
              </div>
            </div>
          </div>

          {/* Main Content */}
          <div className="my-auto">
            <h2 className="text-4xl xl:text-5xl font-bold text-white mb-6 leading-tight">
              Welcome to the<br />
              <span className="text-primary-200">Team!</span>
            </h2>
            <p className="text-primary-100 text-lg mb-12 max-w-md">
              You've been invited to join our ERP platform. Create your password 
              to get started with your new account.
            </p>

            {/* Features Grid */}
            <div className="grid grid-cols-2 gap-4">
              {features.map((feature, index) => {
                const Icon = feature.icon
                return (
                  <div
                    key={index}
                    className="bg-white/10 backdrop-blur-sm rounded-xl p-4 border border-white/10 hover:bg-white/20 transition-colors"
                  >
                    <div className="w-10 h-10 bg-white/20 rounded-lg flex items-center justify-center mb-3">
                      <Icon className="text-white" size={20} />
                    </div>
                    <h3 className="text-white font-semibold mb-1">{feature.title}</h3>
                    <p className="text-primary-200 text-sm">{feature.desc}</p>
                  </div>
                )
              })}
            </div>
          </div>

          {/* Footer */}
          <div className="text-primary-200 text-sm">
            © 2024 ERP System. All rights reserved.
          </div>
        </div>
      </div>

      {/* Right Panel - Set Password Form */}
      <div className="w-full lg:w-1/2 xl:w-2/5 flex items-center justify-center bg-gray-50 dark:bg-slate-900 p-6 sm:p-12">
        <div className="w-full max-w-md">
          {/* Mobile Logo */}
          <div className="lg:hidden mb-8 text-center">
            <div className="inline-flex items-center gap-3">
              <div className="w-12 h-12 bg-primary-600 rounded-xl flex items-center justify-center">
                <span className="text-2xl font-bold text-white">E</span>
              </div>
              <div className="text-left">
                <h1 className="text-xl font-bold text-gray-900 dark:text-white">ERP System</h1>
                <p className="text-gray-500 dark:text-gray-400 text-sm">Enterprise Resource Planning</p>
              </div>
            </div>
          </div>

          {/* Welcome Text */}
          <div className="mb-8">
            <div className="w-14 h-14 bg-primary-100 dark:bg-primary-900/30 rounded-2xl flex items-center justify-center mb-4">
              <KeyRound className="text-primary-600 dark:text-primary-400" size={28} />
            </div>
            <h2 className="text-2xl sm:text-3xl font-bold text-gray-900 dark:text-white mb-2">
              Set Your Password
            </h2>
            <p className="text-gray-500 dark:text-gray-400">
              {user?.email ? (
                <>Setting up password for <span className="font-medium text-gray-700 dark:text-gray-300">{user.email}</span></>
              ) : (
                'Set a secure password to complete your account setup'
              )}
            </p>
          </div>

          {/* Set Password Form */}
          <form onSubmit={handleSubmit} className="space-y-5">
            {/* Password Field */}
            <div>
              <label htmlFor="password" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                New Password
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                  <Lock className="text-gray-400" size={20} />
                </div>
                <input
                  id="password"
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  disabled={loading || !!success}
                  placeholder="Minimum 8 characters"
                  minLength={8}
                  className="w-full pl-12 pr-12 py-3.5 bg-white dark:bg-slate-800 border border-gray-200 dark:border-slate-700 rounded-xl text-gray-900 dark:text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute inset-y-0 right-0 pr-4 flex items-center text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 transition-colors"
                >
                  {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                </button>
              </div>
            </div>

            {/* Confirm Password Field */}
            <div>
              <label htmlFor="confirm-password" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Confirm Password
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                  <Lock className="text-gray-400" size={20} />
                </div>
                <input
                  id="confirm-password"
                  type={showConfirmPassword ? 'text' : 'password'}
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  required
                  disabled={loading || !!success}
                  placeholder="Confirm your password"
                  minLength={8}
                  className="w-full pl-12 pr-12 py-3.5 bg-white dark:bg-slate-800 border border-gray-200 dark:border-slate-700 rounded-xl text-gray-900 dark:text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                />
                <button
                  type="button"
                  onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                  className="absolute inset-y-0 right-0 pr-4 flex items-center text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 transition-colors"
                >
                  {showConfirmPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                </button>
              </div>
            </div>

            {/* Error Message */}
            {error && (
              <div className="flex items-start gap-3 p-4 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-xl">
                <AlertCircle className="text-red-500 shrink-0 mt-0.5" size={20} />
                <div>
                  <p className="text-red-800 dark:text-red-200 font-medium text-sm">Error</p>
                  <p className="text-red-600 dark:text-red-300 text-sm">{error}</p>
                </div>
              </div>
            )}

            {/* Success Message */}
            {success && (
              <div className="flex items-start gap-3 p-4 bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-xl">
                <CheckCircle2 className="text-green-500 shrink-0 mt-0.5" size={20} />
                <div>
                  <p className="text-green-800 dark:text-green-200 font-medium text-sm">Success</p>
                  <p className="text-green-600 dark:text-green-300 text-sm">{success}</p>
                </div>
              </div>
            )}

            {/* Submit Button */}
            <button
              type="submit"
              disabled={loading || !!success}
              className="relative w-full py-4 bg-gradient-to-r from-primary-600 to-primary-700 text-white rounded-xl font-semibold hover:from-primary-700 hover:to-primary-800 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed transition-all shadow-lg shadow-primary-500/25 hover:shadow-xl hover:shadow-primary-500/30"
            >
              {loading ? (
                <span className="flex items-center justify-center gap-2">
                  <Loader2 className="animate-spin" size={20} />
                  Setting Password...
                </span>
              ) : success ? (
                <span className="flex items-center justify-center gap-2">
                  <CheckCircle2 size={20} />
                  Redirecting...
                </span>
              ) : (
                'Set Password'
              )}
            </button>
          </form>

          {/* Divider */}
          <div className="relative my-8">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-gray-200 dark:border-slate-700"></div>
            </div>
            <div className="relative flex justify-center text-sm">
              <span className="px-4 bg-gray-50 dark:bg-slate-900 text-gray-500 dark:text-gray-400">
                Protected by enterprise security
              </span>
            </div>
          </div>

          {/* Security Badge */}
          <div className="flex items-center justify-center gap-6 text-gray-400 dark:text-gray-500">
            <div className="flex items-center gap-2">
              <Shield size={16} />
              <span className="text-xs">256-bit SSL</span>
            </div>
            <div className="flex items-center gap-2">
              <Lock size={16} />
              <span className="text-xs">Encrypted</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
