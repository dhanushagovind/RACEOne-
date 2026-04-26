import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import prisma from '@/lib/db'
import { requireAdmin } from '@/lib/auth'
import { logAction } from '@/lib/audit'

export const dynamic = 'force-dynamic'

const decisionSchema = z.object({
  decision: z.enum(['APPROVED', 'REJECTED', 'CHANGES_REQUESTED']),
  comment: z.string().trim().optional(),
})

export async function POST(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const admin = await requireAdmin(request)
    const id = Number(params.id)

    if (!Number.isInteger(id)) {
      return NextResponse.json({ success: false, error: 'Invalid submission ID' }, { status: 400 })
    }

    const body = await request.json()
    const parsed = decisionSchema.safeParse(body)
    if (!parsed.success) {
      return NextResponse.json(
        { success: false, error: 'Invalid input', details: parsed.error.flatten() },
        { status: 400 }
      )
    }

    const { decision, comment } = parsed.data
    const cleanComment = (comment || '').trim()

    if ((decision === 'REJECTED' || decision === 'CHANGES_REQUESTED') && !cleanComment) {
      return NextResponse.json(
        { success: false, error: 'Comment is required for rejection or changes requested' },
        { status: 400 }
      )
    }

    const submission = await prisma.projectSubmission.findUnique({
      where: { id },
      select: { id: true, userId: true, title: true },
    })

    if (!submission) {
      return NextResponse.json({ success: false, error: 'Submission not found' }, { status: 404 })
    }

    await prisma.projectSubmission.update({
      where: { id },
      data: {
        reviewStatus: decision,
        reviewedAt: new Date(),
        reviewedByUserId: admin.id,
        currentPhase: decision === 'APPROVED' ? 'CAPSTONE_2' : 'CAPSTONE_1',
      },
    })

    await prisma.projectReviewComment.create({
      data: {
        projectId: submission.id,
        adminUserId: admin.id,
        decision,
        comment: cleanComment || 'Approved',
      },
    })

    await logAction(admin.id, 'CAPSTONE_REVIEW_DECISION', 'CAPSTONE_SUBMISSION', submission.id, {
      decision,
      comment: cleanComment || null,
      studentUserId: submission.userId,
      title: submission.title,
    })

    return NextResponse.json({
      success: true,
      message: `Submission marked as ${decision.replace('_', ' ').toLowerCase()}`,
    })
  } catch (error) {
    if (error instanceof Error && error.message.includes('Forbidden')) {
      return NextResponse.json({ success: false, error: 'Forbidden' }, { status: 403 })
    }
    if (error instanceof Error && error.message === 'Unauthorized') {
      return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 })
    }

    console.error('Submission decision error:', error)
    return NextResponse.json({ success: false, error: 'Internal server error' }, { status: 500 })
  }
}
