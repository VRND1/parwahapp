'use client'

import { useRouter } from 'next/navigation'

export default function SignUpPage() {
  const router = useRouter()

  return (
    <div className="container" style={{ maxWidth: '400px', marginTop: '100px' }}>
      <div className="card">
        <h1 style={{ marginBottom: '24px' }}>Signup Disabled</h1>
        <p style={{ marginBottom: '20px', color: '#666' }}>
          Signup is disabled. Please contact the administrator to get access.
        </p>
        <button
          className="btn btn-primary"
          onClick={() => router.push('/login')}
          style={{ width: '100%' }}
        >
          Go to Login
        </button>
      </div>
    </div>
  )
}
