import { NextResponse } from 'next/server'
import prisma from '@/lib/db'
import { requireAuth } from '@/lib/auth'

export const dynamic = 'force-dynamic'

export async function GET() {
  try {
    const session = await requireAuth()
    const projects = await prisma.projectSubmission.findMany({
      where: { user_id: session.id },
      include: {
        review_comments: { orderBy: { created_at: 'desc' }, include: { admin_user: { select: { username: true } } } }
      },
      orderBy: { capstone_level: 'asc' }
    })
    const publication = await prisma.publication.findUnique({
      where: { user_id: session.id }
    })
    return NextResponse.json({ success: true, data: { projects, publication } })
  } catch (e) {
    return NextResponse.json({ success: false, error: 'Failed' }, { status: 500 })
  }
}
