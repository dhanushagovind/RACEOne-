'use client'

import { useToast } from '@/components/ui/Toast'
import { cn } from '@/lib/utils'

interface CouponCodeProps {
  code: string
  className?: string
}

export function CouponCode({ code, className }: CouponCodeProps) {
  const { addToast } = useToast()

  const copyCode = async () => {
    try {
      await navigator.clipboard.writeText(code)
      addToast('success', 'Coupon code copied')
    } catch {
      addToast('error', 'Failed to copy coupon code')
    }
  }

  return (
    <button
      type="button"
      onClick={copyCode}
      title="Click to copy"
      className={cn(
        'px-2 py-1 bg-gray-100 hover:bg-gray-200 rounded text-sm font-mono transition-colors',
        className
      )}
    >
      {code}
    </button>
  )
}
