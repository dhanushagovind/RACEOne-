import { NextResponse } from 'next/server'
import prisma from '@/lib/db'
import { getSession } from '@/lib/auth'

export const dynamic = 'force-dynamic'

// GET /api/dashboard/stats - Get dashboard statistics
export async function GET() {
  try {
    const session = await getSession()
    if (!session) {
      return NextResponse.json(
        { success: false, error: 'Unauthorized' },
        { status: 401 }
      )
    }

    // Get counts
    const [totalBatches, totalUsers] = await Promise.all([
      prisma.batch.count(),
      prisma.user.count({ where: { role: 'STUDENT' } }),
    ])

    // Get recent batches
    const recentBatches = await prisma.batch.findMany({
      take: 5,
      orderBy: { createdAt: 'desc' },
      include: {
        _count: {
          select: {
            users: true,
          },
        },
      },
    })

    // Get recent activity
    const recentActivity = await prisma.auditLog.findMany({
      take: 5,
      orderBy: { createdAt: 'desc' },
      include: {
        user: {
          select: {
            username: true,
          },
        },
      },
    })

    return NextResponse.json({
      success: true,
      data: {
        totalBatches,
        totalUsers,
        recentBatches: recentBatches.map((b) => ({
          ...b,
          usersCount: b._count.users,
        })),
        recentActivity,
      },
    })
  } catch (error) {
    console.error('Get dashboard stats error:', error)
    return NextResponse.json(
      { success: false, error: 'Internal server error' },
      { status: 500 }
    )
  }
}
