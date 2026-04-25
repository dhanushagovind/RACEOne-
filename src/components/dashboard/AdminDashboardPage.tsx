'use client'

import { useEffect, useMemo, useState } from 'react'
import { format } from 'date-fns'
import { motion } from 'framer-motion'
import Link from 'next/link'
import { CalendarClock, CircleAlert } from 'lucide-react'
import { StatsCard } from '@/components/dashboard/StatsCard'
import { CalendarWidget, type CalendarEvent } from '@/components/dashboard/CalendarWidget'
import { TaskList } from '@/components/dashboard/TaskList'

type ReviewStatus = 'PENDING' | 'APPROVED' | 'REJECTED' | 'CHANGES_REQUESTED'

type AdminRow = {
  id: number
  title: string
  reviewStatus: ReviewStatus
  capstone2Status: 'NOT_STARTED' | 'SUBMITTED' | 'CHANGES_REQUESTED' | 'APPROVED'
  updatedAt: string
  user: {
    username: string
    batchName: string | null
  }
  pipeline?: {
    currentStage: string
  }
}

export function AdminDashboardPage() {
  const [loading, setLoading] = useState(true)
  const [rows, setRows] = useState<AdminRow[]>([])

  useEffect(() => {
    const load = async () => {
      try {
        const response = await fetch('/api/admin/capstone1/submissions')
        const data = await response.json()
        if (response.ok && data?.success && Array.isArray(data.data)) {
          setRows(data.data)
        }
      } finally {
        setTimeout(() => setLoading(false), 450)
      }
    }

    load()
  }, [])

  const pending = useMemo(() => rows.filter((row) => row.reviewStatus === 'PENDING').length, [rows])
  const cap2Review = useMemo(() => rows.filter((row) => row.capstone2Status === 'SUBMITTED').length, [rows])
  const changesRequested = useMemo(
    () => rows.filter((row) => row.reviewStatus === 'CHANGES_REQUESTED' || row.capstone2Status === 'CHANGES_REQUESTED').length,
    [rows]
  )

  const pendingProgress = rows.length > 0 ? Math.round((pending / rows.length) * 100) : 0;
  const cap2Progress = rows.length > 0 ? Math.round((cap2Review / rows.length) * 100) : 0;
  const activeStudents = useMemo(() => rows.filter((row) => row.reviewStatus === 'APPROVED').length, [rows]);
  const activeProgress = rows.length > 0 ? Math.round((activeStudents / rows.length) * 100) : 0;

  const adminTasks = useMemo(
    () => [
      { id: '1', title: 'Pending CAPSTONE 1 Reviews', subtitle: `${pending} waiting for decision`, type: 'Review' as const },
      { id: '2', title: 'CAPSTONE 2 Under Review', subtitle: `${cap2Review} report(s) to verify`, type: 'Assignment' as const },
      { id: '3', title: 'Changes Requested Follow-up', subtitle: `${changesRequested} student(s) to re-check`, type: 'Test' as const },
    ],
    [pending, cap2Review, changesRequested]
  )

  const calendarEvents = useMemo<CalendarEvent[]>(() => {
    return rows.slice(0, 20).map((row, idx) => {
      const date = format(new Date(row.updatedAt), 'yyyy-MM-dd')
      const eventType: CalendarEvent['type'] =
        row.capstone2Status === 'SUBMITTED'
          ? 'upload'
          : row.reviewStatus === 'APPROVED' || row.reviewStatus === 'REJECTED'
            ? 'decision'
            : row.reviewStatus === 'CHANGES_REQUESTED'
              ? 'comment'
              : 'milestone'

      return {
        id: `a-${row.id}-${idx}`,
        date,
        type: eventType,
        title: `${row.user.username}: ${row.pipeline?.currentStage || 'Submission updated'}`,
        actor: 'system',
        timeLabel: format(new Date(row.updatedAt), 'hh:mm a'),
      }
    })
  }, [rows])

  return (
    <div className="space-y-6">


      <div className="grid grid-cols-1 gap-4 xl:grid-cols-[minmax(0,2fr)_320px]">
        <div className="space-y-6">
          <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
            {loading ? (
              Array.from({ length: 3 }).map((_, idx) => (
                <div key={idx} className="h-44 animate-pulse rounded-2xl border border-slate-200 bg-slate-100 dark:border-slate-700 dark:bg-slate-800" />
              ))
            ) : (
              <>
                <StatsCard title="Pending Reviews" value={String(pending)} subtitle="CAPSTONE 1 waiting" progress={pendingProgress} tone="orange" />
                <StatsCard title="CAPSTONE 2 Queue" value={String(cap2Review)} subtitle="Reports under review" progress={cap2Progress} tone="rose" />
                <StatsCard title="Students in Track" value={String(activeStudents)} subtitle="Currently active in pipeline" progress={activeProgress} tone="emerald" />
              </>
            )}
          </div>
        <motion.section
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.08 }}
          className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-700 dark:bg-slate-900"
        >
          <div className="mb-4 flex items-center justify-between">
            <h3 className="text-lg font-semibold text-slate-900 dark:text-slate-100">Student Pipeline Board</h3>
            <Link href="/dashboard/reviews" className="text-xs font-semibold text-orange-700 hover:text-orange-800">
              Open Full Reviews
            </Link>
          </div>

          <div className="overflow-hidden rounded-xl border border-slate-200 dark:border-slate-700">
            <div className="hidden grid-cols-[1.2fr_2fr_1fr_1fr_auto] gap-3 border-b border-slate-200 bg-slate-50 px-4 py-2 text-xs font-semibold uppercase tracking-wide text-slate-500 dark:border-slate-700 dark:bg-slate-800/70 md:grid">
              <span>Student</span>
              <span>Project</span>
              <span>Current Stage</span>
              <span>Status</span>
              <span>Action</span>
            </div>
            <div className="divide-y divide-slate-200 dark:divide-slate-700">
              {(loading ? [] : rows.slice(0, 8)).map((row, idx) => (
                <motion.div
                  key={row.id}
                  initial={{ opacity: 0, x: -12 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.25, delay: idx * 0.03 }}
                  className="grid gap-3 px-4 py-3 md:grid-cols-[1.2fr_2fr_1fr_1fr_auto] md:items-center"
                >
                  <div>
                    <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">{row.user.username}</p>
                    <p className="text-xs text-slate-500 dark:text-slate-400">{row.user.batchName || 'No batch'}</p>
                  </div>
                  <p className="truncate text-sm text-slate-700 dark:text-slate-200">{row.title}</p>
                  <p className="text-xs text-slate-500 dark:text-slate-400">{row.pipeline?.currentStage || 'CAPSTONE 1 - Pending'}</p>
                  <span className="inline-flex w-fit rounded-full border border-orange-200 bg-orange-50 px-2 py-0.5 text-[11px] font-semibold text-orange-700">
                    {row.reviewStatus.replace('_', ' ')}
                  </span>
                  <Link
                    href={`/dashboard/reviews/${row.id}`}
                    className="rounded-lg border border-slate-200 px-2.5 py-1 text-center text-xs font-medium text-slate-700 transition hover:border-orange-300 hover:text-orange-700 dark:border-slate-700 dark:text-slate-300"
                  >
                    Open
                  </Link>
                </motion.div>
              ))}

              {loading &&
                Array.from({ length: 5 }).map((_, idx) => (
                  <div key={idx} className="grid gap-3 px-4 py-4 md:grid-cols-[1.2fr_2fr_1fr_1fr_auto]">
                    <div className="h-4 w-3/4 animate-pulse rounded bg-slate-100 dark:bg-slate-800" />
                    <div className="h-4 w-5/6 animate-pulse rounded bg-slate-100 dark:bg-slate-800" />
                    <div className="h-4 w-4/5 animate-pulse rounded bg-slate-100 dark:bg-slate-800" />
                    <div className="h-5 w-20 animate-pulse rounded bg-slate-100 dark:bg-slate-800" />
                    <div className="h-7 w-14 animate-pulse rounded bg-slate-100 dark:bg-slate-800" />
                  </div>
                ))}
            </div>
            </div>
          </motion.section>
        </div>

        <div className="space-y-4">
          <CalendarWidget title="Status Calendar" events={calendarEvents} />
          <TaskList title="Upcoming (What Next)" tasks={adminTasks} />

          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35, delay: 0.16 }}
            className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-700 dark:bg-slate-900"
          >
            <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100">Attention Needed</h3>
            <div className="mt-3 space-y-2 text-xs text-slate-600 dark:text-slate-300">
              <div className="flex items-start gap-2 rounded-xl bg-slate-50 p-3 dark:bg-slate-800/80">
                <CircleAlert className="mt-0.5 h-4 w-4 text-orange-500" />
                <p>{pending} CAPSTONE 1 submission(s) waiting for admin decision.</p>
              </div>
              <div className="flex items-start gap-2 rounded-xl bg-slate-50 p-3 dark:bg-slate-800/80">
                <CalendarClock className="mt-0.5 h-4 w-4 text-orange-500" />
                <p>Review upcoming viva schedules and assign mentor details before approval.</p>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </div>
  )
}
