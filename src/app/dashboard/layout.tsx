'use client'

import { ReactNode, useEffect, useState } from 'react'
import Link from 'next/link'
import Image from 'next/image'
import { usePathname, useRouter } from 'next/navigation'
import { cn } from '@/lib/utils'
import {
  LayoutDashboard,
  Users,
  GraduationCap,
  LogOut,
  Settings,
  Menu,
  ChevronDown,
} from 'lucide-react'
import { useToast } from '@/components/ui/Toast'
import type { UserRole } from '@/types'

interface DashboardLayoutProps {
  children: ReactNode
}

const baseNavigation = [
  { name: 'Dashboard', href: '/dashboard', icon: LayoutDashboard },
]

export default function DashboardLayout({ children }: DashboardLayoutProps) {
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [profileMenuOpen, setProfileMenuOpen] = useState(false)
  const [currentUserRole, setCurrentUserRole] = useState<UserRole | null>(null)
  const [currentUsername, setCurrentUsername] = useState('User')
  const pathname = usePathname() ?? ''
  const router = useRouter()
  const { addToast } = useToast()
  const navigation = [
    ...baseNavigation,
    ...(currentUserRole === 'ADMIN'
      ? [
          { name: 'Batches', href: '/dashboard/batches', icon: Users },
          { name: 'Students', href: '/dashboard/students', icon: GraduationCap },
        ]
      : []),
  ]

  useEffect(() => {
    const loadCurrentUser = async () => {
      try {
        const response = await fetch('/api/auth/me')
        const data = await response.json()

        if (response.ok && data.success && data.data) {
          setCurrentUserRole(data.data.role)
          setCurrentUsername(data.data.username || 'User')
        }
      } catch {
        // Middleware protects authenticated routes already
      }
    }

    loadCurrentUser()
  }, [])

  const handleLogout = async () => {
    try {
      const response = await fetch('/api/auth/logout', { method: 'POST' })
      if (response.ok) {
        addToast('success', 'Logged out successfully')
        setProfileMenuOpen(false)
        setSidebarOpen(false)
        router.push('/login')
        router.refresh()
      }
    } catch {
      addToast('error', 'Logout failed')
    }
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <button
        onClick={() => setSidebarOpen(true)}
        className="lg:hidden fixed top-4 left-4 z-40 p-2 bg-white border border-gray-200 rounded-lg text-gray-700 hover:bg-gray-50"
        aria-label="Open menu"
      >
        <Menu className="w-6 h-6" />
      </button>

      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-40 lg:hidden"
          onClick={() => {
            setSidebarOpen(false)
            setProfileMenuOpen(false)
          }}
        />
      )}

      <aside
        className={cn(
          'fixed top-0 left-0 z-50 h-full w-64 bg-white border-r border-gray-200 transition-transform duration-300 lg:translate-x-0',
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        )}
      >
        <div className="flex items-center gap-3 px-6 py-4">
          <Image
            src="/logo-icon.png"
            alt="RACE CAPS"
            width={40}
            height={40}
            className="w-10 h-10"
            priority
          />
          <div>
            <h1 className="font-bold text-gray-900">RACE CAPS</h1>
            <p className="text-xs text-gray-500">Capstone Tracker</p>
          </div>
        </div>

        <nav className="p-4 space-y-1">
          {navigation.map((item) => {
            const isActive = pathname === item.href || pathname.startsWith(`${item.href}/`)
            const Icon = item.icon

            return (
              <Link
                key={item.name}
                href={item.href}
                onClick={() => {
                  setSidebarOpen(false)
                  setProfileMenuOpen(false)
                }}
                className={cn(
                  'flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-colors',
                  isActive
                    ? 'bg-orange-50 text-orange-600'
                    : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
                )}
              >
                <Icon className="w-5 h-5" />
                {item.name}
              </Link>
            )
          })}
        </nav>

        <div className="absolute bottom-0 left-0 right-0 p-4">
          <div className="relative">
            <button
              type="button"
              onClick={() => setProfileMenuOpen((v) => !v)}
              className="flex items-center justify-between gap-3 px-3 py-2 w-full rounded-lg text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors"
            >
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 bg-orange-100 rounded-full flex items-center justify-center">
                  <span className="font-medium text-orange-600">
                    {currentUsername.charAt(0).toUpperCase() || 'U'}
                  </span>
                </div>
                <span>{currentUsername}</span>
              </div>
              <ChevronDown
                className={cn(
                  'w-4 h-4 text-gray-500 transition-transform',
                  profileMenuOpen && 'rotate-180'
                )}
              />
            </button>

            {profileMenuOpen && (
              <div className="absolute bottom-12 left-0 right-0 bg-white border border-gray-200 rounded-lg shadow-lg overflow-hidden">
                {currentUserRole === 'ADMIN' && (
                  <Link
                    href="/dashboard/settings"
                    onClick={() => {
                      setProfileMenuOpen(false)
                      setSidebarOpen(false)
                    }}
                    className="flex items-center gap-3 px-4 py-3 w-full text-left text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors"
                  >
                    <Settings className="w-5 h-5" />
                    Settings
                  </Link>
                )}
                <button
                  onClick={handleLogout}
                  className="flex items-center gap-3 px-4 py-3 w-full text-left text-sm font-medium text-gray-700 hover:bg-gray-50 hover:text-red-600 transition-colors"
                >
                  <LogOut className="w-5 h-5" />
                  Logout
                </button>
              </div>
            )}
          </div>
        </div>
      </aside>

      <div className="lg:ml-64">
        <main className="p-4 lg:px-8 lg:py-4">{children}</main>
      </div>
    </div>
  )
}
