import { NextRequest, NextResponse } from 'next/server'
import prisma from '@/lib/db'
import { requireAdmin } from '@/lib/auth'
import { parseMilestones } from '@/lib/capstone-milestones'

export const dynamic = 'force-dynamic'

export async function GET(request: NextRequest) {
  try {
    await requireAdmin(request)

    const search = new URL(request.url).searchParams.get('search')?.trim() || ''

    const submissions = (await prisma.capstoneSubmission.findMany(({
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
    } as any))) as any[]

    return NextResponse.json({
      success: true,
      data: submissions.map((submission) => {
        const milestones = parseMilestones(submission.milestones_json)
        const completedCount = milestones.filter((item) => item.completed).length
        const allMilestonesComplete = milestones.length > 0 && completedCount === milestones.length
        const isCapstone1Approved = submission.review_status === 'APPROVED'
        const latestComment = submission.review_comments?.[0] || null

        let currentStage = 'CAPSTONE 1 - Pending Review'
        if (submission.review_status === 'CHANGES_REQUESTED') {
          currentStage = 'CAPSTONE 1 - Changes Requested'
        } else if (submission.review_status === 'REJECTED') {
          currentStage = 'CAPSTONE 1 - Rework Required'
        } else if (submission.review_status === 'APPROVED' && !allMilestonesComplete) {
          currentStage = 'CAPSTONE 1 - Approved (Milestones Pending)'
        } else if (submission.review_status === 'APPROVED' && allMilestonesComplete) {
          currentStage = 'CAPSTONE 2 - Ready'
        }

        return {
          id: submission.id,
          title: submission.title,
          abstract: submission.abstract,
          projectType: submission.project_type,
          raceProjectDomain: submission.race_project_domain,
          reviewStatus: submission.review_status,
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
            capstone1: isCapstone1Approved
              ? allMilestonesComplete
                ? 'COMPLETED'
                : 'APPROVED_PENDING_MILESTONES'
              : submission.review_status,
            capstone2: isCapstone1Approved && allMilestonesComplete ? 'READY' : 'LOCKED',
            publication: isCapstone1Approved && allMilestonesComplete ? 'WAITING_FOR_CAPSTONE_2' : 'LOCKED',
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
