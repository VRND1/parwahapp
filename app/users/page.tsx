'use client'

import { useState, useEffect, useCallback, useRef } from 'react'
import { useRouter } from 'next/navigation'
import { supabase, isSupabaseConfigured } from '@/lib/supabase'
import { useAuth, signOut, Profile } from '@/lib/auth'
import { Sidebar } from '../components/dashboard/Sidebar'
import { Header } from '../components/dashboard/Header'
import {
  Users,
  UserPlus,
  AlertCircle,
  CheckCircle,
  X,
  Shield,
  Ban,
  Mail,
  Search,
  MoreVertical,
  Check,
  Loader2,
  Trash2
} from 'lucide-react'

// Role badge colors
const roleBadgeColors: Record<string, string> = {
  superadmin: 'bg-purple-100 text-purple-800 border-purple-200',
  operations_admin: 'bg-blue-100 text-blue-800 border-blue-200',
  finance_admin: 'bg-green-100 text-green-800 border-green-200',
  mis_admin: 'bg-orange-100 text-orange-800 border-orange-200',
  readonly_admin: 'bg-gray-100 text-gray-800 border-gray-200'
}

// Role display names
const roleDisplayNames: Record<string, string> = {
  superadmin: 'Super Admin',
  operations_admin: 'Operations',
  finance_admin: 'Finance',
  mis_admin: 'MIS',
  readonly_admin: 'Read Only'
}

export default function UsersPage() {
  const { user, profile, loading: authLoading } = useAuth()
  const [users, setUsers] = useState<Profile[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [updating, setUpdating] = useState<string | null>(null)
  const [searchQuery, setSearchQuery] = useState('')
  const router = useRouter()

  // Invite user form state
  const [showInviteForm, setShowInviteForm] = useState(false)
  const [inviteEmail, setInviteEmail] = useState('')
  const [inviteRole, setInviteRole] = useState<'superadmin' | 'operations_admin' | 'finance_admin' | 'mis_admin' | 'readonly_admin'>('operations_admin')
  const [inviteLoading, setInviteLoading] = useState(false)

  // Refs to prevent infinite loops
  const hasFetchedRef = useRef(false)
  const fetchInProgressRef = useRef(false)
  const lastProfileIdRef = useRef<string | null>(null)

  // Delete user state
  const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null)
  const [deleteConfirmEmail, setDeleteConfirmEmail] = useState<string>('')
  const [deleting, setDeleting] = useState(false)
  const [isSidebarOpen, setIsSidebarOpen] = useState(false)

  const fetchUsers = useCallback(async () => {
    if (fetchInProgressRef.current) {
      return
    }

    if (!supabase) {
      setError('Supabase is not configured')
      setLoading(false)
      return
    }

    fetchInProgressRef.current = true

    try {
      setError('')
      setLoading(true)

      const { data, error: queryError } = await supabase
        .from('profiles')
        .select('*')
        .is('customer_id', null)
        .order('id', { ascending: true })

      if (queryError) {
        console.error('Error fetching users:', queryError.code, queryError.message)

        if (queryError.code === '42703') {
          setError('Database schema error: Column does not exist in profiles table.')
          setUsers([])
          fetchInProgressRef.current = false
          setLoading(false)
          return
        }

        if (queryError.code === '42501' || queryError.message.includes('permission')) {
          setError('Access denied: You do not have permission to view users')
          setUsers([])
          fetchInProgressRef.current = false
          setLoading(false)
          return
        }

        if (queryError.code === 'PGRST116') {
          setError('No users found')
          setUsers([])
          fetchInProgressRef.current = false
          setLoading(false)
          return
        }

        setError(`Error: ${queryError.message} (Code: ${queryError.code || 'unknown'})`)
        setUsers([])
      } else {
        const profileData = data || []

        try {
          const userIds = profileData.map((p: any) => p.id)
          const emailResponse = await fetch('/api/users/emails', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ userIds }),
          })

          if (emailResponse.ok) {
            const { emails } = await emailResponse.json()
            const profilesWithEmails = profileData.map((profile: any) => ({
              ...profile,
              email: emails[profile.id] || profile.email || 'N/A',
            }))

            const sorted = profilesWithEmails.sort((a: any, b: any) => {
              if (a.email && b.email && a.email !== 'N/A' && b.email !== 'N/A') {
                return a.email.localeCompare(b.email)
              }
              return (a.id || '').localeCompare(b.id || '')
            })
            setUsers(sorted as Profile[])
          } else {
            const sorted = profileData.sort((a: any, b: any) =>
              (a.id || '').localeCompare(b.id || '')
            )
            setUsers(sorted as Profile[])
          }
        } catch (emailError) {
          console.error('Error fetching emails:', emailError)
          const sorted = profileData.sort((a: any, b: any) =>
            (a.id || '').localeCompare(b.id || '')
          )
          setUsers(sorted as Profile[])
        }
      }
    } catch (err: any) {
      console.error('Exception fetching users:', err)
      setError(err.message || 'Failed to fetch users')
      setUsers([])
    } finally {
      fetchInProgressRef.current = false
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    if (hasFetchedRef.current && lastProfileIdRef.current === profile?.id) {
      return
    }

    if (!authLoading && !user) {
      router.push('/login')
      return
    }

    if (authLoading) {
      return
    }

    if (!profile) {
      setError('Unable to load your profile. Please try logging in again.')
      setLoading(false)
      return
    }

    if (profile.role !== 'superadmin') {
      setLoading(false)
      return
    }

    if (profile.role === 'superadmin' && !fetchInProgressRef.current) {
      hasFetchedRef.current = true
      lastProfileIdRef.current = profile.id
      fetchUsers()
    }
  }, [user, profile, authLoading, router, fetchUsers])

  useEffect(() => {
    if (!user) {
      hasFetchedRef.current = false
      lastProfileIdRef.current = null
    }
  }, [user])

  const handleUpdate = async (userId: string, field: 'role' | 'status', value: string) => {
    if (!supabase) {
      setError('Supabase is not configured')
      return
    }

    if (field === 'role' && userId === user?.id && profile?.role === 'superadmin') {
      setError('You cannot change your own role. Ask another superadmin to do it.')
      return
    }

    if (field === 'status' && userId === user?.id && value === 'inactive') {
      setError('You cannot deactivate your own account.')
      return
    }

    try {
      setError('')
      setUpdating(userId)

      const { error } = await supabase
        .from('profiles')
        .update({ [field]: value })
        .eq('id', userId)

      if (error) {
        if (error.code === '42501' || error.message.includes('permission')) {
          setError('Access denied: You do not have permission to update users')
        } else {
          setError(error.message)
        }
      } else {
        setUsers(prevUsers =>
          prevUsers.map(u =>
            u.id === userId ? { ...u, [field]: value } : u
          )
        )
        setSuccess(`User ${field} updated successfully`)
        setTimeout(() => setSuccess(''), 3000)
      }
    } catch (err: any) {
      setError(err.message || 'Failed to update user')
    } finally {
      setUpdating(null)
    }
  }

  const handleSignOut = async () => {
    await signOut()
    router.push('/login')
  }

  // Delete user permanently
  const handleDeleteUser = async (userId: string) => {
    if (!supabase) {
      setError('Supabase is not configured')
      return
    }

    if (userId === user?.id) {
      setError('You cannot delete your own account.')
      setDeleteConfirmId(null)
      return
    }

    setDeleting(true)
    setError('')

    try {
      // Get the session token for API call
      const { data: { session }, error: sessionError } = await supabase.auth.getSession()

      if (sessionError || !session?.access_token) {
        setError('Not authenticated. Please log in again.')
        setDeleting(false)
        setDeleteConfirmId(null)
        return
      }

      // Call API to delete user (requires admin privileges)
      const response = await fetch('/api/admin/delete-user', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${session.access_token}`
        },
        body: JSON.stringify({ userId })
      })

      const data = await response.json()

      if (!response.ok) {
        setError(data.error || 'Failed to delete user')
        setDeleteConfirmId(null)
        setDeleting(false)
        return
      }

      // Remove user from local state
      setUsers(prevUsers => prevUsers.filter(u => u.id !== userId))
      setSuccess('User deleted successfully')
      setDeleteConfirmId(null)
      setTimeout(() => setSuccess(''), 3000)

    } catch (err: any) {
      console.error('Error deleting user:', err)
      setError(err.message || 'Failed to delete user')
      setDeleteConfirmId(null)
    } finally {
      setDeleting(false)
    }
  }

  const handleInviteUser = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!supabase) {
      setError('Supabase is not configured')
      return
    }

    setError('')
    setSuccess('')
    setInviteLoading(true)

    try {
      const { data: { session }, error: sessionError } = await supabase.auth.getSession()

      if (sessionError || !session?.access_token) {
        setError('Not authenticated. Please log in again.')
        setInviteLoading(false)
        return
      }

      const token = session.access_token

      const response = await fetch('/api/admin/invite-user', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          email: inviteEmail.trim(),
          role: inviteRole
        })
      })

      const data = await response.json()

      if (!response.ok) {
        setError(data.error || 'Failed to invite user')
        setInviteLoading(false)
        return
      }

      setSuccess(`User invited successfully! An invitation has been sent to ${inviteEmail}`)
      setInviteEmail('')
      setInviteRole('operations_admin')
      setShowInviteForm(false)

      hasFetchedRef.current = false
      lastProfileIdRef.current = null
      await fetchUsers()

    } catch (err: any) {
      console.error('Error inviting user:', err)
      setError(err.message || 'Failed to invite user')
    } finally {
      setInviteLoading(false)
    }
  }

  // Filter users based on search query
  const filteredUsers = users.filter(u => {
    if (!searchQuery) return true
    const query = searchQuery.toLowerCase()
    return (
      u.email?.toLowerCase().includes(query) ||
      u.role?.toLowerCase().includes(query) ||
      u.id?.toLowerCase().includes(query)
    )
  })

  // Loading and error states
  if (!isSupabaseConfigured()) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 p-4">
        <div className="max-w-md w-full bg-white rounded-xl shadow-lg p-8 text-center">
          <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <AlertCircle className="text-red-600" size={32} />
          </div>
          <h1 className="text-xl font-bold text-gray-900 mb-2">Configuration Required</h1>
          <p className="text-gray-500 mb-6">Supabase is not configured. Please check your .env.local file.</p>
        </div>
      </div>
    )
  }

  if (authLoading || loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600 mx-auto mb-4"></div>
          <p className="text-gray-500">Loading users...</p>
        </div>
      </div>
    )
  }

  if (!user) {
    return null
  }

  if (profile?.role !== 'superadmin') {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 p-4">
        <div className="max-w-md w-full bg-white rounded-xl shadow-lg p-8 text-center">
          <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <Shield className="text-red-600" size={32} />
          </div>
          <h1 className="text-xl font-bold text-gray-900 mb-2">Access Denied</h1>
          <p className="text-gray-500 mb-6">You must be a Super Admin to access user management.</p>
          <button
            onClick={() => router.push('/dashboard')}
            className="w-full px-4 py-2.5 bg-primary-600 text-white rounded-lg font-medium hover:bg-primary-700 transition-colors"
          >
            Back to Dashboard
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Sidebar userRole={profile?.role} isOpen={isSidebarOpen} onClose={() => setIsSidebarOpen(false)} />

      <div className="sidebar-offset transition-all duration-300">
        <Header userEmail={user.email} onSignOut={handleSignOut} onMenuClick={() => setIsSidebarOpen(true)} />

        <main className="p-4 md:p-8 max-w-7xl mx-auto">
          {/* Page Header */}
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-6">
            <div>
              <h1 className="text-2xl md:text-3xl font-bold text-gray-900 flex items-center gap-3">
                <Users className="text-primary-600" size={28} />
                User Management
              </h1>
              <p className="text-gray-500 mt-1">
                Manage user accounts, roles, and permissions
              </p>
            </div>
            <button
              onClick={() => setShowInviteForm(!showInviteForm)}
              className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-lg font-medium transition-colors ${showInviteForm
                ? 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                : 'bg-primary-600 text-white hover:bg-primary-700'
                }`}
            >
              {showInviteForm ? (
                <>
                  <X size={18} />
                  Cancel
                </>
              ) : (
                <>
                  <UserPlus size={18} />
                  Invite User
                </>
              )}
            </button>
          </div>

          {/* Status Messages */}
          {error && (
            <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg flex items-start gap-3">
              <AlertCircle className="text-red-600 shrink-0 mt-0.5" size={20} />
              <div className="flex-1">
                <p className="text-red-800 font-medium">Error</p>
                <p className="text-red-600 text-sm">{error}</p>
              </div>
              <button onClick={() => setError('')} className="text-red-400 hover:text-red-600">
                <X size={18} />
              </button>
            </div>
          )}

          {success && (
            <div className="mb-6 p-4 bg-green-50 border border-green-200 rounded-lg flex items-start gap-3">
              <CheckCircle className="text-green-600 shrink-0 mt-0.5" size={20} />
              <div className="flex-1">
                <p className="text-green-800 font-medium">Success</p>
                <p className="text-green-600 text-sm">{success}</p>
              </div>
              <button onClick={() => setSuccess('')} className="text-green-400 hover:text-green-600">
                <X size={18} />
              </button>
            </div>
          )}

          {/* Invite User Form */}
          {showInviteForm && (
            <div className="bg-white rounded-xl border border-gray-200 p-6 shadow-sm mb-6">
              <h2 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
                <UserPlus size={20} className="text-primary-600" />
                Invite New User
              </h2>
              <form onSubmit={handleInviteUser}>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="md:col-span-1">
                    <label className="block text-sm font-medium text-gray-700 mb-1">Email Address *</label>
                    <div className="relative">
                      <Mail className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
                      <input
                        type="email"
                        value={inviteEmail}
                        onChange={(e) => setInviteEmail(e.target.value)}
                        placeholder="user@example.com"
                        required
                        disabled={inviteLoading}
                        className="w-full pl-10 pr-3 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 disabled:bg-gray-100"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Role *</label>
                    <select
                      value={inviteRole}
                      onChange={(e) => setInviteRole(e.target.value as typeof inviteRole)}
                      disabled={inviteLoading}
                      className="w-full px-3 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 disabled:bg-gray-100"
                    >
                      <option value="superadmin">Super Admin</option>
                      <option value="operations_admin">Operations Admin</option>
                      <option value="finance_admin">Finance Admin</option>
                      <option value="mis_admin">MIS Admin</option>
                      <option value="readonly_admin">Read Only Admin</option>
                    </select>
                  </div>

                  <div className="flex items-end">
                    <button
                      type="submit"
                      disabled={inviteLoading || !inviteEmail.trim()}
                      className="w-full px-4 py-2.5 bg-primary-600 text-white rounded-lg font-medium hover:bg-primary-700 disabled:opacity-50 disabled:cursor-not-allowed inline-flex items-center justify-center gap-2"
                    >
                      {inviteLoading ? (
                        <>
                          <Loader2 className="animate-spin" size={18} />
                          Sending...
                        </>
                      ) : (
                        <>
                          <UserPlus size={18} />
                          Send Invitation
                        </>
                      )}
                    </button>
                  </div>
                </div>
              </form>
            </div>
          )}

          {/* Search and Stats */}
          <div className="bg-white rounded-xl border border-gray-200 p-4 shadow-sm mb-6">
            <div className="flex flex-col md:flex-row md:items-center gap-4">
              <div className="flex-1 relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                <input
                  type="text"
                  placeholder="Search by email, role, or ID..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-10 pr-4 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
                />
              </div>
              <div className="flex items-center gap-4 text-sm text-gray-500">
                <span className="inline-flex items-center gap-1">
                  <span className="w-2 h-2 bg-green-500 rounded-full"></span>
                  {users.filter(u => u.status === 'active' && !u.must_set_password).length} Active
                </span>
                <span className="inline-flex items-center gap-1">
                  <span className="w-2 h-2 bg-yellow-500 rounded-full"></span>
                  {users.filter(u => u.must_set_password === true).length} Pending
                </span>
                <span className="inline-flex items-center gap-1">
                  <span className="w-2 h-2 bg-gray-400 rounded-full"></span>
                  {users.filter(u => u.status === 'inactive' && !u.must_set_password).length} Inactive
                </span>
                <span className="text-gray-400">|</span>
                <span>{filteredUsers.length} of {users.length} users</span>
              </div>
            </div>
          </div>

          {/* Users Table */}
          <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[800px]">
                <thead className="bg-gray-50 border-b border-gray-200">
                  <tr>
                    <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">User</th>
                    <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">Role</th>
                    <th className="px-6 py-4 text-center text-xs font-semibold text-gray-600 uppercase tracking-wider">Status</th>
                    <th className="px-6 py-4 text-center text-xs font-semibold text-gray-600 uppercase tracking-wider w-20">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {filteredUsers.length === 0 ? (
                    <tr>
                      <td colSpan={4} className="px-6 py-12 text-center">
                        <Users className="mx-auto text-gray-300 mb-4" size={48} />
                        <h3 className="text-lg font-medium text-gray-900 mb-1">No users found</h3>
                        <p className="text-gray-500">
                          {searchQuery ? 'Try adjusting your search query' : 'Invite users to get started'}
                        </p>
                      </td>
                    </tr>
                  ) : (
                    filteredUsers.map((userProfile) => (
                      <tr key={userProfile.id} className="hover:bg-gray-50 transition-colors">
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-3">
                            <div className="w-10 h-10 bg-gradient-to-br from-primary-400 to-primary-600 rounded-full flex items-center justify-center text-white font-medium text-sm">
                              {(userProfile.email || 'U')[0].toUpperCase()}
                            </div>
                            <div>
                              <div className="font-medium text-gray-900">
                                {userProfile.email || 'No email'}
                              </div>
                              <div className="text-xs text-gray-500 font-mono">
                                ID: {userProfile.id.substring(0, 8)}...
                              </div>
                            </div>
                            {userProfile.id === user?.id && (
                              <span className="ml-2 px-2 py-0.5 bg-primary-100 text-primary-700 text-xs font-medium rounded-full">
                                You
                              </span>
                            )}
                          </div>
                        </td>
                        <td className="px-6 py-4">
                          <select
                            value={userProfile.role}
                            onChange={(e) => handleUpdate(userProfile.id, 'role', e.target.value)}
                            disabled={updating === userProfile.id || userProfile.id === user?.id}
                            className={`px-3 py-1.5 text-sm font-medium rounded-lg border focus:outline-none focus:ring-2 focus:ring-primary-500 ${roleBadgeColors[userProfile.role] || 'bg-gray-100 text-gray-800 border-gray-200'
                              } ${userProfile.id === user?.id ? 'cursor-not-allowed opacity-75' : 'cursor-pointer'}`}
                          >
                            <option value="superadmin">Super Admin</option>
                            <option value="operations_admin">Operations Admin</option>
                            <option value="finance_admin">Finance Admin</option>
                            <option value="mis_admin">MIS Admin</option>
                            <option value="readonly_admin">Read Only Admin</option>
                          </select>
                        </td>
                        <td className="px-6 py-4 text-center">
                          {userProfile.must_set_password ? (
                            <span className="inline-flex items-center gap-1.5 px-3 py-1.5 text-sm font-medium rounded-lg bg-yellow-100 text-yellow-800 border border-yellow-200">
                              <span className="w-2 h-2 bg-yellow-500 rounded-full animate-pulse"></span>
                              Pending Setup
                            </span>
                          ) : (
                            <select
                              value={userProfile.status}
                              onChange={(e) => handleUpdate(userProfile.id, 'status', e.target.value)}
                              disabled={updating === userProfile.id || userProfile.id === user?.id}
                              className={`px-3 py-1.5 text-sm font-medium rounded-lg border focus:outline-none focus:ring-2 focus:ring-primary-500 ${userProfile.status === 'active'
                                ? 'bg-green-100 text-green-800 border-green-200'
                                : 'bg-red-100 text-red-800 border-red-200'
                                } ${userProfile.id === user?.id ? 'cursor-not-allowed opacity-75' : 'cursor-pointer'}`}
                            >
                              <option value="active">Active</option>
                              <option value="inactive">Inactive</option>
                            </select>
                          )}
                        </td>
                        <td className="px-6 py-4 text-center">
                          {updating === userProfile.id ? (
                            <Loader2 className="animate-spin text-primary-600 mx-auto" size={20} />
                          ) : userProfile.id === user?.id ? (
                            <span className="text-xs text-gray-400">—</span>
                          ) : (
                            <button
                              onClick={() => {
                                setDeleteConfirmId(userProfile.id)
                                setDeleteConfirmEmail(userProfile.email || 'this user')
                              }}
                              className="p-2 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                              title="Delete User"
                            >
                              <Trash2 size={18} />
                            </button>
                          )}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>

          {/* Summary Stats */}
          <div className="grid grid-cols-2 md:grid-cols-5 gap-4 mt-6">
            {Object.entries(roleDisplayNames).map(([role, displayName]) => {
              const count = users.filter(u => u.role === role).length
              return (
                <div key={role} className="bg-white rounded-xl border border-gray-200 p-4 text-center">
                  <div className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium mb-2 ${roleBadgeColors[role]}`}>
                    {displayName}
                  </div>
                  <div className="text-2xl font-bold text-gray-900">{count}</div>
                  <div className="text-xs text-gray-500">users</div>
                </div>
              )
            })}
          </div>
        </main>
      </div>

      {/* Delete Confirmation Modal */}
      {deleteConfirmId && (
        <div className="fixed inset-0 bg-gray-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4 animate-in fade-in duration-200">
          <div className="bg-white rounded-xl shadow-2xl w-full max-w-md overflow-hidden animate-in zoom-in-95 duration-200">
            <div className="px-6 py-4 border-b border-gray-100 flex justify-between items-center bg-red-50">
              <h3 className="text-lg font-semibold text-red-800">Delete User Permanently</h3>
              <button onClick={() => setDeleteConfirmId(null)} className="text-red-400 hover:text-red-600 transition-colors">
                <X size={20} />
              </button>
            </div>
            <div className="p-6">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-12 h-12 bg-red-100 rounded-full flex items-center justify-center">
                  <AlertCircle className="text-red-600" size={24} />
                </div>
                <div>
                  <p className="font-medium text-gray-900">Are you sure?</p>
                  <p className="text-sm text-gray-500">This will permanently delete the user:</p>
                </div>
              </div>
              <div className="bg-gray-50 rounded-lg p-3 mb-4">
                <p className="text-sm font-mono text-gray-700 break-all">{deleteConfirmEmail}</p>
              </div>
              <p className="text-sm text-red-600 mb-4">
                ⚠️ This action cannot be undone. The user will be removed from both the authentication system and all profile data.
              </p>
              <div className="flex gap-3 justify-end">
                <button
                  onClick={() => setDeleteConfirmId(null)}
                  className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
                  disabled={deleting}
                >
                  Cancel
                </button>
                <button
                  onClick={() => handleDeleteUser(deleteConfirmId)}
                  className="px-4 py-2 text-sm font-medium text-white bg-red-600 rounded-lg hover:bg-red-700 transition-colors flex items-center gap-2 disabled:opacity-50"
                  disabled={deleting}
                >
                  {deleting ? (
                    <>
                      <Loader2 className="animate-spin" size={16} />
                      Deleting...
                    </>
                  ) : (
                    <>
                      <Trash2 size={16} />
                      Delete Permanently
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
