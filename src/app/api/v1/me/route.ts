import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import prisma from '@/lib/db'
import { requireAuth } from '@/lib/auth'

export const dynamic = 'force-dynamic'

const updateProfileSchema = z.object({
  name: z.string().max(100).optional(),
  email: z.string().email('Invalid email').max(200).optional().or(z.literal('')),
  phone: z.string().max(20).optional(),
})

// GET /api/users/me - Get current user profile
export async function GET(request: NextRequest) {
  try {
    const session = await requireAuth(request)

    const user = await prisma.user.findUnique({
      where: { id: session.id },
      select: {
        id: true,
        username: true,
        role: true,
        name: true,
        email: true,
        phone: true,
        createdAt: true,
        batch: {
          select: { name: true },
        },
      },
    })

    if (!user) {
      return NextResponse.json({ success: false, error: 'User not found' }, { status: 404 })
    }

    return NextResponse.json({ success: true, data: user })
  } catch (error) {
    if (error instanceof Error && error.message === 'Unauthorized') {
      return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 })
    }
    console.error('Get profile error:', error)
    return NextResponse.json({ success: false, error: 'Internal server error' }, { status: 500 })
  }
}

// PUT /api/users/me - Update current user profile
export async function PUT(request: NextRequest) {
  try {
    const session = await requireAuth(request)

    const body = await request.json()
    const parsed = updateProfileSchema.safeParse(body)
    if (!parsed.success) {
      return NextResponse.json(
        { success: false, error: 'Invalid input', details: parsed.error.flatten() },
        { status: 400 }
      )
    }

    const { name, email, phone } = parsed.data

    const updated = await prisma.user.update({
      where: { id: session.id },
      data: {
        ...(name !== undefined && { name: name || null }),
        ...(email !== undefined && { email: email || null }),
        ...(phone !== undefined && { phone: phone || null }),
      },
      select: {
        id: true,
        username: true,
        role: true,
        name: true,
        email: true,
        phone: true,
      },
    })

    return NextResponse.json({ success: true, data: updated, message: 'Profile updated' })
  } catch (error) {
    if (error instanceof Error && error.message === 'Unauthorized') {
      return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 })
    }
    console.error('Update profile error:', error)
    return NextResponse.json({ success: false, error: 'Internal server error' }, { status: 500 })
  }
}
