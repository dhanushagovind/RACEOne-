'use client'

import { Suspense, useState } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import Image from 'next/image'
import { Eye, EyeOff } from 'lucide-react'
import Button from '@/components/ui/Button'
import { useToast } from '@/components/ui/Toast'

function LoginPageContent() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const redirect = searchParams?.get('redirect') || '/dashboard'
  const { addToast } = useToast()

  const [formData, setFormData] = useState({
    username: '',
    password: '',
  })
  const [showPassword, setShowPassword] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const [isLoggingOutCurrent, setIsLoggingOutCurrent] = useState(false)
  const [mustLogoutFirst, setMustLogoutFirst] = useState(false)
  const [errors, setErrors] = useState<Record<string, string>>({})

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setErrors({})
    setMustLogoutFirst(false)
    setIsLoading(true)

    try {
      const response = await fetch('/api/v1/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      })

      const data = await response.json()

      if (data.success) {
        addToast('success', 'Login successful!')
        router.push(redirect)
        router.refresh()
      } else {
        if (data?.code === 'ALREADY_AUTHENTICATED') {
          setMustLogoutFirst(true)
        }
        setErrors({ general: data.error || 'Login failed' })
        addToast('error', data.error || 'Login failed')
      }
    } catch {
      setErrors({ general: 'An error occurred. Please try again.' })
      addToast('error', 'An error occurred. Please try again.')
    } finally {
      setIsLoading(false)
    }
  }

  const handleLogoutCurrentSession = async () => {
    setIsLoggingOutCurrent(true)
    try {
      const response = await fetch('/api/v1/auth/logout', { method: 'POST' })
      const data = await response.json()
      if (!response.ok || !data.success) {
        throw new Error(data.error || 'Failed to logout current session')
      }
      setErrors({})
      setMustLogoutFirst(false)
      addToast('success', 'Logged out current session. You can sign in now.')
      router.refresh()
    } catch (error) {
      addToast('error', error instanceof Error ? error.message : 'Failed to logout current session')
    } finally {
      setIsLoggingOutCurrent(false)
    }
  }

  return (
    <div className="min-h-screen relative flex items-center justify-center p-4 overflow-hidden">
      <Image
        src="https://files.reva.ac.in/uploads/album/1637408948_e322979f8a7ecde06b8d.jpg"
        alt="RACEOne"
        fill
        priority
        className="object-cover"
      />
      <div className="absolute inset-0 bg-slate-900/42 backdrop-blur-[0.5px]" />

      <div className="relative z-10 w-full max-w-[440px]">
        {/* Login Form */}
        <div className="bg-white/20 backdrop-blur-md rounded-2xl shadow-[0_20px_60px_rgba(15,23,42,0.35)] border border-white/25 p-6 sm:p-7">
          {/* Logo */}
          <div className="text-center mb-6">
            <div className="inline-flex items-center justify-center w-14 h-14 bg-white/95 border border-white rounded-2xl mb-3 shadow-sm">
              <Image src="/logo-icon.png" alt="RACEOne" width={34} height={34} priority />
            </div>
            <h1 className="text-[32px] leading-none font-bold text-slate-900">RACEOne</h1>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="block text-sm font-semibold text-slate-900 mb-1.5">
                Username <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                value={formData.username}
                onChange={(e) => setFormData({ ...formData, username: e.target.value })}
                placeholder="Enter your username"
                required
                className="w-full h-12 rounded-2xl border border-white/70 bg-white/85 px-4 text-base text-slate-900 placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-orange-500"
              />
              {errors.username && <p className="mt-1 text-sm text-red-600">{errors.username}</p>}
            </div>

            <div>
              <label className="block text-sm font-semibold text-slate-900 mb-1.5">
                Password <span className="text-red-500">*</span>
              </label>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={formData.password}
                  onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                  placeholder="Enter your password"
                  required
                  className="w-full h-12 rounded-2xl border border-white/70 bg-white/85 px-4 pr-11 text-base text-slate-900 placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-orange-500"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-700"
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                </button>
              </div>
              {errors.password && <p className="mt-1 text-sm text-red-600">{errors.password}</p>}
            </div>

            {errors.general && (
              <div className="p-3 bg-red-50/95 border border-red-200 rounded-xl">
                <p className="text-sm text-red-600">{errors.general}</p>
                {mustLogoutFirst && (
                  <div className="mt-2">
                    <Button
                      type="button"
                      variant="secondary"
                      size="sm"
                      isLoading={isLoggingOutCurrent}
                      onClick={handleLogoutCurrentSession}
                    >
                      Logout Current Session
                    </Button>
                  </div>
                )}
              </div>
            )}

            <Button
              type="submit"
              className="w-full"
              isLoading={isLoading}
            >
              Sign In
            </Button>
          </form>
        </div>

        {/* Footer */}
        <p className="text-center text-sm text-white/70 mt-6">
          © {new Date().getFullYear()} RACEOne. All rights reserved.
        </p>
      </div>
    </div>
  )
}

export default function LoginPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-gradient-to-br from-orange-50 to-white" />}>
      <LoginPageContent />
    </Suspense>
  )
}
