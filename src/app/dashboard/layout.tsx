'use client'

import { ReactNode, useEffect, useMemo, useState } from 'react'
import Link from 'next/link'
import Image from 'next/image'
import { usePathname, useRouter } from 'next/navigation'
import { cn } from '@/lib/utils'
import {
  Bot,
  ClipboardCheck,
  Compass,
  GraduationCap,
  LayoutDashboard,
  LogOut,
  Menu,
  Settings,
  Users,
} from 'lucide-react'
import { useToast } from '@/components/ui/Toast'
import type { UserRole } from '@/types'

interface DashboardLayoutProps {
  children: ReactNode
}

const baseNavigation = [
  { name: 'Dashboard', href: '/dashboard', icon: LayoutDashboard },
  { name: 'Explore', href: '/dashboard/explore', icon: Compass },
  { name: 'RIA', href: '/dashboard/ria', icon: Bot },
]

export default function DashboardLayout({ children }: DashboardLayoutProps) {
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [currentUserRole, setCurrentUserRole] = useState<UserRole | null>(null)
  const [currentUsername, setCurrentUsername] = useState('User')
  const pathname = usePathname() ?? ''
  const router = useRouter()
  const { addToast } = useToast()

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
        // middleware protects routes already
      }
    }

    loadCurrentUser()
  }, [])

  const navigation = useMemo(
    () => [
      ...baseNavigation,
      ...(currentUserRole === 'ADMIN'
        ? [
            { name: 'Reviews', href: '/dashboard/reviews', icon: ClipboardCheck },
            { name: 'Students', href: '/dashboard/students', icon: GraduationCap },
            { name: 'Batches', href: '/dashboard/batches', icon: Users },
            { name: 'Settings', href: '/dashboard/settings', icon: Settings },
          ]
        : []),
    ],
    [currentUserRole]
  )

  const handleLogout = async () => {
    try {
      const response = await fetch('/api/auth/logout', { method: 'POST' })
      if (response.ok) {
        addToast('success', 'Logged out successfully')
        router.push('/login')
        router.refresh()
      }
    } catch {
      addToast('error', 'Logout failed')
    }
  }

  return (
    <div className="min-h-screen bg-[#f6f8fc]">
      <button
        onClick={() => setSidebarOpen(true)}
        className="lg:hidden fixed top-4 left-4 z-50 p-2.5 bg-white border border-slate-200 rounded-xl text-slate-700"
        aria-label="Open menu"
      >
        <Menu className="w-5 h-5" />
      </button>

      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-slate-900/30 z-40 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      <aside
        className={cn(
          'fixed left-0 top-0 z-50 h-full w-[290px] border-r border-slate-100 bg-white/95 backdrop-blur transition-transform duration-300',
          sidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        )}
      >
        <div className="h-full flex flex-col">
          <div className="px-7 pt-8 pb-5">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-2xl bg-transparent flex items-center justify-center">
                <Image src="/logo-icon.png" alt="RACE CAPS" width={42} height={42} className="w-[42px] h-[42px]" />
              </div>
              <div>
                <p className="text-[22px] font-bold text-slate-900 tracking-tight">RACE CAPS</p>
              </div>
            </div>
          </div>


          <div className="px-5">
            <p className="px-3 text-[11px] font-semibold uppercase tracking-[0.14em] text-slate-400">Workspace</p>
            <nav className="mt-3 space-y-1.5">
              {navigation.map((item, index) => {
                const isDashboardRoot = item.href === '/dashboard'
                const isActive = isDashboardRoot
                  ? pathname === '/dashboard'
                  : pathname === item.href || pathname.startsWith(`${item.href}/`)
                const Icon = item.icon
                return (
                  <Link
                    key={item.name}
                    href={item.href}
                    onClick={() => setSidebarOpen(false)}
                    style={{ animationDelay: `${index * 45}ms` }}
                    className={cn(
                      'animate-enter flex items-center gap-3 px-4 py-3 rounded-2xl text-sm font-semibold transition-all duration-200',
                      isActive
                        ? 'bg-gradient-to-r from-orange-500 to-amber-500 text-white shadow-md shadow-amber-200'
                        : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                    )}
                  >
                    <Icon className="w-4 h-4" />
                    {item.name}
                  </Link>
                )
              })}
            </nav>
          </div>

          <div className="mt-auto px-6 pb-6 pt-4">
            <div className="border-t border-slate-100 mx-2 mb-4" />
            <div className="flex items-center justify-between gap-3 p-3 rounded-2xl bg-slate-50 border border-slate-100">
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-9 h-9 rounded-full bg-white border border-orange-300 flex items-center justify-center text-sm font-semibold text-slate-900">
                  {currentUsername.charAt(0).toUpperCase() || 'U'}
                </div>
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-slate-800 truncate">{currentUsername}</p>
                  <p className="text-xs text-slate-500">
                    {currentUserRole === 'ADMIN' ? 'Administrator' : 'Student'}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={handleLogout}
                className="p-2 rounded-lg text-slate-500 hover:text-red-600 hover:bg-white"
                title="Logout"
                aria-label="Logout"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      </aside>

      <div className="lg:ml-[290px] min-h-screen">
        <main className="px-4 pt-16 pb-6 lg:px-10 lg:pt-8 lg:pb-8">{children}</main>
      </div>
    </div>
  )
}
