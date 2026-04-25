'use client'

import { useMemo, useState } from 'react'
import { addMonths, endOfMonth, endOfWeek, format, isSameMonth, isToday, parseISO, startOfMonth, startOfWeek, subMonths } from 'date-fns'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { cn } from '@/lib/utils'

const DAYS = ['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su']

export type CalendarEventType = 'upload' | 'comment' | 'milestone' | 'decision' | 'viva'

export type CalendarEvent = {
  id: string
  date: string
  type: CalendarEventType
  title: string
  actor?: 'student' | 'admin' | 'mentor' | 'system'
  timeLabel?: string
}

const typeStyles: Record<CalendarEventType, string> = {
  upload: 'bg-sky-500',
  comment: 'bg-violet-500',
  milestone: 'bg-emerald-500',
  decision: 'bg-orange-500',
  viva: 'bg-rose-500',
}

export function CalendarWidget({
  title = 'Status Calendar',
  events = [],
  className,
}: {
  title?: string
  events?: CalendarEvent[]
  className?: string
}) {
  const [month, setMonth] = useState(new Date())
  const [hoveredDateKey, setHoveredDateKey] = useState<string | null>(null)

  const monthStart = startOfMonth(month)
  const monthEnd = endOfMonth(month)
  const gridStart = startOfWeek(monthStart, { weekStartsOn: 1 })
  const gridEnd = endOfWeek(monthEnd, { weekStartsOn: 1 })

  const days = useMemo(() => {
    const out: Date[] = []
    const cursor = new Date(gridStart)
    while (cursor <= gridEnd) {
      out.push(new Date(cursor))
      cursor.setDate(cursor.getDate() + 1)
    }
    return out
  }, [gridEnd, gridStart])

  const eventsByDate = useMemo(() => {
    const grouped = new Map<string, CalendarEvent[]>()
    for (const event of events) {
      const key = event.date
      const list = grouped.get(key) || []
      list.push(event)
      grouped.set(key, list)
    }
    return grouped
  }, [events])

  const hoveredEvents = hoveredDateKey ? eventsByDate.get(hoveredDateKey) || [] : []
  const hoveredDateText = hoveredDateKey ? format(parseISO(`${hoveredDateKey}T00:00:00`), 'EEE, dd MMM') : 'Hover a highlighted date'

  return (
    <div className={cn('rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-700 dark:bg-slate-900', className)}>
      <div className="mb-3 flex items-center justify-between">
        <div>
          <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100">{title}</h3>
          <p className="text-xs text-slate-500 dark:text-slate-400">{format(monthStart, 'MMMM yyyy')}</p>
        </div>
        <div className="flex items-center gap-1 text-slate-400">
          <button
            type="button"
            onClick={() => setMonth((prev) => subMonths(prev, 1))}
            className="rounded-md p-1 hover:bg-slate-100 dark:hover:bg-slate-800"
            aria-label="Previous month"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => setMonth((prev) => addMonths(prev, 1))}
            className="rounded-md p-1 hover:bg-slate-100 dark:hover:bg-slate-800"
            aria-label="Next month"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      </div>

      <div className="grid grid-cols-7 gap-1 text-center text-xs">
        {DAYS.map((day) => (
          <span key={day} className="py-1 font-semibold text-slate-500 dark:text-slate-400">
            {day}
          </span>
        ))}

        {days.map((day) => {
          const key = format(day, 'yyyy-MM-dd')
          const dayEvents = eventsByDate.get(key) || []
          const inMonth = isSameMonth(day, monthStart)
          const isActiveToday = isToday(day)

          return (
            <button
              key={key}
              type="button"
              onMouseEnter={() => setHoveredDateKey(key)}
              onFocus={() => setHoveredDateKey(key)}
              className={cn(
                'rounded-lg border px-1 py-1 text-center transition',
                inMonth
                  ? 'border-transparent text-slate-700 hover:bg-orange-50 dark:text-slate-200 dark:hover:bg-slate-800'
                  : 'border-transparent text-slate-300 dark:text-slate-600',
                isActiveToday && 'border-orange-200 bg-orange-50 text-orange-700',
                dayEvents.length > 0 && 'ring-1 ring-orange-100 dark:ring-orange-900/30'
              )}
            >
              <span className="text-[11px] font-medium">{format(day, 'd')}</span>
              <span className="mt-1 flex min-h-[8px] items-center justify-center gap-0.5">
                {dayEvents.slice(0, 3).map((event) => (
                  <span key={event.id} className={cn('h-1.5 w-1.5 rounded-full', typeStyles[event.type])} />
                ))}
              </span>
            </button>
          )
        })}
      </div>

      <div className="mt-3 rounded-md border border-slate-200 bg-slate-50 p-2.5 dark:border-slate-700 dark:bg-slate-800/60">
        <p className="text-xs font-semibold text-slate-700 dark:text-slate-200">{hoveredDateText}</p>
        {hoveredEvents.length === 0 ? (
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">No activity events on this day.</p>
        ) : (
          <div className="mt-2 space-y-1.5">
            {hoveredEvents.slice(0, 4).map((event) => (
              <div key={event.id} className="flex items-start gap-2 text-xs text-slate-600 dark:text-slate-300">
                <span className={cn('mt-1 h-1.5 w-1.5 shrink-0 rounded-full', typeStyles[event.type])} />
                <div>
                  <p className="font-medium text-slate-700 dark:text-slate-200">{event.title}</p>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400">
                    {event.timeLabel || 'Update'} {event.actor ? `• ${event.actor}` : ''}
                  </p>
                </div>
              </div>
            ))}
            {hoveredEvents.length > 4 && (
              <p className="text-[11px] text-slate-500 dark:text-slate-400">+{hoveredEvents.length - 4} more events</p>
            )}
          </div>
        )}
      </div>
    </div>
  )
}
