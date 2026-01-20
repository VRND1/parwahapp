'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { supabase, isSupabaseConfigured } from '@/lib/supabase'
import { Loader2, AlertCircle, CheckCircle2 } from 'lucide-react'

export default function ConfirmPage() {
  const router = useRouter()
  const [error, setError] = useState<string | null>(null)
  const [processing, setProcessing] = useState(true)
  const [status, setStatus] = useState('Processing invitation...')

  useEffect(() => {
    const handleConfirmation = async () => {
      if (!isSupabaseConfigured()) {
        setError('Supabase is not configured')
        setProcessing(false)
        return
      }

      if (!supabase) {
        setError('Supabase client is not available')
        setProcessing(false)
        return
      }

      try {
        // Check for tokens in URL hash (used by invite links)
        const hashParams = new URLSearchParams(window.location.hash.substring(1))
        const accessToken = hashParams.get('access_token')
        const refreshToken = hashParams.get('refresh_token')
        const type = hashParams.get('type')

        // Check for code in query params (used by PKCE/OAuth)
        const queryParams = new URLSearchParams(window.location.search)
        const code = queryParams.get('code')

        if (accessToken && refreshToken) {
          // Handle token-based authentication (invite links)
          setStatus('Setting up your session...')
          
          const { data, error: sessionError } = await supabase.auth.setSession({
            access_token: accessToken,
            refresh_token: refreshToken
          })

          if (sessionError) {
            console.error('Error setting session:', sessionError)
            setError(sessionError.message || 'Failed to confirm invite. The link may be invalid or expired.')
            setProcessing(false)
            return
          }

          if (data.session) {
            setStatus('Session established! Redirecting...')
            // Short delay to show success before redirect
            setTimeout(() => {
              router.replace('/set-password')
            }, 500)
            return
          }
        } else if (code) {
          // Handle PKCE code exchange (OAuth flows)
          setStatus('Exchanging authorization code...')
          
          const { data, error: exchangeError } = await supabase.auth.exchangeCodeForSession(code)

          if (exchangeError) {
            console.error('Error exchanging code for session:', exchangeError)
            setError(exchangeError.message || 'Failed to confirm invite. The link may be invalid or expired.')
            setProcessing(false)
            return
          }

          if (data.session) {
            setStatus('Session established! Redirecting...')
            setTimeout(() => {
              router.replace('/set-password')
            }, 500)
            return
          }
        } else {
          // No tokens or code found - check if there's already a session
          const { data: { session } } = await supabase.auth.getSession()
          
          if (session) {
            // Already have a session, redirect to set-password
            router.replace('/set-password')
            return
          }
          
          // No valid authentication method found
          setError('Invalid or expired invitation link. Please request a new invite from your administrator.')
          setProcessing(false)
          return
        }

        // Fallback error
        setError('Unable to establish session. Please try again or contact admin.')
        setProcessing(false)

      } catch (err: any) {
        console.error('Exception during confirmation:', err)
        setError(err.message || 'An unexpected error occurred')
        setProcessing(false)
      }
    }

    handleConfirmation()
  }, [router])

  if (!isSupabaseConfigured()) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 p-4">
        <div className="max-w-md w-full bg-white rounded-2xl shadow-2xl p-8 text-center">
          <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <AlertCircle className="text-red-600" size={32} />
          </div>
          <h1 className="text-xl font-bold text-gray-900 mb-2">Configuration Error</h1>
          <p className="text-gray-500">Supabase is not configured. Please check your .env.local file.</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 p-4">
      <div className="max-w-md w-full bg-white rounded-2xl shadow-2xl p-8 text-center">
        {processing ? (
          <>
            <div className="w-16 h-16 bg-primary-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <Loader2 className="text-primary-600 animate-spin" size={32} />
            </div>
            <h1 className="text-xl font-bold text-gray-900 mb-2">Processing Invitation</h1>
            <p className="text-gray-500">{status}</p>
          </>
        ) : error ? (
          <>
            <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <AlertCircle className="text-red-600" size={32} />
            </div>
            <h1 className="text-xl font-bold text-gray-900 mb-2">Confirmation Failed</h1>
            <p className="text-gray-500 mb-6">{error}</p>
            <button
              onClick={() => router.push('/login')}
              className="w-full py-3 bg-primary-600 text-white rounded-xl font-semibold hover:bg-primary-700 transition-colors"
            >
              Go to Login
            </button>
          </>
        ) : (
          <>
            <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <CheckCircle2 className="text-green-600" size={32} />
            </div>
            <h1 className="text-xl font-bold text-gray-900 mb-2">Success!</h1>
            <p className="text-gray-500">Redirecting to set your password...</p>
          </>
        )}
      </div>
    </div>
  )
}
