'use client'

import { cn, getStatusColor, getStatusLabel } from '@/lib/utils'

interface BadgeProps {
  status: string
  className?: string
}

export function Badge({ status, className }: BadgeProps) {
  return (
    <span
      className={cn(
        'inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium',
        getStatusColor(status),
        className
      )}
    >
      {getStatusLabel(status)}
    </span>
  )
}

interface StatusBadgeProps {
  count: number
  status: string
  className?: string
}

export function StatusBadge({ count, status, className }: StatusBadgeProps) {
  return (
    <div className={cn(
      'flex items-center gap-2 px-3 py-2 rounded-lg',
      'bg-gray-50 border border-gray-200',
      className
    )}>
      <span className={cn(
        'w-2 h-2 rounded-full',
        status === 'unused' && 'bg-blue-500',
        status === 'distributed' && 'bg-yellow-500',
        status === 'used' && 'bg-green-500',
        status === 'expired' && 'bg-red-500',
      )} />
      <span className="text-sm text-gray-600 capitalize">{status}</span>
      <span className="text-sm font-semibold text-gray-900 ml-auto">
        {count.toLocaleString()}
      </span>
    </div>
  )
}
