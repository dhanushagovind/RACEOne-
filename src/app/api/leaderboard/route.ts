import { NextResponse } from 'next/server'
import prisma from '@/lib/db'

export const dynamic = 'force-dynamic'

export async function GET() {
  try {
    const users = await prisma.user.findMany({
      where: { role: 'STUDENT' },
      include: {
        batch: true,
        capstone_projects: true,
        publication: true,
      },
      orderBy: [
        { batch: { name: 'asc' } },
        { username: 'asc' },
      ],
    })

    const leaderboard = users.map((user) => {
      const cap1 = user.capstone_projects.find((p) => p.capstone_level === 1)
      const cap2 = user.capstone_projects.find((p) => p.capstone_level === 2)
      const pub = user.publication

      const getStatusInfo = (cap: any) => {
        if (!cap) return { text: 'Not Started', color: 'gray' }
        if (cap.review_status === 'PENDING') return { text: 'Pending Proposal', color: 'yellow' }
        if (cap.review_status === 'REJECTED') return { text: 'Proposal Rejected', color: 'red' }
        if (!cap.mentor_name) return { text: 'Pending Mentor', color: 'blue' }
        if (!cap.viva_scheduled_at) return { text: 'Pending Viva', color: 'purple' }
        return { text: 'Completed', color: 'green' }
      }

      const getPubInfo = (pub: any) => {
        if (!pub) return { text: 'Not Started', color: 'gray' }
        if (pub.status === 'DRAFT') return { text: 'Drafting', color: 'yellow' }
        if (pub.status === 'SUBMITTED') return { text: 'Pending Review', color: 'blue' }
        if (pub.status === 'APPROVED' || pub.status === 'PUBLISHED') return { text: 'Published', color: 'green' }
        return { text: pub.status, color: 'gray' }
      }

      return {
        id: user.id,
        username: user.username,
        batchName: user.batch?.name || '-',
        cap1: getStatusInfo(cap1),
        cap2: getStatusInfo(cap2),
        publication: getPubInfo(pub),
      }
    })

    return NextResponse.json({ success: true, data: leaderboard })
  } catch (error) {
    console.error('Leaderboard error:', error)
    return NextResponse.json({ success: false, error: 'Internal Server Error' }, { status: 500 })
  }
}
