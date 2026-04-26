'use client'

import Link from 'next/link'
import { useEffect, useMemo, useRef, useState } from 'react'
import { useRouter } from 'next/navigation'
import { Bell, ChevronDown, LogOut, Mail, Menu, Search, User } from 'lucide-react'

export type TopbarNotification = {
  id: string
  title: string
  subtitle: string
  href?: string
  unread: boolean
}

type TopbarProps = {
  pageTitle: string
  userName: string
  onMenuClick: () => void
  onLogout: () => void
  notifications: TopbarNotification[]
  onNotificationRead: (id: string) => void
  onMarkAllNotificationsRead: () => void
}

type CommandAction = {
  id: string
  title: string
  subtitle: string
  href: string
  keywords: string[]
}

export function Topbar({
  pageTitle,
  userName,
  onMenuClick,
  onLogout,
  notifications,
  onNotificationRead,
  onMarkAllNotificationsRead,
}: TopbarProps) {
  const router = useRouter()
  const [query, setQuery] = useState('')
  const [commandOpen, setCommandOpen] = useState(false)
  const [notificationOpen, setNotificationOpen] = useState(false)
  const [profileOpen, setProfileOpen] = useState(false)
  const notificationRef = useRef<HTMLDivElement | null>(null)
  const profileRef = useRef<HTMLDivElement | null>(null)
  const quickActions = useMemo<CommandAction[]>(
    () => [
      {
        id: 'go-cap-1',
        title: 'Go to CAPSTONE 1 workspace',
        subtitle: 'Submit proposal, upload doc, track admin decision',
        href: '/dashboard/capstone-1',
        keywords: ['capstone 1', 'proposal', 'submit', 'upload'],
      },
      {
        id: 'go-cap-2',
        title: 'Go to CAPSTONE 2 workspace',
        subtitle: 'Submit report + PPT + links after unlock',
        href: '/dashboard/capstone-2',
        keywords: ['capstone 2', 'report', 'ppt', 'github', 'live'],
      },
      {
        id: 'go-publication',
        title: 'Go to Publication workspace',
        subtitle: 'Track final publication readiness',
        href: '/dashboard/publication',
        keywords: ['publication', 'paper', 'ieee'],
      },
      {
        id: 'go-explore',
        title: 'Open Explore Projects',
        subtitle: 'Browse curated RACE project ideas',
        href: '/dashboard/explore',
        keywords: ['explore', 'projects', 'race'],
      },
      {
        id: 'go-ria',
        title: 'Ask RIA',
        subtitle: 'Open assistant for doubts, abstract help, and planning',
        href: '/dashboard/ria',
        keywords: ['ria', 'faq', 'help', 'doubt', 'assistant'],
      },
      {
        id: 'go-reviews',
        title: 'View latest admin updates',
        subtitle: 'Open review center and recent decisions',
        href: '/dashboard/reviews',
        keywords: ['review', 'admin comment', 'status'],
      },
    ],
    []
  )
  const faqActions = useMemo<CommandAction[]>(
    () => [
      {
        id: 'faq-locked',
        title: 'Why is CAPSTONE 2 locked?',
        subtitle: 'CAPSTONE 2 unlocks only after CAPSTONE 1 approval',
        href: '/dashboard/capstone-1',
        keywords: ['locked', 'capstone 2'],
      },
      {
        id: 'faq-mentor',
        title: 'Mentor not assigned yet',
        subtitle: 'Wait for admin assignment before CAPSTONE 2 upload',
        href: '/dashboard/capstone-2',
        keywords: ['mentor', 'assign', 'not assigned'],
      },
      {
        id: 'faq-upload',
        title: 'File upload rules',
        subtitle: 'Docs/PPT up to 15MB, videos up to 100MB',
        href: '/dashboard/capstone-2',
        keywords: ['upload', 'size', 'file rules'],
      },
    ],
    []
  )
  const suggestions = useMemo(() => {
    const text = query.trim().toLowerCase()
    if (!text) {
      return quickActions.slice(0, 5)
    }
    return quickActions
      .filter((item) => {
        const haystack = `${item.title} ${item.subtitle} ${item.keywords.join(' ')}`.toLowerCase()
        return haystack.includes(text)
      })
      .slice(0, 6)
  }, [query, quickActions])
  const faqSuggestions = useMemo(() => {
    const text = query.trim().toLowerCase()
    if (!text) return faqActions
    return faqActions
      .filter((item) => {
        const haystack = `${item.title} ${item.subtitle} ${item.keywords.join(' ')}`.toLowerCase()
        return haystack.includes(text)
      })
      .slice(0, 3)
  }, [query, faqActions])
  const unreadCount = useMemo(() => notifications.filter((item) => item.unread).length, [notifications])
  const executeAction = (href: string) => {
    router.push(href)
    setCommandOpen(false)
    setQuery('')
  }

  useEffect(() => {
    const onPointerDown = (event: MouseEvent) => {
      const target = event.target as Node
      if (notificationRef.current && !notificationRef.current.contains(target)) {
        setNotificationOpen(false)
      }
      if (profileRef.current && !profileRef.current.contains(target)) {
        setProfileOpen(false)
      }
    }

    const onEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setNotificationOpen(false)
        setProfileOpen(false)
      }
    }

    document.addEventListener('mousedown', onPointerDown)
    document.addEventListener('keydown', onEscape)
    return () => {
      document.removeEventListener('mousedown', onPointerDown)
      document.removeEventListener('keydown', onEscape)
    }
  }, [])

  return (
    <header className="sticky top-0 z-30 bg-white dark:bg-slate-900">
      <div className="mx-auto flex max-w-[1600px] items-center gap-3 px-4 py-3 lg:px-8">
        <button
          type="button"
          onClick={onMenuClick}
          className="rounded-xl border border-slate-200 bg-white p-2 text-slate-600 lg:hidden dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300"
        >
          <Menu className="h-4 w-4" />
        </button>

        <div className="min-w-[140px]">
          <h1 className="text-xl font-semibold text-slate-900 dark:text-slate-100">{pageTitle}</h1>
        </div>

        <div className="relative mx-auto w-full max-w-xl">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-orange-400" />
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            onFocus={() => setCommandOpen(true)}
            onBlur={() => setTimeout(() => setCommandOpen(false), 120)}
            onKeyDown={(event) => {
              if (event.key === 'Enter' && suggestions[0]) {
                event.preventDefault()
                executeAction(suggestions[0].href)
              }
            }}
            placeholder="Quick actions or help..."
            className="h-11 w-full rounded-2xl border border-slate-200 bg-white pl-10 pr-3 text-sm text-slate-700 outline-none transition focus:border-orange-300 focus:ring-2 focus:ring-orange-100 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:focus:ring-orange-500/20"
          />

          {commandOpen && (
            <div className="absolute left-0 right-0 top-12 z-40 rounded-xl border border-slate-200 bg-white p-2 shadow-lg dark:border-slate-700 dark:bg-slate-900">
              <p className="px-2 pb-1 text-[11px] font-semibold uppercase tracking-wide text-slate-400">Quick Actions</p>
              {suggestions.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onMouseDown={(event) => {
                    event.preventDefault()
                    executeAction(item.href)
                  }}
                  className="w-full rounded-lg px-2 py-1.5 text-left text-xs text-slate-600 hover:bg-orange-50 hover:text-orange-700 dark:text-slate-300 dark:hover:bg-slate-800"
                >
                  <p className="font-semibold">{item.title}</p>
                  <p className="mt-0.5 text-[11px] text-slate-500">{item.subtitle}</p>
                </button>
              ))}
              <div className="mt-1 border-t border-slate-100 pt-2">
                <p className="px-2 pb-1 text-[11px] font-semibold uppercase tracking-wide text-slate-400">FAQ Shortcuts</p>
                {faqSuggestions.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onMouseDown={(event) => {
                      event.preventDefault()
                      executeAction(item.href)
                    }}
                    className="w-full rounded-lg px-2 py-1.5 text-left text-xs text-slate-600 hover:bg-orange-50 hover:text-orange-700 dark:text-slate-300 dark:hover:bg-slate-800"
                  >
                    <p className="font-semibold">{item.title}</p>
                    <p className="mt-0.5 text-[11px] text-slate-500">{item.subtitle}</p>
                  </button>
                ))}
                {suggestions.length === 0 && (
                  <button
                    type="button"
                    onMouseDown={(event) => {
                      event.preventDefault()
                      executeAction('/dashboard/ria')
                    }}
                    className="mt-1 w-full rounded-lg border border-orange-200 bg-orange-50 px-2 py-2 text-left text-xs font-semibold text-orange-700"
                  >
                    No quick match found. Ask RIA instead.
                  </button>
                )}
              </div>
            </div>
          )}
        </div>

        <div className="ml-auto flex items-center gap-2">
          <button
            type="button"
            className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-transparent bg-transparent text-slate-600 transition hover:border-orange-200 hover:bg-orange-50 hover:text-orange-600 focus:outline-none focus:ring-2 focus:ring-orange-100 dark:text-slate-300 dark:hover:border-slate-700 dark:hover:bg-slate-800"
          >
            <Mail className="h-4 w-4" />
          </button>
          <div ref={notificationRef} className="relative">
            <button
              type="button"
              onClick={() => {
                setNotificationOpen((prev) => !prev)
                setProfileOpen(false)
              }}
              className="relative inline-flex h-10 w-10 items-center justify-center rounded-xl border border-transparent bg-transparent text-slate-600 transition hover:border-orange-200 hover:bg-orange-50 hover:text-orange-600 focus:outline-none focus:ring-2 focus:ring-orange-100 dark:text-slate-300 dark:hover:border-slate-700 dark:hover:bg-slate-800"
            >
              <Bell className="h-4 w-4" />
              {unreadCount > 0 && <span className="absolute right-2.5 top-2.5 h-1.5 w-1.5 rounded-full bg-orange-500" />}
            </button>
            {notificationOpen && (
              <div className="absolute right-0 top-12 z-50 w-72 rounded-lg border border-slate-200 bg-white p-2 shadow-xl dark:border-slate-700 dark:bg-slate-900">
              <div className="mb-2 flex items-center justify-between">
                <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                  Notifications
                  {unreadCount > 0 ? ` (${unreadCount})` : ''}
                </p>
                {notifications.length > 0 && (
                  <button
                    type="button"
                    onClick={onMarkAllNotificationsRead}
                    className="text-xs font-semibold text-orange-700 hover:text-orange-800"
                  >
                    Mark all read
                  </button>
                )}
              </div>
              {notifications.length === 0 ? (
                <p className="rounded-md bg-slate-50 px-2 py-2 text-xs text-slate-500 dark:bg-slate-800 dark:text-slate-400">
                  No notifications right now.
                </p>
              ) : (
                <div className="max-h-64 divide-y divide-slate-100 overflow-y-auto rounded-md border border-slate-200 dark:divide-slate-700 dark:border-slate-700">
                  {notifications.map((item) => {
                    const body = (
                      <div className="flex items-center justify-between gap-2 px-2 py-2 text-left transition hover:bg-orange-50/60 dark:hover:bg-slate-800">
                        <p className="truncate text-xs font-medium text-slate-800 dark:text-slate-100">{item.title}</p>
                        {item.unread ? (
                          <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-orange-500" />
                        ) : (
                          <span className="text-[10px] font-semibold text-slate-400">Read</span>
                        )}
                      </div>
                    )

                    if (item.href) {
                      return (
                        <Link
                          key={item.id}
                          href={item.href}
                          onClick={() => {
                            onNotificationRead(item.id)
                            setNotificationOpen(false)
                          }}
                          className="block"
                        >
                          {body}
                        </Link>
                      )
                    }

                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => onNotificationRead(item.id)}
                        className="block w-full"
                      >
                        {body}
                      </button>
                    )
                  })}
                </div>
              )}
              </div>
            )}
          </div>

          <div ref={profileRef} className="relative">
            <button
              type="button"
              onClick={() => {
                setProfileOpen((prev) => !prev)
                setNotificationOpen(false)
              }}
              className="inline-flex items-center gap-2 rounded-xl border border-transparent bg-transparent px-2 py-1.5 text-slate-700 transition hover:border-orange-200 hover:bg-orange-50 focus:outline-none focus:ring-2 focus:ring-orange-100 dark:text-slate-200 dark:hover:border-slate-700 dark:hover:bg-slate-800"
            >
              <span className="inline-flex h-7 w-7 items-center justify-center rounded-full border border-orange-300 bg-white text-xs font-semibold text-slate-900 dark:bg-slate-800 dark:text-slate-100">
                {userName.slice(0, 1).toUpperCase()}
              </span>
              <span className="hidden text-sm font-medium md:block">{userName}</span>
              <ChevronDown className="h-4 w-4 text-slate-500" />
            </button>
            {profileOpen && (
              <div className="absolute right-0 top-11 z-50 w-36 rounded-lg border border-slate-200 bg-white p-1 shadow-md dark:border-slate-700 dark:bg-slate-900">
                <button
                  type="button"
                  onClick={() => {
                    setProfileOpen(false)
                    router.push('/dashboard/profile')
                  }}
                  className="flex w-full items-center gap-1.5 rounded-md px-2 py-1.5 text-xs font-semibold text-slate-700 transition hover:bg-orange-50 hover:text-orange-700 dark:text-slate-200 dark:hover:bg-slate-800"
                >
                  <User className="h-3.5 w-3.5" />
                  Profile
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setProfileOpen(false)
                    onLogout()
                  }}
                  className="flex w-full items-center gap-1.5 rounded-md px-2 py-1.5 text-xs font-semibold text-slate-700 transition hover:bg-orange-50 hover:text-orange-700 dark:text-slate-200 dark:hover:bg-slate-800"
                >
                  <LogOut className="h-3.5 w-3.5" />
                  Logout
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  )
}
