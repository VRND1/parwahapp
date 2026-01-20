'use client'

import { useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { useAuth, isSupabaseConfigured } from '@/lib/auth'

export default function HomePage() {
  const { user, loading, error } = useAuth()
  const router = useRouter()

  useEffect(() => {
    if (!loading && !error) {
      if (user) {
        router.push('/dashboard')
      } else {
        router.push('/login')
      }
    }
  }, [user, loading, error, router])

  // Show configuration error
  if (!isSupabaseConfigured()) {
    return (
      <div className="container" style={{ padding: '40px', maxWidth: '600px' }}>
        <div className="card">
          <h1 style={{ color: '#dc3545', marginBottom: '20px' }}>⚠️ Configuration Error</h1>
          <p className="error" style={{ marginBottom: '20px' }}>
            Supabase environment variables are missing or invalid.
          </p>
          <div style={{ backgroundColor: '#f8f9fa', padding: '15px', borderRadius: '4px', marginTop: '20px' }}>
            <p style={{ marginBottom: '10px', fontWeight: 'bold' }}>Please check your <code>.env.local</code> file:</p>
            <ul style={{ marginLeft: '20px', lineHeight: '1.8' }}>
              <li><code>NEXT_PUBLIC_SUPABASE_URL</code> must be set</li>
              <li><code>NEXT_PUBLIC_SUPABASE_ANON_KEY</code> must be set</li>
            </ul>
            <p style={{ marginTop: '15px', fontSize: '14px', color: '#666' }}>
              After updating .env.local, restart the dev server with <code>npm run dev</code>
            </p>
          </div>
        </div>
      </div>
    )
  }

  // Show auth error
  if (error) {
    return (
      <div className="container" style={{ padding: '40px', maxWidth: '600px' }}>
        <div className="card">
          <h1 style={{ color: '#dc3545', marginBottom: '20px' }}>⚠️ Error</h1>
          <p className="error">{error}</p>
          <button
            className="btn btn-primary"
            onClick={() => window.location.reload()}
            style={{ marginTop: '20px' }}
          >
            Reload Page
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="container">
      <div className="card">Loading...</div>
    </div>
  )
}

