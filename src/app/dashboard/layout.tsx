'use client'

import { ReactNode, useEffect, useMemo, useState } from 'react'
import { usePathname, useRouter } from 'next/navigation'
import {
  BookOpen,
  CircleHelp,
  Compass,
  LayoutDashboard,
  Settings,
  Bot,
  ClipboardCheck,
  Users,
  Trophy,
} from 'lucide-react'
import { AnimatePresence, motion } from 'framer-motion'
import { useToast } from '@/components/ui/Toast'
import { Sidebar, type SidebarItem } from '@/components/dashboard/Sidebar'
import { Topbar, type TopbarNotification } from '@/components/dashboard/Topbar'
import type { UserRole } from '@/types'

type DashboardLayoutProps = {
  children: ReactNode
}

const PAGE_TITLES: Record<string, string> = {
  '/dashboard': 'Dashboard',
  '/dashboard/capstone-1': 'CAPSTONE 1',
  '/dashboard/capstone-2': 'CAPSTONE 2',
  '/dashboard/publication': 'Publication',
  '/dashboard/explore': 'Explore',
  '/dashboard/reviews': 'Review',
  '/dashboard/students': 'Students',
  '/dashboard/batch': 'Batches',
  '/dashboard/ria': 'RIA',
  '/dashboard/faq': 'FAQ & Guidelines',
  '/dashboard/leaderboard': 'Leaderboard',
  '/dashboard/settings': 'Settings',
}

export default function DashboardLayout({ children }: DashboardLayoutProps) {
  const pathname = usePathname() ?? '/dashboard'
  const router = useRouter()
  const { addToast } = useToast()

  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [currentUserRole, setCurrentUserRole] = useState<UserRole | null>(null)
  const [currentUsername, setCurrentUsername] = useState('User')
  const [notifications, setNotifications] = useState<TopbarNotification[]>([])

  useEffect(() => {
    const loadCurrentUser = async () => {
      try {
        const response = await fetch('/api/auth/me')
        const data = await response.json()

        if (response.ok && data.success && data.data) {
          const role = data.data.role as UserRole
          setCurrentUserRole(role)
          setCurrentUsername(data.data.username || 'User')
          await loadNotifications(role)
        }
      } catch {
        // Route middleware guards auth state.
      }
    }

    document.documentElement.classList.remove('dark')

    loadCurrentUser()
  }, [])

  const loadNotifications = async (role: UserRole) => {
    try {
      if (role === 'ADMIN') {
        const response = await fetch('/api/admin/capstone1/submissions')
        const data = await response.json()
        if (response.ok && data?.success && Array.isArray(data.data)) {
          const items = data.data.slice(0, 6).map((row: {
            id: number
            reviewStatus: string
            title: string
            user: { username: string }
            updatedAt: string
          }) => ({
            id: `admin-${row.id}`,
            title: `${row.user.username} • ${row.reviewStatus.replace('_', ' ')}`,
            subtitle: `${row.title} • ${new Date(row.updatedAt).toLocaleDateString()}`,
            href: `/dashboard/reviews/${row.id}`,
            unread: true,
          }))
          setNotifications(items)
        }
        return
      }

      const response = await fetch('/api/capstone1/submission')
      const data = await response.json()
      if (response.ok && data?.success && data?.data) {
        const submission = data.data
        const items: TopbarNotification[] = []
        items.push({
          id: 'student-review-status',
          title: `CAPSTONE 1 status: ${String(submission.reviewStatus || 'PENDING').replace('_', ' ')}`,
          subtitle: 'Check your latest review state',
          href: '/dashboard',
          unread: true,
        })
        if (submission?.mentor?.name) {
          items.push({
            id: 'student-mentor-assigned',
            title: `Mentor assigned: ${submission.mentor.name}`,
            subtitle: 'You can now continue CAPSTONE 2',
            href: '/dashboard',
            unread: true,
          })
        }
        if (submission?.viva?.scheduledAt) {
          items.push({
            id: 'student-viva',
            title: 'Viva schedule updated',
            subtitle: new Date(submission.viva.scheduledAt).toLocaleString(),
            href: '/dashboard',
            unread: true,
          })
        }
        const comment = Array.isArray(submission.reviewComments) ? submission.reviewComments[0] : null
        if (comment) {
          items.push({
            id: `student-comment-${comment.id}`,
            title: 'New admin comment',
            subtitle: comment.comment || 'Admin added a decision comment.',
            href: '/dashboard',
            unread: true,
          })
        }
        setNotifications(items)
      }
    } catch {
      // Keep UI usable even if notification fetch fails.
      setNotifications([])
    }
  }

  const handleNotificationRead = (id: string) => {
    setNotifications((prev) => prev.map((item) => (item.id === id ? { ...item, unread: false } : item)))
  }

  const handleMarkAllNotificationsRead = () => {
    setNotifications((prev) => prev.map((item) => ({ ...item, unread: false })))
  }

  const sidebarItems = useMemo<SidebarItem[]>(() => {
    const baseItems: SidebarItem[] = [
      {
        label: 'Dashboard',
        href: '/dashboard',
        icon: LayoutDashboard,
        children:
          currentUserRole === 'ADMIN'
            ? undefined
            : [
                { label: 'CAPSTONE 1', href: '/dashboard/capstone-1' },
                { label: 'CAPSTONE 2', href: '/dashboard/capstone-2' },
                { label: 'Publication', href: '/dashboard/publication' },
              ],
      },
      { label: 'Explore', href: '/dashboard/explore', icon: Compass },
      { label: 'Leaderboard', href: '/dashboard/leaderboard', icon: Trophy },
      ...(currentUserRole === 'ADMIN'
        ? [
            {
              label: 'Review',
              href: '/dashboard/reviews',
              icon: ClipboardCheck,
            } as SidebarItem,
            {
              label: 'Students',
              href: '/dashboard/students',
              icon: Users,
            } as SidebarItem,
            {
              label: 'Batches',
              href: '/dashboard/batch',
              icon: BookOpen,
            } as SidebarItem,
          ]
        : []),
      { label: 'RIA', href: '/dashboard/ria', icon: Bot },
      { label: 'FAQ', href: '/dashboard/faq', icon: CircleHelp },
      { label: 'Settings', href: '/dashboard/settings', icon: Settings },
    ]

    return baseItems
  }, [currentUserRole])

  const pageTitle = useMemo(() => {
    const direct = PAGE_TITLES[pathname]
    if (direct) return direct
    if (pathname.startsWith('/dashboard/reviews/')) return 'Student Review'
    if (pathname.startsWith('/dashboard/students/')) return 'Student Profile'
    if (pathname.startsWith('/dashboard/batch/')) return 'Batch Details'
    if (pathname.startsWith('/dashboard/leaderboard')) return 'Leaderboard'
    return 'Dashboard'
  }, [pathname])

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
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950">
      <Sidebar
        isOpen={sidebarOpen}
        currentPath={pathname}
        onClose={() => setSidebarOpen(false)}
        items={sidebarItems}
      />

      <div className="min-h-screen lg:ml-[259px]">
        <Topbar
          pageTitle={pageTitle}
          userName={currentUsername}
          onMenuClick={() => setSidebarOpen(true)}
          onLogout={handleLogout}
          notifications={notifications}
          onNotificationRead={handleNotificationRead}
          onMarkAllNotificationsRead={handleMarkAllNotificationsRead}
        />

        <AnimatePresence mode="wait" initial={false}>
          <motion.main
            key={pathname}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.25 }}
            className="mx-auto max-w-[1600px] px-4 py-6 lg:px-8"
          >
            {children}
          </motion.main>
        </AnimatePresence>
      </div>
    </div>
  )
}
