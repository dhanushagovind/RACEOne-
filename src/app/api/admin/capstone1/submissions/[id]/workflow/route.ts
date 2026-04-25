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
  capstone2Status: z.enum(['SUBMITTED', 'CHANGES_REQUESTED', 'APPROVED', 'NOT_STARTED']).optional(),
  capstone2Comment: z.string().trim().optional(),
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
      select: { id: true, title: true },
    })
    if (!submission) {
      return NextResponse.json({ success: false, error: 'Submission not found' }, { status: 404 })
    }

    const data = parsed.data
    const payload: Record<string, unknown> = {}

    if (data.mentorName !== undefined) payload.mentor_name = data.mentorName || null
    if (data.mentorPhone !== undefined) payload.mentor_phone = data.mentorPhone || null
    if (data.mentorLinkedin !== undefined) payload.mentor_linkedin = data.mentorLinkedin || null
    if (data.mentorTeam !== undefined) payload.mentor_team = data.mentorTeam || null
    if (data.vivaNotes !== undefined) payload.viva_notes = data.vivaNotes || null
    if (data.vivaScheduledAt !== undefined) {
      payload.viva_scheduled_at = data.vivaScheduledAt ? new Date(data.vivaScheduledAt) : null
    }

    if (data.capstone2Status !== undefined) {
      payload.report_status = data.capstone2Status
      if (data.capstone2Status === 'APPROVED') {
        payload.current_phase = 'PUBLICATION'
      } else if (data.capstone2Status === 'CHANGES_REQUESTED' || data.capstone2Status === 'SUBMITTED') {
        payload.current_phase = 'CAPSTONE_2'
      }
    }
    if (data.capstone2Comment !== undefined) payload.report_comment = data.capstone2Comment || null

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

