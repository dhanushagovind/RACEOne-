'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card'
import Button from '@/components/ui/Button'
import Input from '@/components/ui/Input'
import { useToast } from '@/components/ui/Toast'

type UserRole = 'ADMIN' | 'STUDENT'

type UserRow = {
  id: number
  username: string
  role: UserRole
  createdAt: string
}

type Profile = {
  id: number
  username: string
  role: UserRole
  name: string | null
  email: string | null
  phone: string | null
  batch?: { name: string } | null
}

export default function SettingsPage() {
  const router = useRouter()
  const { addToast } = useToast()

  // Profile state
  const [profile, setProfile] = useState<Profile | null>(null)
  const [profileForm, setProfileForm] = useState({ name: '', email: '', phone: '' })
  const [savingProfile, setSavingProfile] = useState(false)
  const [loadingProfile, setLoadingProfile] = useState(true)

  // Password state
  const [passwordForm, setPasswordForm] = useState({ currentPassword: '', newPassword: '' })
  const [changingPassword, setChangingPassword] = useState(false)

  // User management state (admin only)
  const [canManageUsers, setCanManageUsers] = useState<boolean | null>(null)
  const [users, setUsers] = useState<UserRow[]>([])
  const [loadingUsers, setLoadingUsers] = useState(false)
  const [newUser, setNewUser] = useState({ username: '', password: '', role: 'STUDENT' as UserRole })
  const [creatingUser, setCreatingUser] = useState(false)
  const [deletingUserId, setDeletingUserId] = useState<number | null>(null)

  // Load current user profile
  const loadProfile = async () => {
    setLoadingProfile(true)
    try {
      const res = await fetch('/api/v1/me')
      if (res.status === 401) { router.push('/login'); return }
      const data = await res.json()
      if (!res.ok || !data.success) throw new Error(data.error)
      setProfile(data.data)
      setProfileForm({
        name: data.data.name || '',
        email: data.data.email || '',
        phone: data.data.phone || '',
      })
    } catch (e) {
      addToast('error', e instanceof Error ? e.message : 'Failed to load profile')
    } finally {
      setLoadingProfile(false)
    }
  }

  const loadUsers = async () => {
    setLoadingUsers(true)
    try {
      const res = await fetch('/api/v1/admin/users')
      if (res.status === 403) { setCanManageUsers(false); setUsers([]); return }
      if (res.status === 401) { addToast('error', 'Please login again'); router.push('/login'); return }
      const data = await res.json()
      if (!res.ok || !data.success) throw new Error(data.error || 'Failed to load users')
      setCanManageUsers(true)
      setUsers(data.data || [])
    } catch (e) {
      addToast('error', e instanceof Error ? e.message : 'Failed to load users')
    } finally {
      setLoadingUsers(false)
    }
  }

  useEffect(() => {
    loadProfile()
    loadUsers()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const saveProfile = async (e: React.FormEvent) => {
    e.preventDefault()
    setSavingProfile(true)
    try {
      const res = await fetch('/api/v1/me', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(profileForm),
      })
      const data = await res.json()
      if (res.status === 401) { addToast('error', 'Please login again'); router.push('/login'); return }
      if (!res.ok || !data.success) throw new Error(data.error || 'Failed to save profile')
      setProfile((prev) => prev ? { ...prev, ...data.data } : data.data)
      addToast('success', 'Profile updated successfully')
    } catch (e) {
      addToast('error', e instanceof Error ? e.message : 'Failed to save profile')
    } finally {
      setSavingProfile(false)
    }
  }

  const changePassword = async (e: React.FormEvent) => {
    e.preventDefault()
    setChangingPassword(true)
    try {
      const res = await fetch('/api/v1/me/password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(passwordForm),
      })
      const data = await res.json()
      if (res.status === 401) { addToast('error', 'Please login again'); router.push('/login'); return }
      if (!res.ok || !data.success) throw new Error(data.error || 'Failed to change password')
      addToast('success', 'Password updated')
      setPasswordForm({ currentPassword: '', newPassword: '' })
    } catch (e) {
      addToast('error', e instanceof Error ? e.message : 'Failed to change password')
    } finally {
      setChangingPassword(false)
    }
  }

  const createUser = async (e: React.FormEvent) => {
    e.preventDefault()
    setCreatingUser(true)
    try {
      const res = await fetch('/api/v1/admin/users', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newUser),
      })
      const data = await res.json()
      if (!res.ok || !data.success) throw new Error(data.error || 'Failed to create user')
      addToast('success', 'User created')
      setNewUser({ username: '', password: '', role: 'STUDENT' })
      await loadUsers()
    } catch (e) {
      addToast('error', e instanceof Error ? e.message : 'Failed to create user')
    } finally {
      setCreatingUser(false)
    }
  }

  const deleteUser = async (user: UserRow) => {
    const confirmed = window.confirm(`Delete user "${user.username}"? This action cannot be undone.`)
    if (!confirmed) return
    setDeletingUserId(user.id)
    try {
      const res = await fetch(`/api/v1/admin/users/${user.id}`, { method: 'DELETE' })
      const data = await res.json()
      if (res.status === 401) { addToast('error', 'Please login again'); router.push('/login'); return }
      if (!res.ok || !data.success) throw new Error(data.error || 'Failed to delete user')
      addToast('success', 'User deleted')
      await loadUsers()
    } catch (e) {
      addToast('error', e instanceof Error ? e.message : 'Failed to delete user')
    } finally {
      setDeletingUserId(null)
    }
  }

  return (
    <div className="space-y-8 max-w-3xl">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Profile & Settings</h1>
        <p className="text-sm text-gray-500 mt-1">Manage your personal info and account security.</p>
      </div>

      {/* Profile Info */}
      <Card>
        <CardHeader className="border-b-0 bg-white">
          <div className="flex items-center gap-3">
            {loadingProfile ? (
              <div className="h-12 w-12 rounded-full bg-slate-100 animate-pulse" />
            ) : (
              <div className="flex h-12 w-12 items-center justify-center rounded-full border-2 border-orange-200 bg-orange-50 text-lg font-bold text-orange-600">
                {(profile?.name || profile?.username || '?').slice(0, 1).toUpperCase()}
              </div>
            )}
            <div>
              <CardTitle>{loadingProfile ? 'Loading...' : (profile?.name || profile?.username)}</CardTitle>
              <p className="text-xs text-slate-500 mt-0.5">
                {profile?.role} {profile?.batch ? `· ${profile.batch.name}` : ''}
              </p>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <form onSubmit={saveProfile} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Input
                label="Full Name"
                value={profileForm.name}
                onChange={(e) => setProfileForm({ ...profileForm, name: e.target.value })}
                placeholder="Enter your full name"
              />
              <Input
                label="Email Address"
                type="email"
                value={profileForm.email}
                onChange={(e) => setProfileForm({ ...profileForm, email: e.target.value })}
                placeholder="your@email.com"
              />
              <Input
                label="Phone Number"
                value={profileForm.phone}
                onChange={(e) => setProfileForm({ ...profileForm, phone: e.target.value })}
                placeholder="+91 9876543210"
              />
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Username</label>
                <p className="h-10 flex items-center px-3 border border-gray-200 rounded-lg bg-gray-50 text-sm text-gray-500">
                  {profile?.username || '—'}
                </p>
                <p className="text-xs text-gray-400 mt-1">Username cannot be changed.</p>
              </div>
            </div>
            <Button type="submit" isLoading={savingProfile}>
              Save Profile
            </Button>
          </form>
        </CardContent>
      </Card>

      {/* Change Password */}
      <Card>
        <CardHeader className="border-b-0 bg-white">
          <CardTitle>Change Password</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={changePassword} className="space-y-4 max-w-sm">
            <Input
              label="Current password"
              type="password"
              value={passwordForm.currentPassword}
              onChange={(e) => setPasswordForm({ ...passwordForm, currentPassword: e.target.value })}
              required
            />
            <Input
              label="New password"
              type="password"
              value={passwordForm.newPassword}
              onChange={(e) => setPasswordForm({ ...passwordForm, newPassword: e.target.value })}
              required
              helperText="Minimum 8 characters"
            />
            <Button type="submit" isLoading={changingPassword}>
              Update Password
            </Button>
          </form>
        </CardContent>
      </Card>

      {/* User Management (Admin only) */}
      {canManageUsers !== false && (
        <Card>
          <CardHeader className="border-b-0 bg-white">
            <div className="flex items-center justify-between">
              <CardTitle>User Management</CardTitle>
              <Button type="button" variant="secondary" onClick={loadUsers} isLoading={loadingUsers}>
                Refresh
              </Button>
            </div>
          </CardHeader>
          <CardContent className="space-y-6">
            <form onSubmit={createUser} className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <Input
                  label="Username"
                  value={newUser.username}
                  onChange={(e) => setNewUser({ ...newUser, username: e.target.value })}
                  required
                />
                <Input
                  label="Password"
                  type="password"
                  value={newUser.password}
                  onChange={(e) => setNewUser({ ...newUser, password: e.target.value })}
                  required
                />
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Role</label>
                  <select
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-orange-500"
                    value={newUser.role}
                    onChange={(e) => setNewUser({ ...newUser, role: e.target.value as UserRole })}
                  >
                    <option value="STUDENT">STUDENT</option>
                    <option value="ADMIN">ADMIN</option>
                  </select>
                </div>
              </div>
              <Button type="submit" isLoading={creatingUser}>
                Create Account
              </Button>
            </form>

            <div className="overflow-x-auto border border-gray-200 rounded-lg">
              <table className="min-w-full text-sm">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-4 py-3 text-left font-medium text-gray-600">Username</th>
                    <th className="px-4 py-3 text-left font-medium text-gray-600">Role</th>
                    <th className="px-4 py-3 text-left font-medium text-gray-600">Created</th>
                    <th className="px-4 py-3 text-left font-medium text-gray-600">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200">
                  {users.map((u) => (
                    <tr key={u.id} className="bg-white">
                      <td className="px-4 py-3 text-gray-900">{u.username}</td>
                      <td className="px-4 py-3 text-gray-700">{u.role}</td>
                      <td className="px-4 py-3 text-gray-700">
                        {new Date(u.createdAt).toLocaleDateString()}
                      </td>
                      <td className="px-4 py-3">
                        <Button
                          type="button"
                          size="sm"
                          variant="danger"
                          onClick={() => deleteUser(u)}
                          isLoading={deletingUserId === u.id}
                          disabled={u.role === 'ADMIN' || (deletingUserId !== null && deletingUserId !== u.id)}
                          title={u.role === 'ADMIN' ? 'Admin users cannot be deleted' : undefined}
                        >
                          Delete
                        </Button>
                      </td>
                    </tr>
                  ))}
                  {users.length === 0 && (
                    <tr>
                      <td colSpan={4} className="px-4 py-6 text-center text-gray-500">
                        No users
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
