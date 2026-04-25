'use client'

import { motion } from 'framer-motion'
import { Play } from 'lucide-react'
import Button from '@/components/ui/Button'

type ProgressBadgeTone = 'neutral' | 'pending' | 'approved' | 'rejected' | 'changes'

type ProgressBadge = {
  label: string
  tone?: ProgressBadgeTone
}

type ProgressCardProps = {
  title: string
  subtitle: string
  progress: number
  badges: ProgressBadge[]
  actionLabel?: string
  onAction?: () => void
}

export function ProgressCard({ title, subtitle, progress, badges, actionLabel = 'Open', onAction }: ProgressCardProps) {
  const badgeClassByTone: Record<ProgressBadgeTone, string> = {
    neutral: 'border-slate-200 bg-slate-50 text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200',
    pending: 'border-amber-200 bg-amber-50 text-amber-800 dark:border-amber-900 dark:bg-amber-900/20 dark:text-amber-200',
    approved: 'border-emerald-200 bg-emerald-50 text-emerald-800 dark:border-emerald-900 dark:bg-emerald-900/20 dark:text-emerald-200',
    rejected: 'border-rose-200 bg-rose-50 text-rose-800 dark:border-rose-900 dark:bg-rose-900/20 dark:text-rose-200',
    changes: 'border-orange-200 bg-orange-50 text-orange-800 dark:border-orange-900 dark:bg-orange-900/20 dark:text-orange-200',
  }

  return (
    <motion.section
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45 }}
      className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-700 dark:bg-slate-900"
    >
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0 flex-1 pr-2">
          <p className="truncate text-[15px] font-semibold text-slate-900 dark:text-slate-100">{title}</p>
          <p className="truncate text-[11px] text-slate-500 dark:text-slate-400">{subtitle}</p>
        </div>

        <Button className="!rounded-md bg-orange-500 px-3 py-1.5 text-xs hover:bg-orange-600" type="button" onClick={onAction}>
          <Play className="h-3.5 w-3.5" />
          {actionLabel}
        </Button>
      </div>

      <div className="mt-3 h-1.5 rounded-full bg-slate-100 dark:bg-slate-800">
        <motion.div
          initial={{ width: 0 }}
          animate={{ width: `${Math.max(0, Math.min(100, progress))}%` }}
          transition={{ duration: 0.65, ease: 'easeOut' }}
          className="h-full rounded-full bg-gradient-to-r from-orange-500 to-amber-500"
        />
      </div>

      <div className="mt-3 flex flex-wrap items-center gap-2 text-xs text-slate-600 dark:text-slate-300">
        {badges.map((badge) => (
          <span
            key={badge.label}
            className={`inline-flex items-center rounded-md border px-2.5 py-1 ${badgeClassByTone[badge.tone || 'neutral']}`}
          >
            {badge.label}
          </span>
        ))}
      </div>
    </motion.section>
  )
}
