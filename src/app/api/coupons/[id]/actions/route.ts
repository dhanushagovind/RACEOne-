import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import prisma from '@/lib/db'
import { requireAuth, requireAdmin, getSession } from '@/lib/auth'
import { logAction } from '@/lib/audit'
import { isExpired } from '@/lib/utils'
import type { CouponStatus } from '@/types'

export const dynamic = 'force-dynamic'

const actionSchema = z.object({
  action: z.enum(['distribute', 'use', 'undo']),
  notes: z.string().optional(),
})

// POST /api/coupons/[id]/actions - Perform action on coupon
export async function POST(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await requireAuth()

    const id = parseInt(params.id)
    if (isNaN(id)) {
      return NextResponse.json(
        { success: false, error: 'Invalid coupon ID' },
        { status: 400 }
      )
    }

    const body = await request.json()

    // Validate input
    const result = actionSchema.safeParse(body)
    if (!result.success) {
      return NextResponse.json(
        { success: false, error: 'Invalid input', details: result.error.flatten() },
        { status: 400 }
      )
    }

    const { action, notes } = result.data

    // Get coupon
    const coupon = await prisma.coupon.findUnique({
      where: { id },
      include: {
        student: {
          select: {
            id: true,
            name: true,
          },
        },
        batch: {
          select: {
            id: true,
            name: true,
          },
        },
      },
    })

    if (!coupon) {
      return NextResponse.json(
        { success: false, error: 'Coupon not found' },
        { status: 404 }
      )
    }

    const now = new Date()
    let newStatus: CouponStatus
    let distributedAt = coupon.distributed_at
    let usedAt = coupon.used_at

    // Validate and perform action
    switch (action) {
      case 'distribute':
        if (coupon.status !== 'UNUSED') {
          return NextResponse.json(
            { success: false, error: 'Coupon must be unused to distribute' },
            { status: 400 }
          )
        }
        if (isExpired(coupon.expiry_date)) {
          return NextResponse.json(
            { success: false, error: 'Cannot distribute expired coupon' },
            { status: 400 }
          )
        }
        newStatus = 'DISTRIBUTED'
        distributedAt = now
        break

      case 'use':
        if (coupon.status !== 'DISTRIBUTED') {
          return NextResponse.json(
            { success: false, error: 'Coupon must be distributed before use' },
            { status: 400 }
          )
        }
        newStatus = 'USED'
        usedAt = now
        break

      case 'undo':
        // Only admins can undo
        if (session.role !== 'ADMIN') {
          return NextResponse.json(
            { success: false, error: 'Only admins can undo actions' },
            { status: 403 }
          )
        }
        if (coupon.status === 'USED') {
          newStatus = 'DISTRIBUTED'
          usedAt = null
        } else if (coupon.status === 'DISTRIBUTED') {
          newStatus = 'UNUSED'
          distributedAt = null
        } else {
          return NextResponse.json(
            { success: false, error: 'Cannot undo from current status' },
            { status: 400 }
          )
        }
        break

      default:
        return NextResponse.json(
          { success: false, error: 'Invalid action' },
          { status: 400 }
        )
    }

    // Update coupon
    const updatedCoupon = await prisma.coupon.update({
      where: { id },
      data: {
        status: newStatus,
        distributed_at: distributedAt,
        used_at: usedAt,
        notes: notes || coupon.notes,
      },
    })

    // Log the action
    await logAction(session.id, action.toUpperCase(), 'COUPON', id, {
      previousStatus: coupon.status,
      newStatus,
      notes,
      studentId: coupon.student?.id,
      studentName: coupon.student?.name,
      batchId: coupon.batch?.id,
      batchName: coupon.batch?.name,
      courseName: coupon.course_name,
    })

    return NextResponse.json({
      success: true,
      data: updatedCoupon,
      message: `Coupon ${action}d successfully`,
    })
  } catch (error) {
    if (error instanceof Error && error.message === 'Unauthorized') {
      return NextResponse.json(
        { success: false, error: 'Unauthorized' },
        { status: 401 }
      )
    }
    console.error('Coupon action error:', error)
    return NextResponse.json(
      { success: false, error: 'Internal server error' },
      { status: 500 }
    )
  }
}
