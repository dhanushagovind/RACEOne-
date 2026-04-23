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
  created_at: string
}

export default function SettingsPage() {
  const router = useRouter()
  const { addToast } = useToast()

  const [canManageUsers, setCanManageUsers] = useState<boolean | null>(null)

  const [users, setUsers] = useState<UserRow[]>([])
  const [loadingUsers, setLoadingUsers] = useState(false)

  const [newUser, setNewUser] = useState({
    username: '',
    password: '',
    role: 'STUDENT' as UserRole,
  })
  const [creatingUser, setCreatingUser] = useState(false)
  const [deletingUserId, setDeletingUserId] = useState<number | null>(null)

  const [passwordForm, setPasswordForm] = useState({
    currentPassword: '',
    newPassword: '',
  })
  const [changingPassword, setChangingPassword] = useState(false)

  const loadUsers = async () => {
    setLoadingUsers(true)
    try {
      const res = await fetch('/api/users')
      if (res.status === 403) {
        setCanManageUsers(false)
        setUsers([])
        return
      }

      const data = await res.json()

      if (res.status === 401) {
        addToast('error', 'Please login again')
        router.push('/login')
        return
      }

      if (!res.ok || !data.success) {
        throw new Error(data.error || 'Failed to load users')
      }
      setCanManageUsers(true)
      setUsers(data.data || [])
    } catch (e) {
      addToast('error', e instanceof Error ? e.message : 'Failed to load users')
    } finally {
      setLoadingUsers(false)
    }
  }

  useEffect(() => {
    loadUsers()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const createUser = async (e: React.FormEvent) => {
    e.preventDefault()
    setCreatingUser(true)
    try {
      const res = await fetch('/api/users', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newUser),
      })
      const data = await res.json()
      if (!res.ok || !data.success) {
        throw new Error(data.error || 'Failed to create user')
      }
      addToast('success', 'User created')
      setNewUser({ username: '', password: '', role: 'STUDENT' })
      await loadUsers()
    } catch (e) {
      addToast('error', e instanceof Error ? e.message : 'Failed to create user')
    } finally {
      setCreatingUser(false)
    }
  }

  const changePassword = async (e: React.FormEvent) => {
    e.preventDefault()
    setChangingPassword(true)
    try {
      const res = await fetch('/api/users/me/password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(passwordForm),
      })
      const data = await res.json()
      if (res.status === 401) {
        addToast('error', 'Please login again')
        router.push('/login')
        return
      }
      if (!res.ok || !data.success) {
        throw new Error(data.error || 'Failed to change password')
      }
      addToast('success', 'Password updated')
      setPasswordForm({ currentPassword: '', newPassword: '' })
    } catch (e) {
      addToast('error', e instanceof Error ? e.message : 'Failed to change password')
    } finally {
      setChangingPassword(false)
    }
  }

  const deleteUser = async (user: UserRow) => {
    const confirmed = window.confirm(`Delete user "${user.username}"? This action cannot be undone.`)
    if (!confirmed) return

    setDeletingUserId(user.id)
    try {
      const res = await fetch(`/api/users/${user.id}`, {
        method: 'DELETE',
      })
      const data = await res.json()

      if (res.status === 401) {
        addToast('error', 'Please login again')
        router.push('/login')
        return
      }

      if (!res.ok || !data.success) {
        throw new Error(data.error || 'Failed to delete user')
      }

      addToast('success', 'User deleted')
      await loadUsers()
    } catch (e) {
      addToast('error', e instanceof Error ? e.message : 'Failed to delete user')
    } finally {
      setDeletingUserId(null)
    }
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Settings</h1>
      </div>

      <Card>
        <CardHeader className="border-b-0 bg-white">
          <CardTitle>Change Password</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={changePassword} className="space-y-4">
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

      {canManageUsers !== false && (
        <Card>
          <CardHeader className="border-b-0 bg-white">
            <div className="flex items-center justify-between">
              <CardTitle>Users</CardTitle>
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
                        {new Date(u.created_at).toLocaleDateString()}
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
