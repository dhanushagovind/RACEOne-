'use client'

import { useEffect, useState } from 'react'
import { AdminDashboardPage } from '@/components/dashboard/AdminDashboardPage'
import { StudentDashboardPage } from '@/components/dashboard/DashboardPage'
import type { UserRole } from '@/types'

export default function DashboardRootPage() {
  const [role, setRole] = useState<UserRole | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const load = async () => {
      try {
        const response = await fetch('/api/v1/auth/session')
        const data = await response.json()
        if (response.ok && data?.success && data?.data?.role) {
          setRole(data.data.role)
        }
      } finally {
        setLoading(false)
      }
    }

    load()
  }, [])

  if (loading) {
    return (
      <div className="space-y-4">
        <div className="h-28 animate-pulse rounded-2xl border border-slate-200 bg-slate-100 dark:border-slate-700 dark:bg-slate-800" />
        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          {Array.from({ length: 3 }).map((_, idx) => (
            <div key={idx} className="h-44 animate-pulse rounded-2xl border border-slate-200 bg-slate-100 dark:border-slate-700 dark:bg-slate-800" />
          ))}
        </div>
      </div>
    )
  }

  return role === 'ADMIN' ? <AdminDashboardPage /> : <StudentDashboardPage />
}
