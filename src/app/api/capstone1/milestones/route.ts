import { NextResponse } from 'next/server'
import { z } from 'zod'
import prisma from '@/lib/db'
import { requireAuth } from '@/lib/auth'
import { logAction } from '@/lib/audit'
import { parseMilestones } from '@/lib/capstone-milestones'

export const dynamic = 'force-dynamic'

const updateMilestonesSchema = z.object({
  milestones: z.array(
    z.object({
      id: z.string().min(1),
      title: z.string().min(1),
      completed: z.boolean(),
    })
  ),
})

export async function POST(request: Request) {
  try {
    const session = await requireAuth()
    if (session.role !== 'STUDENT') {
      return NextResponse.json({ success: false, error: 'Only students can update this endpoint' }, { status: 403 })
    }
    const body = await request.json()

    const parsed = updateMilestonesSchema.safeParse(body)
    if (!parsed.success) {
      return NextResponse.json(
        { success: false, error: 'Invalid input', details: parsed.error.flatten() },
        { status: 400 }
      )
    }

    const submission = (await prisma.projectSubmission.findUnique({
      where: { user_id_capstone_level: { user_id: session.id, capstone_level: 1 } },
    })) as any

    if (!submission) {
      return NextResponse.json(
        { success: false, error: 'Submit CAPSTONE 1 first before updating milestones' },
        { status: 400 }
      )
    }

    const currentMilestones = parseMilestones(submission.milestones_json)
    const requestedMilestones = parseMilestones(JSON.stringify(parsed.data.milestones))

    const currentById = new Map(currentMilestones.map((item) => [item.id, item]))
    for (const item of requestedMilestones) {
      const current = currentById.get(item.id)
      if (!current) continue
      if (current.owner === 'ADMIN' && current.completed !== item.completed) {
        return NextResponse.json(
          { success: false, error: 'Admin milestones cannot be updated by students' },
          { status: 403 }
        )
      }
    }

    const milestones = requestedMilestones.map((item) => {
      const current = currentById.get(item.id)
      if (!current) return item
      if (current.owner === 'ADMIN') return current
      return item
    })

    await prisma.projectSubmission.update({
      where: { user_id_capstone_level: { user_id: session.id, capstone_level: 1 } },
      data: {
        milestones_json: JSON.stringify(milestones),
      } as any,
    })

    await logAction(session.id, 'UPDATE_CAPSTONE_1_MILESTONES', 'CAPSTONE_SUBMISSION', submission.id, {
      completedCount: milestones.filter((m) => m.completed).length,
      totalCount: milestones.length,
    })

    return NextResponse.json({
      success: true,
      data: {
        milestones,
      },
      message: 'Milestones updated',
    })
  } catch (error) {
    if (error instanceof Error && error.message === 'Unauthorized') {
      return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 })
    }

    console.error('Update milestones error:', error)
    return NextResponse.json({ success: false, error: 'Internal server error' }, { status: 500 })
  }
}
