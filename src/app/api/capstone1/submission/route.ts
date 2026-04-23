import { NextResponse } from 'next/server'
import { mkdir, writeFile } from 'fs/promises'
import path from 'path'
import prisma from '@/lib/db'
import { requireAuth } from '@/lib/auth'
import { logAction } from '@/lib/audit'
import { getCuratedProjectByTitle, RACE_DOMAINS } from '@/lib/curated-projects'
import { DEFAULT_CAPSTONE_1_MILESTONES, parseMilestones } from '@/lib/capstone-milestones'

export const dynamic = 'force-dynamic'
export const runtime = 'nodejs'

const PROJECT_TYPES = new Set(['SPONSORED', 'RACE', 'OTHERS'])
const RACE_DOMAIN_SET = new Set(RACE_DOMAINS)

function parseCsvLike(value: string): string[] {
  return value
    .split(',')
    .map((part) => part.trim())
    .filter(Boolean)
}

async function saveDocument(file: File, userId: number): Promise<{
  documentPath: string
  documentName: string
  documentSize: number
}> {
  const bytes = await file.arrayBuffer()
  const buffer = Buffer.from(bytes)
  const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, '_')
  const timestamp = Date.now()

  const relativeDir = path.join('uploads', 'capstone', String(userId))
  const absoluteDir = path.join(process.cwd(), relativeDir)
  await mkdir(absoluteDir, { recursive: true })

  const fileName = `${timestamp}-${safeName}`
  const absolutePath = path.join(absoluteDir, fileName)
  await writeFile(absolutePath, buffer)

  return {
    documentPath: path.join(relativeDir, fileName),
    documentName: file.name,
    documentSize: file.size,
  }
}

export async function GET() {
  try {
    const session = await requireAuth()

    const submission = (await prisma.capstoneSubmission.findUnique(({
      where: { user_id: session.id },
      include: {
        review_comments: {
          orderBy: { created_at: 'desc' },
          take: 5,
          include: {
            admin_user: {
              select: { username: true },
            },
          },
        },
      },
    } as any))) as any

    if (!submission) {
      return NextResponse.json({
        success: true,
        data: null,
      })
    }

    return NextResponse.json({
      success: true,
      data: {
        projectType: submission.project_type,
        raceProjectDomain: submission.race_project_domain,
        raceProjectTitle: submission.project_type === 'RACE' ? submission.title : null,
        milestones: parseMilestones(submission.milestones_json),
        reviewStatus: submission.review_status || 'PENDING',
        reviewComments: (submission.review_comments || []).map((item: any) => ({
          id: item.id,
          decision: item.decision,
          comment: item.comment,
          createdAt: item.created_at,
          adminUsername: item.admin_user?.username || 'Admin',
        })),
        sponsorName: submission.sponsor_name,
        sponsorContact: submission.sponsor_contact,
        sponsorReference: submission.sponsor_reference,
        title: submission.title,
        abstract: submission.abstract,
        tags: submission.tags_json ? JSON.parse(submission.tags_json) : [],
        keywords: submission.keywords_json ? JSON.parse(submission.keywords_json) : [],
        documentName: submission.document_name,
        documentSize: submission.document_size,
        updatedAt: submission.updated_at,
      },
    })
  } catch (error) {
    if (error instanceof Error && error.message === 'Unauthorized') {
      return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 })
    }

    console.error('Get capstone submission error:', error)
    return NextResponse.json({ success: false, error: 'Internal server error' }, { status: 500 })
  }
}

export async function POST(request: Request) {
  try {
    const session = await requireAuth()
    const formData = await request.formData()

    const projectType = String(formData.get('projectType') || '').toUpperCase()
    const raceProjectDomain = String(formData.get('raceProjectDomain') || '').trim()
    const raceProjectTitle = String(formData.get('raceProjectTitle') || '').trim()
    const title = String(formData.get('title') || '').trim()
    const abstract = String(formData.get('abstract') || '').trim()
    const tagsRaw = String(formData.get('tags') || '')
    const keywordsRaw = String(formData.get('keywords') || '')

    const sponsorName = String(formData.get('sponsorName') || '').trim()
    const sponsorContact = String(formData.get('sponsorContact') || '').trim()
    const sponsorReference = String(formData.get('sponsorReference') || '').trim()

    if (!PROJECT_TYPES.has(projectType)) {
      return NextResponse.json({ success: false, error: 'Invalid project type' }, { status: 400 })
    }

    const existing = (await prisma.capstoneSubmission.findUnique({
      where: { user_id: session.id },
    })) as any

    if (existing && ['PENDING', 'APPROVED'].includes(existing.review_status || 'PENDING')) {
      return NextResponse.json(
        {
          success: false,
          error: 'Submission is locked while under review. Wait for admin decision.',
        },
        { status: 409 }
      )
    }

    if (projectType !== 'RACE' && !title) {
      return NextResponse.json({ success: false, error: 'Title is required' }, { status: 400 })
    }

    if (projectType !== 'RACE' && !abstract) {
      return NextResponse.json({ success: false, error: 'Abstract is required' }, { status: 400 })
    }

    if (projectType === 'SPONSORED' && !sponsorName) {
      return NextResponse.json(
        { success: false, error: 'Sponsor name is required for sponsored projects' },
        { status: 400 }
      )
    }

    if (projectType === 'RACE' && !RACE_DOMAIN_SET.has(raceProjectDomain as (typeof RACE_DOMAINS)[number])) {
      return NextResponse.json(
        { success: false, error: 'Please select a valid RACE project domain' },
        { status: 400 }
      )
    }

    let curatedRaceProject:
      | { title: string; abstract: string; tags: string[]; keywords: string[] }
      | null = null

    if (projectType === 'RACE') {
      const dbProject = await prisma.curatedRaceProject.findFirst({
        where: {
          domain: raceProjectDomain,
          title: raceProjectTitle,
          is_active: true,
        },
      })

      if (dbProject) {
        curatedRaceProject = {
          title: dbProject.title,
          abstract: dbProject.abstract,
          tags: dbProject.tags_json ? JSON.parse(dbProject.tags_json) : [],
          keywords: dbProject.keywords_json ? JSON.parse(dbProject.keywords_json) : [],
        }
      } else {
        // Fallback for older deployments where DB projects are not seeded yet.
        curatedRaceProject = getCuratedProjectByTitle(raceProjectDomain, raceProjectTitle)
      }
    }
    if (projectType === 'RACE' && !curatedRaceProject) {
      return NextResponse.json(
        { success: false, error: 'Please select a valid curated project from the list' },
        { status: 400 }
      )
    }

    const finalTitle = projectType === 'RACE' && curatedRaceProject ? curatedRaceProject.title : title
    const finalAbstract = projectType === 'RACE' && curatedRaceProject ? curatedRaceProject.abstract : abstract
    const tags =
      projectType === 'RACE' && curatedRaceProject ? curatedRaceProject.tags : parseCsvLike(tagsRaw)
    const keywords =
      projectType === 'RACE' && curatedRaceProject ? curatedRaceProject.keywords : parseCsvLike(keywordsRaw)

    const uploaded = formData.get('document')
    let documentData: { documentPath?: string; documentName?: string; documentSize?: number } = {}

    if (projectType !== 'RACE' && uploaded && uploaded instanceof File && uploaded.size > 0) {
      const maxBytes = 15 * 1024 * 1024
      if (uploaded.size > maxBytes) {
        return NextResponse.json(
          { success: false, error: 'File too large. Max size is 15MB.' },
          { status: 400 }
        )
      }

      const saved = await saveDocument(uploaded, session.id)
      documentData = {
        documentPath: saved.documentPath,
        documentName: saved.documentName,
        documentSize: saved.documentSize,
      }
    }

    const existingMilestones = existing
      ? parseMilestones(existing.milestones_json)
      : DEFAULT_CAPSTONE_1_MILESTONES

    const submission = await prisma.capstoneSubmission.upsert({
      where: { user_id: session.id },
      create: {
        user_id: session.id,
        project_type: projectType,
        race_project_domain: projectType === 'RACE' ? raceProjectDomain : null,
        review_status: 'PENDING',
        reviewed_at: null,
        reviewed_by_user_id: null,
        milestones_json: JSON.stringify(existingMilestones),
        sponsor_name: sponsorName || null,
        sponsor_contact: sponsorContact || null,
        sponsor_reference: sponsorReference || null,
        title: finalTitle,
        abstract: finalAbstract,
        tags_json: JSON.stringify(tags),
        keywords_json: JSON.stringify(keywords),
        document_path: projectType === 'RACE' ? null : documentData.documentPath || null,
        document_name: projectType === 'RACE' ? null : documentData.documentName || null,
        document_size: projectType === 'RACE' ? null : documentData.documentSize || null,
      } as any,
      update: {
        project_type: projectType,
        race_project_domain: projectType === 'RACE' ? raceProjectDomain : null,
        review_status: 'PENDING',
        reviewed_at: null,
        reviewed_by_user_id: null,
        milestones_json: JSON.stringify(existingMilestones),
        sponsor_name: sponsorName || null,
        sponsor_contact: sponsorContact || null,
        sponsor_reference: sponsorReference || null,
        title: finalTitle,
        abstract: finalAbstract,
        tags_json: JSON.stringify(tags),
        keywords_json: JSON.stringify(keywords),
        ...(projectType === 'RACE'
          ? {
              document_path: null,
              document_name: null,
              document_size: null,
            }
          : documentData.documentPath
            ? {
                document_path: documentData.documentPath,
                document_name: documentData.documentName || null,
                document_size: documentData.documentSize || null,
              }
            : {}),
      } as any,
    })

    await logAction(session.id, existing ? 'UPDATE_CAPSTONE_1' : 'CREATE_CAPSTONE_1', 'CAPSTONE_SUBMISSION', submission.id, {
      projectType,
      hasDocument:
        projectType === 'RACE' ? false : Boolean(documentData.documentPath || existing?.document_path),
      tagsCount: tags.length,
      keywordsCount: keywords.length,
    })

    return NextResponse.json({
      success: true,
      data: {
        id: submission.id,
        updatedAt: submission.updated_at,
        milestones: existingMilestones,
      },
      message: existing
        ? 'CAPSTONE 1 resubmitted for review'
        : 'CAPSTONE 1 submitted for review',
    })
  } catch (error) {
    if (error instanceof Error && error.message === 'Unauthorized') {
      return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 })
    }

    console.error('Save capstone submission error:', error)
    return NextResponse.json({ success: false, error: 'Internal server error' }, { status: 500 })
  }
}
