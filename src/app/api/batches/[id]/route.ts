import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import prisma from '@/lib/db'
import { requireAuth, requireAdmin, getSession } from '@/lib/auth'
import { logAction } from '@/lib/audit'

export const dynamic = 'force-dynamic'

const batchSchema = z.object({
  name: z.string().min(1, 'Name is required').max(100, 'Name too long'),
  description: z.string().max(500, 'Description too long').optional(),
})

// GET /api/batches/[id] - Get batch details
export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getSession()
    if (!session) {
      return NextResponse.json(
        { success: false, error: 'Unauthorized' },
        { status: 401 }
      )
    }

    const id = parseInt(params.id)
    if (isNaN(id)) {
      return NextResponse.json(
        { success: false, error: 'Invalid batch ID' },
        { status: 400 }
      )
    }

    const batch = await prisma.batch.findUnique({
      where: { id },
      include: {
        _count: {
          select: {
            students: true,
            coupons: true,
          },
        },
      },
    })

    if (!batch) {
      return NextResponse.json(
        { success: false, error: 'Batch not found' },
        { status: 404 }
      )
    }

    // Get coupon stats
    const couponStats = await prisma.coupon.groupBy({
      by: ['status'],
      where: { batch_id: id },
      _count: { status: true },
    })

    const stats = {
      unused: 0,
      distributed: 0,
      used: 0,
      expired: 0,
    }

    couponStats.forEach((stat) => {
      const key = stat.status.toLowerCase() as keyof typeof stats
      stats[key] = stat._count.status
    })

    return NextResponse.json({
      success: true,
      data: {
        ...batch,
        studentCount: batch._count.students,
        couponStats: stats,
      },
    })
  } catch (error) {
    console.error('Get batch error:', error)
    return NextResponse.json(
      { success: false, error: 'Internal server error' },
      { status: 500 }
    )
  }
}

// PUT /api/batches/[id] - Update batch
export async function PUT(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await requireAuth()

    const id = parseInt(params.id)
    if (isNaN(id)) {
      return NextResponse.json(
        { success: false, error: 'Invalid batch ID' },
        { status: 400 }
      )
    }

    const body = await request.json()

    // Validate input
    const result = batchSchema.safeParse(body)
    if (!result.success) {
      return NextResponse.json(
        { success: false, error: 'Invalid input', details: result.error.flatten() },
        { status: 400 }
      )
    }

    const { name, description } = result.data

    // Check if batch exists
    const existing = await prisma.batch.findUnique({
      where: { id },
    })

    if (!existing) {
      return NextResponse.json(
        { success: false, error: 'Batch not found' },
        { status: 404 }
      )
    }

    // Check if new name conflicts with another batch
    if (name !== existing.name) {
      const nameExists = await prisma.batch.findUnique({
        where: { name },
      })

      if (nameExists) {
        return NextResponse.json(
          { success: false, error: 'Batch with this name already exists' },
          { status: 409 }
        )
      }
    }

    // Update batch
    const batch = await prisma.batch.update({
      where: { id },
      data: {
        name,
        description,
      },
    })

    // Log the action
    await logAction(session.id, 'UPDATE', 'BATCH', batch.id, { name })

    return NextResponse.json({
      success: true,
      data: batch,
      message: 'Batch updated successfully',
    })
  } catch (error) {
    if (error instanceof Error && error.message === 'Unauthorized') {
      return NextResponse.json(
        { success: false, error: 'Unauthorized' },
        { status: 401 }
      )
    }
    console.error('Update batch error:', error)
    return NextResponse.json(
      { success: false, error: 'Internal server error' },
      { status: 500 }
    )
  }
}

// DELETE /api/batches/[id] - Delete batch
export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await requireAdmin()

    const id = parseInt(params.id)
    if (isNaN(id)) {
      return NextResponse.json(
        { success: false, error: 'Invalid batch ID' },
        { status: 400 }
      )
    }

    // Check if batch exists
    const existing = await prisma.batch.findUnique({
      where: { id },
    })

    if (!existing) {
      return NextResponse.json(
        { success: false, error: 'Batch not found' },
        { status: 404 }
      )
    }

    // Delete batch (cascade will handle related records)
    await prisma.batch.delete({
      where: { id },
    })

    // Log the action
    await logAction(session.id, 'DELETE', 'BATCH', id, { name: existing.name })

    return NextResponse.json({
      success: true,
      message: 'Batch deleted successfully',
    })
  } catch (error) {
    if (error instanceof Error && error.message === 'Unauthorized') {
      return NextResponse.json(
        { success: false, error: 'Unauthorized' },
        { status: 401 }
      )
    }
    if (error instanceof Error && error.message.includes('Forbidden')) {
      return NextResponse.json(
        { success: false, error: 'Forbidden' },
        { status: 403 }
      )
    }
    console.error('Delete batch error:', error)
    return NextResponse.json(
      { success: false, error: 'Internal server error' },
      { status: 500 }
    )
  }
}
