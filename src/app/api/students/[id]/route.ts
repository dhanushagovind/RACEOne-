import { NextRequest, NextResponse } from 'next/server'
import prisma from '@/lib/db'
import { getSession } from '@/lib/auth'

export const dynamic = 'force-dynamic'

// GET /api/students/[id] - Get student details with coupons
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
        { success: false, error: 'Invalid student ID' },
        { status: 400 }
      )
    }

    const student = await prisma.student.findUnique({
      where: { id },
      include: {
        batch: {
          select: {
            id: true,
            name: true,
          },
        },
        coupons: {
          orderBy: { created_at: 'desc' },
        },
      },
    })

    if (!student) {
      return NextResponse.json(
        { success: false, error: 'Student not found' },
        { status: 404 }
      )
    }

    // Calculate coupon stats
    const couponStats = {
      unused: 0,
      distributed: 0,
      used: 0,
      expired: 0,
    }

    student.coupons.forEach((coupon) => {
      const key = coupon.status.toLowerCase() as keyof typeof couponStats
      couponStats[key]++
    })

    return NextResponse.json({
      success: true,
      data: {
        ...student,
        couponStats,
      },
    })
  } catch (error) {
    console.error('Get student error:', error)
    return NextResponse.json(
      { success: false, error: 'Internal server error' },
      { status: 500 }
    )
  }
}
