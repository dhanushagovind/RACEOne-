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
        review_comments: {
          orderBy: { created_at: 'desc' },
          include: { admin_user: { select: { username: true } } },
        },
      },
    })

    if (!submission) {
      return NextResponse.json({ success: false, error: 'Submission not found' }, { status: 404 })
    }

    const milestones: any[] = []
    const completedCount = milestones.filter((item) => item.completed).length
    const capstone1Approved = submission.review_status === 'APPROVED'
    const capstone2Unlocked = capstone1Approved
    const capstone2Status = capstone2Unlocked ? submission.report_status || 'NOT_STARTED' : 'LOCKED'
    const publicationStatus = capstone1Approved ? 'UNLOCKED' : 'LOCKED'

    let currentStage = 'CAPSTONE 1 - Pending Review'
    if (!capstone1Approved) {
      if (submission.review_status === 'CHANGES_REQUESTED') currentStage = 'CAPSTONE 1 - Changes Requested'
      if (submission.review_status === 'REJECTED') currentStage = 'CAPSTONE 1 - Rework Required'
    } else if (!submission.mentor_name) {
      currentStage = 'CAPSTONE 2 - Mentor Assignment Pending'
    } else if (submission.report_status === 'SUBMITTED') {
      currentStage = 'CAPSTONE 2 - Report Under Review'
    } else if (submission.report_status === 'CHANGES_REQUESTED') {
      currentStage = 'CAPSTONE 2 - Changes Requested'
    } else if (submission.report_status === 'APPROVED' && submission.viva_scheduled_at) {
      currentStage = 'Viva Scheduled'
    } else if (submission.report_status === 'APPROVED') {
      currentStage = 'CAPSTONE 2 - Approved'
    } else {
      currentStage = 'CAPSTONE 2 - Ready'
    }

    return NextResponse.json({
      success: true,
      data: {
        id: submission.id,
        capstoneLevel: submission.capstone_level,
        title: submission.title,
        abstract: submission.abstract,
        projectType: submission.project_type,
        raceProjectDomain: submission.race_project_domain,
        reviewStatus: submission.review_status,
        capstone2Status: submission.report_status || 'NOT_STARTED',
        capstone2Comment: submission.report_comment || '',
        capstone2SubmittedAt: submission.report_submitted_at,
        capstone2Assets: parseCapstoneAssets(submission.report_assets_json),
        capstone2GithubLink: submission.report_github_link || '',
        capstone2LiveLink: submission.report_live_link || '',
        mentor: {
          name: submission.mentor_name || '',
          phone: submission.mentor_phone || '',
          linkedin: submission.mentor_linkedin || '',
          team: submission.mentor_team || '',
        },
        proposalAssets: parseCapstoneAssets(submission.proposal_assets_json),
        tags: submission.tags_json ? JSON.parse(submission.tags_json) : [],
        keywords: submission.keywords_json ? JSON.parse(submission.keywords_json) : [],
        viva: {
          scheduledAt: submission.viva_scheduled_at,
          notes: submission.viva_notes || '',
        },
        currentPhase: submission.current_phase || 'CAPSTONE_1',
        updatedAt: submission.updated_at,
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
          capstone1: capstone1Approved ? 'APPROVED' : submission.review_status,
          capstone2: capstone2Status,
          publication: publicationStatus,
        },
        reviewComments: submission.review_comments.map((comment) => ({
          id: comment.id,
          decision: comment.decision,
          comment: comment.comment,
          adminUsername: comment.admin_user?.username || 'Admin',
          createdAt: comment.created_at,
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
