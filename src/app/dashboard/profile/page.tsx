'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { User, Mail, Phone, Lock, Shield, BookOpen } from 'lucide-react'
import { Card, CardContent } from '@/components/ui/Card'
import Button from '@/components/ui/Button'
import Input from '@/components/ui/Input'
import { useToast } from '@/components/ui/Toast'

type Profile = {
  id: number
  username: string
  role: string
  name: string | null
  email: string | null
  phone: string | null
  batch?: { name: string } | null
}

export default function ProfilePage() {
  const router = useRouter()
  const { addToast } = useToast()

  const [profile, setProfile] = useState<Profile | null>(null)
  const [loading, setLoading] = useState(true)
  const [mounted, setMounted] = useState(false)

  const [profileForm, setProfileForm] = useState({ name: '', email: '', phone: '' })
  const [savingProfile, setSavingProfile] = useState(false)

  const [passwordForm, setPasswordForm] = useState({ currentPassword: '', newPassword: '', confirmPassword: '' })
  const [changingPassword, setChangingPassword] = useState(false)

  useEffect(() => { setMounted(true) }, [])

  useEffect(() => {
    const load = async () => {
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
        setLoading(false)
      }
    }
    load()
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
      if (res.status === 401) { router.push('/login'); return }
      if (!res.ok || !data.success) throw new Error(data.error || 'Failed to save')
      setProfile((prev) => prev ? { ...prev, ...data.data } : data.data)
      addToast('success', 'Profile updated!')
    } catch (e) {
      addToast('error', e instanceof Error ? e.message : 'Failed to save profile')
    } finally {
      setSavingProfile(false)
    }
  }

  const changePassword = async (e: React.FormEvent) => {
    e.preventDefault()
    if (passwordForm.newPassword !== passwordForm.confirmPassword) {
      addToast('error', 'New passwords do not match')
      return
    }
    setChangingPassword(true)
    try {
      const res = await fetch('/api/v1/me/password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          currentPassword: passwordForm.currentPassword,
          newPassword: passwordForm.newPassword,
        }),
      })
      const data = await res.json()
      if (res.status === 401) { router.push('/login'); return }
      if (!res.ok || !data.success) throw new Error(data.error || 'Failed to change password')
      addToast('success', 'Password updated!')
      setPasswordForm({ currentPassword: '', newPassword: '', confirmPassword: '' })
    } catch (e) {
      addToast('error', e instanceof Error ? e.message : 'Failed to change password')
    } finally {
      setChangingPassword(false)
    }
  }

  const initials = (profile?.name || profile?.username || '?').slice(0, 1).toUpperCase()

  if (!mounted) return null

  return (
    <div className="space-y-6 max-w-2xl">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">My Profile</h1>
        <p className="text-sm text-slate-500 mt-1">Manage your personal details and account security.</p>
      </div>

      {/* Avatar + summary */}
      <div className="flex items-center gap-5 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        {loading ? (
          <div className="h-16 w-16 rounded-full bg-slate-100 animate-pulse" />
        ) : (
          <div className="flex h-16 w-16 items-center justify-center rounded-full border-2 border-orange-200 bg-gradient-to-br from-orange-50 to-orange-100 text-2xl font-bold text-orange-600 select-none">
            {initials}
          </div>
        )}
        <div className="space-y-1">
          {loading ? (
            <>
              <div className="h-5 w-40 rounded bg-slate-100 animate-pulse" />
              <div className="h-4 w-24 rounded bg-slate-100 animate-pulse mt-1" />
            </>
          ) : (
            <>
              <p className="text-lg font-bold text-slate-900">{profile?.name || profile?.username}</p>
              <div className="flex items-center gap-3 text-xs text-slate-500">
                <span className="inline-flex items-center gap-1">
                  <Shield className="h-3 w-3 text-orange-500" />
                  {profile?.role}
                </span>
                {profile?.batch && (
                  <span className="inline-flex items-center gap-1">
                    <BookOpen className="h-3 w-3 text-orange-500" />
                    {profile.batch.name}
                  </span>
                )}
              </div>
            </>
          )}
        </div>
      </div>

      {/* Personal Info */}
      <Card>
        <CardContent className="pt-6">
          <h2 className="text-base font-semibold text-slate-900 mb-4 flex items-center gap-2">
            <User className="h-4 w-4 text-orange-500" />
            Personal Information
          </h2>
          <form onSubmit={saveProfile} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Username</label>
                <div className="flex h-10 items-center rounded-lg border border-gray-200 bg-gray-50 px-3 text-sm text-gray-500 select-none">
                  {profile?.username || '—'}
                </div>
                <p className="text-xs text-gray-400 mt-1">Cannot be changed.</p>
              </div>
              <Input
                label="Full Name"
                value={profileForm.name}
                onChange={(e) => setProfileForm({ ...profileForm, name: e.target.value })}
                placeholder="Your full name"
              />
              <Input
                label="Email"
                type="email"
                value={profileForm.email}
                onChange={(e) => setProfileForm({ ...profileForm, email: e.target.value })}
                placeholder="your@email.com"
              />
              <Input
                label="Phone"
                value={profileForm.phone}
                onChange={(e) => setProfileForm({ ...profileForm, phone: e.target.value })}
                placeholder="+91 9876543210"
              />
            </div>
            <Button type="submit" isLoading={savingProfile}>
              Save Changes
            </Button>
          </form>
        </CardContent>
      </Card>

      {/* Change Password */}
      <Card>
        <CardContent className="pt-6">
          <h2 className="text-base font-semibold text-slate-900 mb-4 flex items-center gap-2">
            <Lock className="h-4 w-4 text-orange-500" />
            Change Password
          </h2>
          <form onSubmit={changePassword} className="space-y-4 max-w-sm">
            <Input
              label="Current Password"
              type="password"
              value={passwordForm.currentPassword}
              onChange={(e) => setPasswordForm({ ...passwordForm, currentPassword: e.target.value })}
              required
            />
            <Input
              label="New Password"
              type="password"
              value={passwordForm.newPassword}
              onChange={(e) => setPasswordForm({ ...passwordForm, newPassword: e.target.value })}
              required
              helperText="Minimum 8 characters"
            />
            <Input
              label="Confirm New Password"
              type="password"
              value={passwordForm.confirmPassword}
              onChange={(e) => setPasswordForm({ ...passwordForm, confirmPassword: e.target.value })}
              required
            />
            <Button type="submit" isLoading={changingPassword}>
              Update Password
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  )
}
