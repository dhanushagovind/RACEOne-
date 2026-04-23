import { NextResponse } from 'next/server'
import prisma from '@/lib/db'
import { getSession } from '@/lib/auth'
import { isExpired } from '@/lib/utils'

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
    const [totalBatches, totalStudents, totalCoupons] = await Promise.all([
      prisma.batch.count(),
      prisma.student.count(),
      prisma.coupon.count(),
    ])

    // Get coupon status counts
    const couponStatusCounts = await prisma.coupon.groupBy({
      by: ['status'],
      _count: { status: true },
    })

    const couponStats = {
      unused: 0,
      distributed: 0,
      used: 0,
      expired: 0,
    }

    couponStatusCounts.forEach((stat) => {
      const key = stat.status.toLowerCase() as keyof typeof couponStats
      couponStats[key] = stat._count.status
    })

    // Check for coupons that should be marked as expired
    const unusedCoupons = await prisma.coupon.findMany({
      where: { status: 'UNUSED' },
      select: { id: true, expiry_date: true, status: true },
    })

    const distributedCoupons = await prisma.coupon.findMany({
      where: { status: 'DISTRIBUTED' },
      select: { id: true, expiry_date: true, status: true },
    })

    let newlyExpired = 0

    // Update expired coupons
    for (const coupon of [...unusedCoupons, ...distributedCoupons]) {
      if (isExpired(coupon.expiry_date)) {
        await prisma.coupon.update({
          where: { id: coupon.id },
          data: { status: 'EXPIRED' },
        })
        couponStats.expired++
        const key = (coupon.status === 'UNUSED' ? 'unused' : 'distributed') as keyof typeof couponStats
        couponStats[key]--
        newlyExpired++
      }
    }

    // Get recent batches
    const recentBatches = await prisma.batch.findMany({
      take: 5,
      orderBy: { created_at: 'desc' },
      include: {
        _count: {
          select: {
            students: true,
            coupons: true,
          },
        },
      },
    })

    // Get recent activity
    const recentActivity = await prisma.auditLog.findMany({
      take: 5,
      orderBy: { created_at: 'desc' },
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
        totalStudents,
        totalCoupons,
        couponStats,
        newlyExpired,
        recentBatches: recentBatches.map((b) => ({
          ...b,
          studentCount: b._count.students,
          couponCount: b._count.coupons,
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
