import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import prisma from '@/lib/db'
import { requireAdmin } from '@/lib/auth'
import { logAction } from '@/lib/audit'
import { parseMilestones } from '@/lib/capstone-milestones'

export const dynamic = 'force-dynamic'

const updateSchema = z.object({
  milestoneId: z.string().min(1),
  completed: z.boolean(),
})

export async function POST(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const admin = await requireAdmin(request)
    const id = Number(params.id)

    if (!Number.isInteger(id)) {
      return NextResponse.json({ success: false, error: 'Invalid submission ID' }, { status: 400 })
    }

    const body = await request.json()
    const parsed = updateSchema.safeParse(body)
    if (!parsed.success) {
      return NextResponse.json(
        { success: false, error: 'Invalid input', details: parsed.error.flatten() },
        { status: 400 }
      )
    }

    const submission = (await prisma.capstoneSubmission.findUnique({
      where: { id },
      select: { id: true, milestones_json: true },
    })) as any

    if (!submission) {
      return NextResponse.json({ success: false, error: 'Submission not found' }, { status: 404 })
    }

    const milestones = parseMilestones(submission.milestones_json)
    const target = milestones.find((item) => item.id === parsed.data.milestoneId)

    if (!target) {
      return NextResponse.json({ success: false, error: 'Milestone not found' }, { status: 404 })
    }

    const nextMilestones = milestones.map((item) =>
      item.id === parsed.data.milestoneId ? { ...item, completed: parsed.data.completed } : item
    )

    await prisma.capstoneSubmission.update({
      where: { id },
      data: { milestones_json: JSON.stringify(nextMilestones) } as any,
    })

    await logAction(admin.id, 'VERIFY_CAPSTONE_MILESTONE', 'CAPSTONE_SUBMISSION', id, {
      milestoneId: parsed.data.milestoneId,
      completed: parsed.data.completed,
    })

    return NextResponse.json({ success: true, data: { milestones: nextMilestones } })
  } catch (error) {
    if (error instanceof Error && error.message.includes('Forbidden')) {
      return NextResponse.json({ success: false, error: 'Forbidden' }, { status: 403 })
    }
    if (error instanceof Error && error.message === 'Unauthorized') {
      return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 })
    }

    console.error('Admin milestone update error:', error)
    return NextResponse.json({ success: false, error: 'Internal server error' }, { status: 500 })
  }
}
