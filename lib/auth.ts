import { supabase, isSupabaseConfigured } from './supabase'
import { useEffect, useState, useCallback, useRef } from 'react'
import type { User } from '@supabase/supabase-js'

// Re-export isSupabaseConfigured for convenience
export { isSupabaseConfigured }

export interface Profile {
  id: string
  email?: string  // Optional since it might come from auth.users
  name?: string
  role: 'superadmin' | 'finance_admin' | 'operations_admin' | 'mis_admin' | 'readonly_admin' | 'customer'
  status: 'active' | 'inactive'
  must_set_password?: boolean
  created_at?: string
}

export const useAuth = () => {
  const [user, setUser] = useState<User | null>(null)
  const [profile, setProfile] = useState<Profile | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const fetchingProfileRef = useRef(false)
  const mountedRef = useRef(true)

  const fetchProfile = useCallback(async (userId: string, retries = 3) => {
    // Prevent duplicate fetches
    if (fetchingProfileRef.current) {
      return
    }

    if (!supabase) {
      if (mountedRef.current) {
        setError('Supabase client is not available')
        setLoading(false)
      }
      return
    }

    fetchingProfileRef.current = true

    for (let attempt = 1; attempt <= retries; attempt++) {
      if (!mountedRef.current) {
        fetchingProfileRef.current = false
        return
      }

      try {
        const { data, error: profileError } = await supabase
          .from('profiles')
          .select('*')
          .eq('id', userId)
          .single()

        if (profileError) {
          // Profile not found - might be delayed trigger
          if (profileError.code === 'PGRST116' && attempt < retries) {
            if (process.env.NODE_ENV !== 'production') console.log(`Profile not found, retrying... (${attempt}/${retries})`)
            await new Promise(resolve => setTimeout(resolve, 500 * attempt))
            continue
          }

          // RLS error
          if (profileError.code === '42501') {
            if (mountedRef.current) {
              console.error('RLS permission denied')
              setError('Permission denied: Cannot access profile')
            }
          } else {
            console.error('Profile fetch error:', profileError)
          }

          if (mountedRef.current) {
            setProfile(null)
          }
          break
        } else if (data) {
          if (mountedRef.current) {
            setProfile(data as Profile)
            setError(null)
          }
          break
        }
      } catch (error: any) {
        console.error('Error fetching profile:', error)
        if (attempt === retries && mountedRef.current) {
          setProfile(null)
        }
      }
    }

    if (mountedRef.current) {
      fetchingProfileRef.current = false
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    mountedRef.current = true

    if (!isSupabaseConfigured()) {
      setError('Supabase is not configured. Please check your .env file.')
      setLoading(false)
      return
    }

    if (!supabase) {
      setError('Supabase client is not available.')
      setLoading(false)
      return
    }

    // Get initial session
    supabase.auth.getSession()
      .then(({ data: { session }, error: sessionError }) => {
        if (!mountedRef.current) return

        if (sessionError) {
          console.error('Session error:', sessionError)
          setError(sessionError.message)
          setLoading(false)
          return
        }

        if (session?.user) {
          setUser(session.user)
          fetchProfile(session.user.id)
        } else {
          setUser(null)
          setProfile(null)
          setLoading(false)
        }
      })
      .catch((err) => {
        if (!mountedRef.current) return
        console.error('Error getting session:', err)
        setError('Failed to get session')
        setLoading(false)
      })

    // Listen for auth changes
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      if (!mountedRef.current) return

      if (session?.user) {
        setUser(session.user)
        // Always fetch profile to get latest data from database
        // This ensures we get updated must_set_password flag after password is set
        fetchProfile(session.user.id)
      } else {
        setUser(null)
        setProfile(null)
        setLoading(false)
      }
    })

    return () => {
      mountedRef.current = false
      subscription.unsubscribe()
    }
  }, [fetchProfile])

  return { user, profile, loading, error }
}

export const signIn = async (email: string, password: string) => {
  if (!supabase) {
    return {
      data: null,
      error: { message: 'Supabase is not configured' } as any
    }
  }

  try {
    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    })

    if (error) {
      return { data, error }
    }

    // Check if user has profile and is active
    if (data.user) {
      const { data: profile, error: profileError } = await supabase
        .from('profiles')
        .select('status')
        .eq('id', data.user.id)
        .single()

      if (!profileError && profile) {
        if (profile.status === 'inactive') {
          // Sign out the user immediately
          await supabase.auth.signOut()
          return {
            data: null,
            error: {
              message: 'Your account has been deactivated. Please contact an administrator.'
            } as any
          }
        }
      }
    }

    return { data, error }
  } catch (error: any) {
    return {
      data: null,
      error: { message: error.message || 'Login failed' } as any
    }
  }
}

export const signOut = async () => {
  if (!supabase) {
    return { error: { message: 'Supabase is not configured' } as any }
  }

  try {
    const { error } = await supabase.auth.signOut()
    return { error }
  } catch (error: any) {
    return { error: { message: error.message || 'Sign out failed' } as any }
  }
}

export const signUp = async (email: string, password: string, name?: string) => {
  if (!supabase) {
    return {
      data: null,
      error: { message: 'Supabase is not configured' } as any,
      requiresConfirmation: false
    }
  }

  // Validate password
  if (password.length < 6) {
    return {
      data: null,
      error: { message: 'Password must be at least 6 characters' } as any,
      requiresConfirmation: false
    }
  }

  // Validate email
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
  if (!emailRegex.test(email)) {
    return {
      data: null,
      error: { message: 'Invalid email format' } as any,
      requiresConfirmation: false
    }
  }

  try {
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: {
          name: name || email.split('@')[0],
        },
        emailRedirectTo: typeof window !== 'undefined' ? `${window.location.origin}/dashboard` : undefined,
      },
    })

    // Check if email confirmation is required
    if (data.user && !data.session) {
      return {
        data,
        error: null,
        requiresConfirmation: true,
      }
    }

    return { data, error, requiresConfirmation: false }
  } catch (error: any) {
    return {
      data: null,
      error: { message: error.message || 'Sign up failed' } as any,
      requiresConfirmation: false,
    }
  }
}

export const waitForProfile = async (userId: string, maxWait = 10000): Promise<Profile | null> => {
  if (!supabase) return null

  const startTime = Date.now()
  const pollInterval = 1000

  while (Date.now() - startTime < maxWait) {
    const { data, error } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', userId)
      .single()

    if (!error && data) {
      return data as Profile
    }

    await new Promise(resolve => setTimeout(resolve, pollInterval))
  }

  return null
}

