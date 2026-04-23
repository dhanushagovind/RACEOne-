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

// GET /api/batches - List all batches with counts
export async function GET(request: NextRequest) {
  try {
    const session = await getSession()
    if (!session) {
      return NextResponse.json(
        { success: false, error: 'Unauthorized' },
        { status: 401 }
      )
    }

    const { searchParams } = new URL(request.url)
    const search = searchParams.get('search') || ''
    const page = parseInt(searchParams.get('page') || '1')
    const limit = parseInt(searchParams.get('limit') || '20')

    const skip = (page - 1) * limit

    const where = search
      ? {
          OR: [
            { name: { contains: search, mode: 'insensitive' as const } },
            { description: { contains: search, mode: 'insensitive' as const } },
          ],
        }
      : {}

    const [batches, total] = await Promise.all([
      prisma.batch.findMany({
        where,
        include: {
          _count: {
            select: {
              students: true,
              coupons: true,
            },
          },
        },
        orderBy: { created_at: 'desc' },
        skip,
        take: limit,
      }),
      prisma.batch.count({ where }),
    ])

    // Get coupon stats for each batch
    const batchesWithStats = await Promise.all(
      batches.map(async (batch) => {
        const couponStats = await prisma.coupon.groupBy({
          by: ['status'],
          where: { batch_id: batch.id },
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

        return {
          ...batch,
          studentCount: batch._count.students,
          couponStats: stats,
        }
      })
    )

    return NextResponse.json({
      success: true,
      data: batchesWithStats,
      pagination: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    })
  } catch (error) {
    console.error('Get batches error:', error)
    return NextResponse.json(
      { success: false, error: 'Internal server error' },
      { status: 500 }
    )
  }
}

// POST /api/batches - Create a new batch
export async function POST(request: NextRequest) {
  try {
    const session = await requireAuth()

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

    // Check if batch name already exists
    const existing = await prisma.batch.findUnique({
      where: { name },
    })

    if (existing) {
      return NextResponse.json(
        { success: false, error: 'Batch with this name already exists' },
        { status: 409 }
      )
    }

    // Create batch
    const batch = await prisma.batch.create({
      data: {
        name,
        description,
      },
    })

    // Log the action
    await logAction(session.id, 'CREATE', 'BATCH', batch.id, { name })

    return NextResponse.json(
      {
        success: true,
        data: batch,
        message: 'Batch created successfully',
      },
      { status: 201 }
    )
  } catch (error) {
    if (error instanceof Error && error.message === 'Unauthorized') {
      return NextResponse.json(
        { success: false, error: 'Unauthorized' },
        { status: 401 }
      )
    }
    console.error('Create batch error:', error)
    return NextResponse.json(
      { success: false, error: 'Internal server error' },
      { status: 500 }
    )
  }
}
