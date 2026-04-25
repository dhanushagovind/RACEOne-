'use client'

import Link from 'next/link'
import { AnimatePresence, motion } from 'framer-motion'
import { ComponentType, useEffect, useState } from 'react'
import {
  BookOpen,
  ChevronDown,
  CircleHelp,
  Compass,
  LayoutDashboard,
  Settings,
  X,
} from 'lucide-react'
import { cn } from '@/lib/utils'

export type SidebarItem = {
  label: string
  href: string
  icon: ComponentType<{ className?: string }>
  children?: Array<{ label: string; href: string }>
}

type SidebarProps = {
  isOpen: boolean
  currentPath: string
  onClose: () => void
  items?: SidebarItem[]
}

const defaultItems: SidebarItem[] = [
  { label: 'Dashboard', href: '/dashboard', icon: LayoutDashboard },
  { label: 'Projects', href: '/dashboard/explore', icon: Compass },
  { label: 'Analytics', href: '/dashboard/reviews', icon: BookOpen },
  { label: 'RIA', href: '/dashboard/ria', icon: CircleHelp },
  { label: 'Settings', href: '/dashboard/settings', icon: Settings },
]

export function Sidebar({ isOpen, currentPath, onClose, items = defaultItems }: SidebarProps) {
  const [isDesktop, setIsDesktop] = useState(false)
  const [expanded, setExpanded] = useState<Record<string, boolean>>({})

  useEffect(() => {
    const onResize = () => setIsDesktop(window.innerWidth >= 1024)
    onResize()
    window.addEventListener('resize', onResize)
    return () => window.removeEventListener('resize', onResize)
  }, [])

  const normalizePath = (value: string) => value.replace(/\/+$/, '')

  const isActive = (href: string) => {
    const normalizedCurrent = normalizePath(currentPath || '/dashboard')
    const normalizedHref = normalizePath(href)

    if (normalizedHref.includes('?')) {
      if (typeof window !== 'undefined') {
        return `${window.location.pathname}${window.location.search}` === normalizedHref
      }
      return false
    }

    const currentPathname = normalizedCurrent.split('?')[0]
    return normalizedHref === '/dashboard' ? currentPathname === normalizedHref : currentPathname.startsWith(normalizedHref)
  }

  const hasActiveChild = (item: SidebarItem) => item.children?.some((child) => isActive(child.href)) ?? false

  useEffect(() => {
    const next: Record<string, boolean> = {}
    for (const item of items) {
      if (item.children?.length) {
        next[item.label] = hasActiveChild(item)
      }
    }
    setExpanded((prev) => ({ ...next, ...prev }))
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentPath, items])

  return (
    <>
      <AnimatePresence>
        {isOpen && (
          <motion.button
            type="button"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-40 bg-slate-900/40 lg:hidden"
            onClick={onClose}
            aria-label="Close sidebar overlay"
          />
        )}
      </AnimatePresence>

      <aside
        className={cn(
          'fixed left-0 top-0 z-50 flex h-screen w-[260px] flex-col bg-white px-4 py-5 transition-transform duration-300 dark:bg-slate-900 lg:translate-x-0',
          isDesktop || isOpen ? 'translate-x-0' : '-translate-x-full'
        )}
      >
        <div className="mb-8 flex items-center justify-between px-2">
          <div>
            <p className="text-2xl font-bold text-slate-900 dark:text-slate-100">RACEOne</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1 text-slate-500 hover:bg-slate-100 lg:hidden dark:hover:bg-slate-800"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <nav className="space-y-2">
          {items.map((item) => {
            const Icon = item.icon
            const active = isActive(item.href) || hasActiveChild(item)
            const isExpanded = expanded[item.label] ?? hasActiveChild(item)
            return (
              <div key={item.label} className="space-y-1">
                <div
                  className={cn(
                    'flex items-center gap-2 rounded-xl px-3 py-2.5 text-sm font-medium transition-all',
                    active
                      ? 'bg-orange-500 text-white shadow-sm'
                      : 'text-slate-600 hover:bg-orange-50 hover:text-orange-700 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-orange-400'
                  )}
                >
                  <Link href={item.href} onClick={onClose} className="flex min-w-0 flex-1 items-center gap-3">
                    <Icon className="h-4 w-4" />
                    <span className="truncate">{item.label}</span>
                  </Link>
                  {item.children?.length ? (
                    <button
                      type="button"
                      onClick={() => setExpanded((prev) => ({ ...prev, [item.label]: !isExpanded }))}
                      className={cn(
                        'rounded-md p-1 transition',
                        active ? 'hover:bg-white/20' : 'hover:bg-orange-100 dark:hover:bg-slate-700'
                      )}
                      aria-label={`Toggle ${item.label} submenu`}
                    >
                      <ChevronDown className={cn('h-4 w-4 transition-transform', isExpanded ? 'rotate-180' : 'rotate-0')} />
                    </button>
                  ) : null}
                </div>

                {item.children?.length && isExpanded ? (
                  <div className="ml-8 space-y-1">
                    {item.children.map((child) => {
                      const childActive = isActive(child.href)
                      return (
                        <Link
                          key={child.href}
                          href={child.href}
                          onClick={onClose}
                          className={cn(
                            'block rounded-lg px-3 py-2 text-xs font-semibold transition',
                            childActive
                              ? 'bg-orange-50 text-orange-700'
                              : 'text-slate-500 hover:bg-orange-50 hover:text-orange-700'
                          )}
                        >
                          {child.label}
                        </Link>
                      )
                    })}
                  </div>
                ) : null}
              </div>
            )
          })}
        </nav>

        <div className="mt-auto space-y-2 border-t border-slate-200 pt-4 dark:border-slate-700">
          <Link
            href="/dashboard/ria"
            onClick={onClose}
            className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-slate-600 transition hover:bg-orange-50 hover:text-orange-700 dark:text-slate-300 dark:hover:bg-slate-800"
          >
            <CircleHelp className="h-4 w-4" /> FAQ
          </Link>
        </div>
      </aside>
    </>
  )
}
