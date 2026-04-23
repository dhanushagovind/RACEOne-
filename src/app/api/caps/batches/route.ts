import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import prisma from '@/lib/db'
import { requireAdmin } from '@/lib/auth'
import { logAction } from '@/lib/audit'

export const dynamic = 'force-dynamic'

const createBatchSchema = z.object({
  name: z.string().min(1, 'Batch name is required').max(100),
  description: z.string().max(500).optional(),
})

export async function GET(request: NextRequest) {
  try {
    await requireAdmin(request)

    const search = new URL(request.url).searchParams.get('search')?.trim() || ''

    const where = search
      ? {
          OR: [
            { name: { contains: search } },
            { description: { contains: search } },
          ],
        }
      : {}

    const batches = await prisma.batch.findMany({
      where,
      orderBy: { created_at: 'desc' },
      include: {
        users: {
          where: { role: 'STUDENT' },
          select: { id: true },
        },
      },
    })

    return NextResponse.json({
      success: true,
      data: batches.map((batch) => ({
        id: batch.id,
        name: batch.name,
        description: batch.description,
        created_at: batch.created_at,
        studentCount: batch.users.length,
      })),
    })
  } catch (error) {
    if (error instanceof Error && error.message.includes('Forbidden')) {
      return NextResponse.json({ success: false, error: 'Forbidden' }, { status: 403 })
    }
    if (error instanceof Error && error.message === 'Unauthorized') {
      return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 })
    }

    console.error('Get caps batches error:', error)
    return NextResponse.json({ success: false, error: 'Internal server error' }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    const session = await requireAdmin(request)
    const body = await request.json()

    const parsed = createBatchSchema.safeParse(body)
    if (!parsed.success) {
      return NextResponse.json(
        { success: false, error: 'Invalid input', details: parsed.error.flatten() },
        { status: 400 }
      )
    }

    const { name, description } = parsed.data

    const existing = await prisma.batch.findUnique({ where: { name } })
    if (existing) {
      return NextResponse.json({ success: false, error: 'Batch already exists' }, { status: 409 })
    }

    const batch = await prisma.batch.create({
      data: {
        name,
        description,
      },
    })

    await logAction(session.id, 'CREATE_BATCH', 'BATCH', batch.id, { name })

    return NextResponse.json({
      success: true,
      data: batch,
      message: 'Batch created successfully',
    })
  } catch (error) {
    if (error instanceof Error && error.message.includes('Forbidden')) {
      return NextResponse.json({ success: false, error: 'Forbidden' }, { status: 403 })
    }
    if (error instanceof Error && error.message === 'Unauthorized') {
      return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 })
    }

    console.error('Create caps batch error:', error)
    return NextResponse.json({ success: false, error: 'Internal server error' }, { status: 500 })
  }
}
