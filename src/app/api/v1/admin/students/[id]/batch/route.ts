import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import prisma from '@/lib/db'
import { requireAdmin } from '@/lib/auth'
import { logAction } from '@/lib/audit'

export const dynamic = 'force-dynamic'

const assignSchema = z.object({
  batchId: z.number().nullable(),
})

// PUT /api/v1/admin/students/[id]/batch - Assign or remove a batch from a student
export async function PUT(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await requireAdmin(request)
    const studentId = parseInt(params.id)

    if (isNaN(studentId)) {
      return NextResponse.json({ success: false, error: 'Invalid student ID' }, { status: 400 })
    }

    const body = await request.json()
    const parsed = assignSchema.safeParse(body)
    if (!parsed.success) {
      return NextResponse.json(
        { success: false, error: 'Invalid input', details: parsed.error.flatten() },
        { status: 400 }
      )
    }

    const { batchId } = parsed.data

    const student = await prisma.user.findUnique({
      where: { id: studentId },
      select: { id: true, role: true, username: true },
    })

    if (!student || student.role !== 'STUDENT') {
      return NextResponse.json({ success: false, error: 'Student not found' }, { status: 404 })
    }

    if (batchId !== null) {
      const batch = await prisma.batch.findUnique({ where: { id: batchId }, select: { id: true, name: true } })
      if (!batch) {
        return NextResponse.json({ success: false, error: 'Batch not found' }, { status: 404 })
      }
    }

    const updated = await prisma.user.update({
      where: { id: studentId },
      data: { batchId: batchId },
      select: { id: true, username: true, batchId: true },
    })

    await logAction(session.id, 'ASSIGN_BATCH', 'USER', studentId, {
      username: student.username,
      batchId,
    })

    return NextResponse.json({
      success: true,
      data: updated,
      message: 'Batch assignment updated',
    })
  } catch (error) {
    if (error instanceof Error && error.message.includes('Forbidden')) {
      return NextResponse.json({ success: false, error: 'Forbidden' }, { status: 403 })
    }
    if (error instanceof Error && error.message === 'Unauthorized') {
      return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 })
    }
    console.error('Assign batch error:', error)
    return NextResponse.json({ success: false, error: 'Internal server error' }, { status: 500 })
  }
}
