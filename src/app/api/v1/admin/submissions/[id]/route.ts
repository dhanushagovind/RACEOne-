import { NextRequest, NextResponse } from 'next/server'
import prisma from '@/lib/db'
import { requireAdmin } from '@/lib/auth'
import { parseMilestones } from '@/lib/capstone-milestones'
import { parseCapstoneAssets } from '@/lib/capstone-workflow'

export const dynamic = 'force-dynamic'

export async function GET(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    await requireAdmin(request)

    const id = Number(params.id)
    if (!Number.isInteger(id)) {
      return NextResponse.json({ success: false, error: 'Invalid submission ID' }, { status: 400 })
    }

    const submission = await prisma.projectSubmission.findUnique({
      where: { id },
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
          include: { adminUser: { select: { username: true } } },
        },
      },
    })

    if (!submission) {
      return NextResponse.json({ success: false, error: 'Submission not found' }, { status: 404 })
    }

    const cap2 = await prisma.projectSubmission.findUnique({
      where: { userId_capstoneLevel: { userId: submission.userId, capstoneLevel: 2 } }
    })

    const milestones: any[] = []
    const completedCount = milestones.filter((item) => item.completed).length
    const capstone1Approved = submission.reviewStatus === 'APPROVED'
    const capstone2Unlocked = capstone1Approved
    const capstone2Status = capstone2Unlocked ? (cap2?.reportStatus || 'NOT_STARTED') : 'LOCKED'
    const publicationStatus = cap2?.reportStatus === 'APPROVED' ? 'UNLOCKED' : 'LOCKED'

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

    return NextResponse.json({
      success: true,
      data: {
        id: submission.id,
        capstoneLevel: submission.capstoneLevel,
        title: submission.title,
        abstract: submission.abstract,
        projectType: submission.projectType,
        raceProjectDomain: submission.raceProjectDomain,
        reviewStatus: submission.reviewStatus,
        capstone1Status: submission.reportStatus || 'NOT_STARTED',
        capstone1Assets: parseCapstoneAssets(submission.reportAssetsJson || '[]'),
        capstone1GithubLink: submission.reportGithubLink || '',
        capstone1LiveLink: submission.reportLiveLink || '',
        capstone1FinalStatus: submission.finalStatus || 'NOT_STARTED',
        capstone1FinalAssets: parseCapstoneAssets(submission.finalAssetsJson || '[]'),
        capstone1FinalGithubLink: submission.finalGithubLink || '',
        capstone1FinalLiveLink: submission.finalLiveLink || '',
        capstone1FinalSubmittedAt: submission.finalSubmittedAt,
        
        capstone2Status: cap2?.reportStatus || 'NOT_STARTED',
        capstone2Comment: cap2?.reportComment || '',
        capstone2SubmittedAt: cap2?.reportSubmittedAt,
        capstone2Assets: parseCapstoneAssets(cap2?.reportAssetsJson || '[]'),
        capstone2GithubLink: cap2?.reportGithubLink || '',
        capstone2LiveLink: cap2?.reportLiveLink || '',
        capstone2FinalStatus: cap2?.finalStatus || 'NOT_STARTED',
        capstone2FinalComment: cap2?.finalComment || '',
        capstone2FinalSubmittedAt: cap2?.finalSubmittedAt,
        capstone2FinalAssets: parseCapstoneAssets(cap2?.finalAssetsJson || '[]'),
        capstone2FinalGithubLink: cap2?.finalGithubLink || '',
        capstone2FinalLiveLink: cap2?.finalLiveLink || '',
        mentor: {
          name: submission.mentorName || '',
          phone: submission.mentorPhone || '',
          linkedin: submission.mentorLinkedin || '',
          team: submission.mentorTeam || '',
        },
        proposalAssets: parseCapstoneAssets(submission.proposalAssetsJson),
        tags: submission.tagsJson ? JSON.parse(submission.tagsJson) : [],
        keywords: submission.keywordsJson ? JSON.parse(submission.keywordsJson) : [],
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
        reviewComments: submission.reviewComments.map((comment) => ({
          id: comment.id,
          decision: comment.decision,
          comment: comment.comment,
          adminUsername: comment.adminUser?.username || 'Admin',
          createdAt: comment.createdAt,
        })),
      },
    })
  } catch (error) {
    if (error instanceof Error && error.message.includes('Forbidden')) {
      return NextResponse.json({ success: false, error: 'Forbidden' }, { status: 403 })
    }
    if (error instanceof Error && error.message === 'Unauthorized') {
      return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 })
    }
    console.error('Get capstone submission detail error:', error)
    return NextResponse.json({ success: false, error: 'Internal server error' }, { status: 500 })
  }
}
