import { NextRequest, NextResponse } from 'next/server'
import prisma from '@/lib/db'
import { getSession } from '@/lib/auth'
import { isExpired } from '@/lib/utils'
import type { CouponStatus } from '@/types'

export const dynamic = 'force-dynamic'

// GET /api/coupons - List coupons with filters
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
    const batchId = searchParams.get('batchId')
    const studentId = searchParams.get('studentId')
    const status = searchParams.get('status') as CouponStatus | null
    const courseName = searchParams.get('courseName')
    const search = searchParams.get('search') || ''
    const page = parseInt(searchParams.get('page') || '1')
    const limit = parseInt(searchParams.get('limit') || '20')

    const skip = (page - 1) * limit

    const where: {
      batch_id?: number
      student_id?: number
      status?: CouponStatus
      course_name?: { contains: string; mode: 'insensitive' }
      OR?: Array<{
        coupon_code?: { contains: string; mode: 'insensitive' }
        student?: { name: { contains: string; mode: 'insensitive' } }
      }>
    } = {}

    if (batchId) {
      where.batch_id = parseInt(batchId)
    }

    if (studentId) {
      where.student_id = parseInt(studentId)
    }

    if (status) {
      where.status = status
    }

    if (courseName) {
      where.course_name = { contains: courseName, mode: 'insensitive' }
    }

    if (search) {
      where.OR = [
        { coupon_code: { contains: search, mode: 'insensitive' } },
        { student: { name: { contains: search, mode: 'insensitive' } } },
      ]
    }

    const [coupons, total] = await Promise.all([
      prisma.coupon.findMany({
        where,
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
        orderBy: { created_at: 'desc' },
        skip,
        take: limit,
      }),
      prisma.coupon.count({ where }),
    ])

    // Check for expired coupons and update status
    const today = new Date()
    const updatedCoupons = coupons.map((coupon) => {
      if (coupon.status !== 'USED' && coupon.status !== 'EXPIRED') {
        if (isExpired(coupon.expiry_date)) {
          return { ...coupon, status: 'EXPIRED' as CouponStatus }
        }
      }
      return coupon
    })

    // Get unique course names for filter
    const courseNames = await prisma.coupon.findMany({
      where: batchId ? { batch_id: parseInt(batchId) } : {},
      select: { course_name: true },
      distinct: ['course_name'],
    })

    return NextResponse.json({
      success: true,
      data: updatedCoupons,
      courseNames: courseNames.map((c) => c.course_name),
      pagination: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    })
  } catch (error) {
    console.error('Get coupons error:', error)
    return NextResponse.json(
      { success: false, error: 'Internal server error' },
      { status: 500 }
    )
  }
}
