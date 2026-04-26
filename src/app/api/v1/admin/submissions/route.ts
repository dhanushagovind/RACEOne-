import { NextRequest, NextResponse } from 'next/server'
import prisma from '@/lib/db'
import { requireAdmin } from '@/lib/auth'
import { parseMilestones } from '@/lib/capstone-milestones'
import { parseCapstoneAssets } from '@/lib/capstone-workflow'

export const dynamic = 'force-dynamic'

export async function GET(request: NextRequest) {
  try {
    await requireAdmin(request)

    const search = new URL(request.url).searchParams.get('search')?.trim() || ''

    const cap1Submissions = await prisma.projectSubmission.findMany({
      where: {
        capstoneLevel: 1,
        ...(search
          ? {
              OR: [
                { title: { contains: search } },
                { user: { is: { username: { contains: search } } } },
              ],
            }
          : {}),
      },
      include: {
        user: {
          select: {
            id: true,
            username: true,
            batch: { select: { id: true, name: true } },
          },
        },
        reviewComments: {
          orderBy: { createdAt: 'desc' },
          take: 1,
          include: { adminUser: { select: { username: true } } },
        },
      },
      orderBy: { updatedAt: 'desc' },
    })

    const userIds = cap1Submissions.map(s => s.userId)
    const cap2Submissions = await prisma.projectSubmission.findMany({
      where: {
        capstoneLevel: 2,
        userId: { in: userIds }
      }
    })

    const cap2Map = new Map(cap2Submissions.map(s => [s.userId, s]))

    return NextResponse.json({
      success: true,
      data: cap1Submissions.map((submission) => {
        const cap2 = cap2Map.get(submission.userId)

        const milestones: any[] = []
        const completedCount = milestones.filter((item) => item.completed).length
        const capstone1Approved = submission.reviewStatus === 'APPROVED'
        const capstone2Unlocked = capstone1Approved
        const capstone2Status = capstone2Unlocked ? (cap2?.reportStatus || 'NOT_STARTED') : 'LOCKED'
        const publicationStatus = cap2?.reportStatus === 'APPROVED' ? 'UNLOCKED' : 'LOCKED'
        const latestComment = submission.reviewComments?.[0] || null

        let currentStage = 'CAPSTONE 1 - Pending Review'
        if (!capstone1Approved) {
          if (submission.reviewStatus === 'CHANGES_REQUESTED') currentStage = 'CAPSTONE 1 - Changes Requested'
          if (submission.reviewStatus === 'REJECTED') currentStage = 'CAPSTONE 1 - Rework Required'
        } else if (!submission.mentorName) {
          currentStage = 'CAPSTONE 2 - Mentor Assignment Pending'
        } else if (cap2?.reportStatus === 'SUBMITTED') {
          currentStage = 'CAPSTONE 2 - Report Under Review'
        } else if (cap2?.reportStatus === 'CHANGES_REQUESTED') {
          currentStage = 'CAPSTONE 2 - Changes Requested'
        } else if (cap2?.reportStatus === 'APPROVED' && cap2?.vivaScheduledAt) {
          currentStage = 'Viva Scheduled'
        } else if (cap2?.reportStatus === 'APPROVED') {
          currentStage = 'CAPSTONE 2 - Approved'
        } else {
          currentStage = 'CAPSTONE 2 - Ready'
        }

        return {
          id: submission.id,
          capstoneLevel: submission.capstoneLevel,
          title: submission.title,
          abstract: submission.abstract,
          projectType: submission.projectType,
          raceProjectDomain: submission.raceProjectDomain,
          reviewStatus: submission.reviewStatus,
          capstone2Status: cap2?.reportStatus || 'NOT_STARTED',
          capstone2Comment: cap2?.reportComment || '',
          capstone2SubmittedAt: cap2?.reportSubmittedAt,
          capstone2Assets: parseCapstoneAssets(cap2?.reportAssetsJson || '[]'),
          capstone2GithubLink: cap2?.reportGithubLink || '',
          capstone2LiveLink: cap2?.reportLiveLink || '',
          mentor: {
            name: submission.mentorName || '',
            phone: submission.mentorPhone || '',
            linkedin: submission.mentorLinkedin || '',
            team: submission.mentorTeam || '',
          },
          viva: {
            scheduledAt: cap2?.vivaScheduledAt || submission.vivaScheduledAt,
            notes: cap2?.vivaNotes || submission.vivaNotes || '',
          },
          currentPhase: cap2 ? cap2.currentPhase : (submission.currentPhase || 'CAPSTONE_1'),
          updatedAt: cap2 ? cap2.updatedAt : submission.updatedAt,
          milestones,
          user: {
            id: submission.user.id,
            username: submission.user.username,
            batchName: submission.user.batch?.name || null,
          },
          milestoneProgress: {
            completed: completedCount,
            total: milestones.length,
          },
          pipeline: {
            currentStage,
            capstone1: capstone1Approved ? 'APPROVED' : submission.reviewStatus,
            capstone2: capstone2Status,
            publication: publicationStatus,
          },
          latestComment: latestComment
            ? {
                decision: latestComment.decision,
                comment: latestComment.comment,
                adminUsername: latestComment.adminUser?.username || 'Admin',
                createdAt: latestComment.createdAt,
              }
            : null,
        }
      }),
    })
  } catch (error) {
    if (error instanceof Error && error.message.includes('Forbidden')) {
      return NextResponse.json({ success: false, error: 'Forbidden' }, { status: 403 })
    }
    if (error instanceof Error && error.message === 'Unauthorized') {
      return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 })
    }

    console.error('List capstone submissions error:', error)
    return NextResponse.json({ success: false, error: 'Internal server error' }, { status: 500 })
  }
}
