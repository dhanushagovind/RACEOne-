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

    const submissions = await prisma.projectSubmission.findMany({
      where: search
        ? {
            OR: [
              { title: { contains: search } },
              { user: { is: { username: { contains: search } } } },
            ],
          }
        : undefined,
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
          take: 1,
          include: { admin_user: { select: { username: true } } },
        },
      },
      orderBy: { updated_at: 'desc' },
    })

    return NextResponse.json({
      success: true,
      data: submissions.map((submission) => {
        const milestones: any[] = []
        const completedCount = milestones.filter((item) => item.completed).length
        const capstone1Approved = submission.review_status === 'APPROVED'
        const capstone2Unlocked = capstone1Approved
        const capstone2Status = capstone2Unlocked ? submission.report_status || 'NOT_STARTED' : 'LOCKED'
        const publicationStatus = submission.report_status === 'APPROVED' ? 'UNLOCKED' : 'LOCKED'
        const latestComment = submission.review_comments?.[0] || null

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

        return {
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
          latestComment: latestComment
            ? {
                decision: latestComment.decision,
                comment: latestComment.comment,
                adminUsername: latestComment.admin_user?.username || 'Admin',
                createdAt: latestComment.created_at,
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
