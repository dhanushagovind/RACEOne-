import { NextRequest, NextResponse } from 'next/server'
import prisma from '@/lib/db'
import { getSession } from '@/lib/auth'
import { decryptCoupon } from '@/lib/encryption'
import { formatDate } from '@/lib/utils'
import type { CouponStatus } from '@/types'

export const dynamic = 'force-dynamic'

// GET /api/export/coupons - Export coupons to CSV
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
    const status = searchParams.get('status') as CouponStatus | null
    const courseName = searchParams.get('courseName')

    const where: {
      batch_id?: number
      status?: CouponStatus
      course_name?: { contains: string; mode: 'insensitive' }
    } = {}

    if (batchId) {
      where.batch_id = parseInt(batchId)
    }

    if (status) {
      where.status = status
    }

    if (courseName) {
      where.course_name = { contains: courseName, mode: 'insensitive' }
    }

    const coupons = await prisma.coupon.findMany({
      where,
      include: {
        student: {
          select: {
            name: true,
          },
        },
        batch: {
          select: {
            name: true,
          },
        },
      },
      orderBy: { created_at: 'desc' },
    })

    // Decrypt coupon codes if encrypted
    const decryptedCoupons = await Promise.all(
      coupons.map(async (coupon) => ({
        ...coupon,
        coupon_code: await decryptCoupon(coupon.coupon_code),
      }))
    )

    // Create CSV content
    const headers = [
      'Batch',
      'Student Name',
      'Course Name',
      'Coupon Code',
      'Expiry Date',
      'Status',
      'Distributed At',
      'Used At',
      'Notes',
    ]

    const rows = decryptedCoupons.map((coupon) => [
      coupon.batch.name,
      coupon.student.name,
      coupon.course_name,
      coupon.coupon_code,
      formatDate(coupon.expiry_date),
      coupon.status,
      coupon.distributed_at ? formatDate(coupon.distributed_at) : '',
      coupon.used_at ? formatDate(coupon.used_at) : '',
      coupon.notes || '',
    ])

    // Escape CSV values
    const escapeCsv = (value: string | number): string => {
      const str = String(value)
      if (str.includes(',') || str.includes('\n') || str.includes('"')) {
        return `"${str.replace(/"/g, '""')}"`
      }
      return str
    }

    const csvContent = [
      headers.join(','),
      ...rows.map((row) => row.map(escapeCsv).join(',')),
    ].join('\n')

    // Return CSV with appropriate headers
    return new NextResponse(csvContent, {
      headers: {
        'Content-Type': 'text/csv',
        'Content-Disposition': `attachment; filename="coupons-export-${new Date().toISOString().split('T')[0]}.csv"`,
      },
    })
  } catch (error) {
    console.error('Export coupons error:', error)
    return NextResponse.json(
      { success: false, error: 'Internal server error' },
      { status: 500 }
    )
  }
}
