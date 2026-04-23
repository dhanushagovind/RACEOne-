import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import prisma from '@/lib/db'
import { requireAuth, requireAdmin, getSession } from '@/lib/auth'
import { logAction } from '@/lib/audit'
import { isExpired } from '@/lib/utils'
import type { CouponStatus } from '@/types'

export const dynamic = 'force-dynamic'

const bulkActionSchema = z.object({
  couponIds: z.array(z.number()).min(1, 'At least one coupon required'),
  action: z.enum(['distribute', 'use']),
})

// POST /api/coupons/bulk-actions - Perform bulk action on coupons
export async function POST(request: NextRequest) {
  try {
    const session = await requireAuth()

    const body = await request.json()

    // Validate input
    const result = bulkActionSchema.safeParse(body)
    if (!result.success) {
      return NextResponse.json(
        { success: false, error: 'Invalid input', details: result.error.flatten() },
        { status: 400 }
      )
    }

    const { couponIds, action } = result.data

    const now = new Date()
    let updatedCount = 0
    let skippedCount = 0
    const errors: string[] = []

    // Get all coupons
    const coupons = await prisma.coupon.findMany({
      where: { id: { in: couponIds } },
    })

    // Process each coupon
    for (const coupon of coupons) {
      try {
        let shouldUpdate = false
        const currentStatus: CouponStatus =
          coupon.status === 'UNUSED' ||
          coupon.status === 'DISTRIBUTED' ||
          coupon.status === 'USED' ||
          coupon.status === 'EXPIRED'
            ? coupon.status
            : 'UNUSED'

        let newStatus: CouponStatus = currentStatus
        let distributedAt = coupon.distributed_at
        let usedAt = coupon.used_at

        if (action === 'distribute') {
          if (currentStatus === 'UNUSED' && !isExpired(coupon.expiry_date)) {
            newStatus = 'DISTRIBUTED'
            distributedAt = now
            shouldUpdate = true
          } else {
            skippedCount++
            continue
          }
        } else if (action === 'use') {
          if (currentStatus === 'DISTRIBUTED') {
            newStatus = 'USED'
            usedAt = now
            shouldUpdate = true
          } else {
            skippedCount++
            continue
          }
        }

        if (shouldUpdate) {
          await prisma.coupon.update({
            where: { id: coupon.id },
            data: {
              status: newStatus,
              distributed_at: distributedAt,
              used_at: usedAt,
            },
          })
          updatedCount++
        }
      } catch (error) {
        skippedCount++
        errors.push(`Failed to update coupon ${coupon.id}`)
      }
    }

    // Log the bulk action
    await logAction(session.id, `BULK_${action.toUpperCase()}`, 'COUPON', undefined, {
      count: updatedCount,
      couponIds,
    })

    return NextResponse.json({
      success: true,
      data: {
        updated: updatedCount,
        skipped: skippedCount,
        errors,
      },
      message: `${updatedCount} coupons ${action}d successfully`,
    })
  } catch (error) {
    if (error instanceof Error && error.message === 'Unauthorized') {
      return NextResponse.json(
        { success: false, error: 'Unauthorized' },
        { status: 401 }
      )
    }
    console.error('Bulk action error:', error)
    return NextResponse.json(
      { success: false, error: 'Internal server error' },
      { status: 500 }
    )
  }
}
