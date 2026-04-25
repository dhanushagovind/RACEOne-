'use client'

import { motion } from 'framer-motion'
import { cn } from '@/lib/utils'

type StatsCardProps = {
  title: string
  value: string
  subtitle: string
  progress: number
  tone?: 'orange' | 'rose' | 'emerald'
}

const toneStyles: Record<NonNullable<StatsCardProps['tone']>, string> = {
  orange: 'from-orange-50 to-amber-50 border-orange-100',
  rose: 'from-rose-50 to-pink-50 border-rose-100',
  emerald: 'from-emerald-50 to-teal-50 border-emerald-100',
}

export function StatsCard({ title, value, subtitle, progress, tone = 'orange' }: StatsCardProps) {
  const cappedProgress = Math.max(0, Math.min(100, progress))

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      whileHover={{ y: -4 }}
      className={cn('rounded-2xl border bg-gradient-to-br p-5 shadow-sm', toneStyles[tone])}
    >
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0">
          <p className="text-sm font-medium text-slate-700 dark:text-slate-300">{title}</p>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">{subtitle}</p>
        </div>

        <div className="relative h-14 w-14">
          <div
            className="absolute inset-0 rounded-full"
            style={{
              background: `conic-gradient(#F97316 ${cappedProgress * 3.6}deg, #F1F5F9 0deg)`,
            }}
          />
          <div className="absolute inset-1.5 flex items-center justify-center rounded-full bg-white text-[10px] font-semibold text-slate-600 dark:bg-slate-900 dark:text-slate-300">
            {cappedProgress}%
          </div>
        </div>
      </div>

      <p className="mt-4 text-3xl font-bold tracking-tight text-slate-900 dark:text-slate-100">{value}</p>
    </motion.div>
  )
}
