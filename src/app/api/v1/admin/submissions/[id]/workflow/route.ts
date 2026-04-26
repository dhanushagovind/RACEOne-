import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import prisma from '@/lib/db'
import { requireAdmin } from '@/lib/auth'
import { logAction } from '@/lib/audit'

export const dynamic = 'force-dynamic'

const workflowSchema = z.object({
  mentorName: z.string().trim().optional(),
  mentorPhone: z.string().trim().optional(),
  mentorLinkedin: z.string().trim().optional(),
  mentorTeam: z.string().trim().optional(),
  vivaScheduledAt: z.string().trim().optional(),
  vivaNotes: z.string().trim().optional(),
  reportStatus: z.enum(['SUBMITTED', 'CHANGES_REQUESTED', 'APPROVED', 'NOT_STARTED']).optional(),
  reportComment: z.string().trim().optional(),
  finalStatus: z.enum(['SUBMITTED', 'CHANGES_REQUESTED', 'APPROVED', 'NOT_STARTED']).optional(),
  finalComment: z.string().trim().optional(),
})

export async function PATCH(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const admin = await requireAdmin(request)
    const id = Number(params.id)
    if (!Number.isInteger(id)) {
      return NextResponse.json({ success: false, error: 'Invalid submission ID' }, { status: 400 })
    }

    const body = await request.json()
    const parsed = workflowSchema.safeParse(body)
    if (!parsed.success) {
      return NextResponse.json(
        { success: false, error: 'Invalid input', details: parsed.error.flatten() },
        { status: 400 }
      )
    }

    const submission = await prisma.projectSubmission.findUnique({
      where: { id },
      select: { id: true, title: true, userId: true, capstoneLevel: true },
    })
    if (!submission) {
      return NextResponse.json({ success: false, error: 'Submission not found' }, { status: 404 })
    }

    const data = parsed.data
    const payload: Record<string, unknown> = {}

    if (data.mentorName !== undefined) payload.mentorName = data.mentorName || null
    if (data.mentorPhone !== undefined) payload.mentorPhone = data.mentorPhone || null
    if (data.mentorLinkedin !== undefined) payload.mentorLinkedin = data.mentorLinkedin || null
    if (data.mentorTeam !== undefined) payload.mentorTeam = data.mentorTeam || null
    if (data.vivaNotes !== undefined) payload.vivaNotes = data.vivaNotes || null
    if (data.vivaScheduledAt !== undefined) {
      payload.vivaScheduledAt = data.vivaScheduledAt ? new Date(data.vivaScheduledAt) : null
    }

    if (data.reportStatus !== undefined) payload.reportStatus = data.reportStatus
    if (data.reportComment !== undefined) payload.reportComment = data.reportComment || null
    
    if (data.finalStatus !== undefined) {
      payload.finalStatus = data.finalStatus
    }
    if (data.finalComment !== undefined) payload.finalComment = data.finalComment || null

    if (Object.keys(payload).length === 0) {
      return NextResponse.json({ success: false, error: 'No changes provided' }, { status: 400 })
    }

    await prisma.projectSubmission.update({
      where: { id },
      data: payload,
    })

    await logAction(admin.id, 'UPDATE_CAPSTONE_WORKFLOW', 'CAPSTONE_SUBMISSION', id, {
      title: submission.title,
      fields: Object.keys(payload),
    })

    return NextResponse.json({ success: true, message: 'Workflow updated successfully' })
  } catch (error) {
    if (error instanceof Error && error.message.includes('Forbidden')) {
      return NextResponse.json({ success: false, error: 'Forbidden' }, { status: 403 })
    }
    if (error instanceof Error && error.message === 'Unauthorized') {
      return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 })
    }
    console.error('Update capstone workflow error:', error)
    return NextResponse.json({ success: false, error: 'Internal server error' }, { status: 500 })
  }
}

