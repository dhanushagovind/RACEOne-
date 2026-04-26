import { NextResponse } from 'next/server'
import prisma from '@/lib/db'
import { requireAuth } from '@/lib/auth'

export const dynamic = 'force-dynamic'

export async function GET() {
  try {
    const session = await requireAuth()
    const projects = await prisma.projectSubmission.findMany({
      where: { userId: session.id },
      include: {
        reviewComments: { orderBy: { createdAt: 'desc' }, include: { adminUser: { select: { username: true } } } }
      },
      orderBy: { capstoneLevel: 'asc' }
    })
    const publication = await prisma.publication.findUnique({
      where: { userId: session.id }
    })
    return NextResponse.json({ success: true, data: { projects, publication } })
  } catch (e) {
    return NextResponse.json({ success: false, error: 'Failed' }, { status: 500 })
  }
}
