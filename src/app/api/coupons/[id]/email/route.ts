import { NextRequest, NextResponse } from 'next/server'
import prisma from '@/lib/db'
import { requireAuth } from '@/lib/auth'
import { decryptCoupon } from '@/lib/encryption'
import { sendCouponEmail } from '@/lib/email'
import { logAction } from '@/lib/audit'

export const dynamic = 'force-dynamic'

// POST /api/coupons/[id]/email - Send coupon to student via SMTP
export async function POST(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await requireAuth(request)

    const id = parseInt(params.id)
    if (isNaN(id)) {
      return NextResponse.json({ success: false, error: 'Invalid coupon ID' }, { status: 400 })
    }

    const body = await request.json().catch(() => ({}))
    const to = typeof body?.to === 'string' ? body.to.trim() : undefined

    const coupon = await prisma.coupon.findUnique({
      where: { id },
      include: {
        student: {
          select: {
            id: true,
            name: true,
            email: true,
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
      return NextResponse.json({ success: false, error: 'Coupon not found' }, { status: 404 })
    }

    const recipient = to || coupon.student.email || ''
    if (!recipient) {
      return NextResponse.json(
        { success: false, error: 'Student email is missing. Add email or pass { to } in request body.' },
        { status: 400 }
      )
    }

    const couponCode = await decryptCoupon(coupon.coupon_code)

    await sendCouponEmail({
      to: recipient,
      studentName: coupon.student.name,
      courseName: coupon.course_name,
      couponCode,
      expiryDate: coupon.expiry_date,
      batchName: coupon.batch?.name,
    })

    await logAction(session.id, 'SEND_COUPON_EMAIL', 'COUPON', coupon.id, {
      recipient,
      studentId: coupon.student.id,
      studentName: coupon.student.name,
      batchId: coupon.batch?.id,
      batchName: coupon.batch?.name,
      courseName: coupon.course_name,
    })

    return NextResponse.json({
      success: true,
      message: 'Coupon email sent successfully',
    })
  } catch (error) {
    if (error instanceof Error && error.message === 'Unauthorized') {
      return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 })
    }
    console.error('Send coupon email error:', error)
    return NextResponse.json(
      { success: false, error: error instanceof Error ? error.message : 'Internal server error' },
      { status: 500 }
    )
  }
}