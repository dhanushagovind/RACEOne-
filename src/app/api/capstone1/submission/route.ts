import { NextResponse } from 'next/server'
import { mkdir, writeFile } from 'fs/promises'
import path from 'path'
import prisma from '@/lib/db'
import { requireAuth } from '@/lib/auth'
import { logAction } from '@/lib/audit'
import { getCuratedProjectByTitle, RACE_DOMAINS } from '@/lib/curated-projects'
import { DEFAULT_CAPSTONE_1_MILESTONES, parseMilestones } from '@/lib/capstone-milestones'
import { parseCapstoneAssets, type CapstoneAsset, validateAssetFile } from '@/lib/capstone-workflow'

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

async function saveFile(
  file: File,
  userId: number,
  folder: 'capstone1' | 'capstone2'
): Promise<{ path: string; name: string; size: number }> {
  const bytes = await file.arrayBuffer()
  const buffer = Buffer.from(bytes)
  const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, '_')
  const timestamp = Date.now()

  const relativeDir = path.join('uploads', 'capstone', String(userId), folder)
  const absoluteDir = path.join(process.cwd(), relativeDir)
  await mkdir(absoluteDir, { recursive: true })

  const fileName = `${timestamp}-${safeName}`
  const absolutePath = path.join(absoluteDir, fileName)
  await writeFile(absolutePath, buffer)

  return {
    path: path.join(relativeDir, fileName),
    name: file.name,
    size: file.size,
  }
}

function buildPipeline(submission: any) {
  const milestones: any[] = []
  const cap1Approved = submission.review_status === 'APPROVED'
  const cap2Unlocked = cap1Approved
  const publicationUnlocked = cap1Approved

  return {
    capstone1: cap1Approved ? 'APPROVED' : submission.review_status,
    capstone2: cap2Unlocked ? submission.report_status || 'NOT_STARTED' : 'LOCKED',
    publication: publicationUnlocked ? 'UNLOCKED' : 'LOCKED',
    capstone2Unlocked: cap2Unlocked,
    publicationUnlocked,
    milestones,
  }
}

export async function GET(request: Request) {
  try {
    const session = await requireAuth()

    const level = Number(new URL(request.url).searchParams.get("level") || 1);
    const cap1 = await prisma.projectSubmission.findUnique({ where: { user_id_capstone_level: { user_id: session.id, capstone_level: 1 } } });
    const cap1Approved = cap1?.review_status === "APPROVED";

    const submission = await prisma.projectSubmission.findUnique({
      where: { user_id_capstone_level: { user_id: session.id, capstone_level: level } },
      include: {
        review_comments: {
          orderBy: { created_at: 'desc' },
          take: 10,
          include: {
            admin_user: {
              select: { username: true },
            },
          },
        },
      },
    })

    if (!submission) {
      return NextResponse.json({
        success: true,
        data: null,
      })
    }

    const pipeline = buildPipeline(submission)

    return NextResponse.json({
      success: true,
      data: {
        projectType: submission.project_type,
        raceProjectDomain: submission.race_project_domain,
        raceProjectTitle: submission.project_type === 'RACE' ? submission.title : null,
        milestones: pipeline.milestones,
        reviewStatus: submission.review_status || 'PENDING',
        reviewComments: (submission.review_comments || []).map((item) => ({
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
        proposalAssets: parseCapstoneAssets(submission.proposal_assets_json),
        capstone2Status: submission.report_status || 'NOT_STARTED',
        capstone2Comment: submission.report_comment || '',
        capstone2GithubLink: submission.report_github_link || '',
        capstone2LiveLink: submission.report_live_link || '',
        capstone2Assets: parseCapstoneAssets(submission.report_assets_json),
        capstone2SubmittedAt: submission.report_submitted_at,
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
        currentPhase: submission.current_phase || "CAPSTONE_1",
        cap1Approved,
        pipeline,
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

async function handleCapstone2Submission(session: { id: number }, formData: FormData) {
  const existing = await prisma.projectSubmission.findUnique({
    where: { user_id_capstone_level: { user_id: session.id, capstone_level: 1 } },
  })

  if (!existing) {
    return NextResponse.json({ success: false, error: 'Submit CAPSTONE 1 first.' }, { status: 400 })
  }

  const cap2Unlocked = existing.review_status === 'APPROVED'
  if (!cap2Unlocked) {
    return NextResponse.json(
      { success: false, error: 'CAPSTONE 2 is locked. CAPSTONE 1 must be approved first.' },
      { status: 409 }
    )
  }

  if (!existing.mentor_name?.trim()) {
    return NextResponse.json(
      { success: false, error: 'Mentor is not assigned yet. Wait for admin assignment before CAPSTONE 2 upload.' },
      { status: 409 }
    )
  }

  const githubLink = String(formData.get('capstone2GithubLink') || '').trim()
  const liveLink = String(formData.get('capstone2LiveLink') || '').trim()
  const assetsIncoming = formData.getAll('capstone2Assets').filter((item) => item instanceof File) as File[]

  if (!githubLink && !liveLink && assetsIncoming.length === 0) {
    return NextResponse.json(
      { success: false, error: 'Upload at least one file or add GitHub/live project link.' },
      { status: 400 }
    )
  }

  const existingAssets = parseCapstoneAssets(existing.report_assets_json)
  const nextAssets: CapstoneAsset[] = [...existingAssets]

  for (const file of assetsIncoming) {
    if (file.size === 0) continue
    const validation = validateAssetFile(file)
    if (!validation.ok) {
      return NextResponse.json({ success: false, error: validation.error }, { status: 400 })
    }

    const saved = await saveFile(file, session.id, 'capstone2')
    nextAssets.push({
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
      phase: 'CAPSTONE_2',
      kind: validation.kind,
      name: saved.name,
      path: saved.path,
      size: saved.size,
      uploadedAt: new Date().toISOString(),
    })
  }

  const submission = await prisma.projectSubmission.update({
    where: { id: existing.id },
    data: {
      current_phase: 'CAPSTONE_2',
      report_assets_json: JSON.stringify(nextAssets),
      report_github_link: githubLink || null,
      report_live_link: liveLink || null,
      report_status: 'SUBMITTED',
      report_comment: null,
      report_submitted_at: new Date(),
    },
  })

  await logAction(session.id, 'SUBMIT_CAPSTONE_2', 'CAPSTONE_SUBMISSION', submission.id, {
    assets: nextAssets.length,
    hasGithubLink: Boolean(githubLink),
    hasLiveLink: Boolean(liveLink),
  })

  return NextResponse.json({
    success: true,
    data: {
      id: submission.id,
      capstone2Status: submission.report_status,
      capstone2Assets: nextAssets,
      capstone2GithubLink: submission.report_github_link,
      capstone2LiveLink: submission.report_live_link,
      capstone2SubmittedAt: submission.report_submitted_at,
    },
    message: 'CAPSTONE 2 report submitted for admin review',
  })
}

export async function POST(request: Request) {
  try {
    const session = await requireAuth()
    const formData = await request.formData()
    const phase = String(formData.get('phase') || 'CAPSTONE_1').toUpperCase()

    if (phase === 'CAPSTONE_2') {
      return handleCapstone2Submission(session, formData)
    }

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

    const existing = await prisma.projectSubmission.findUnique({
      where: { user_id_capstone_level: { user_id: session.id, capstone_level: 1 } },
    })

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
    const tags = projectType === 'RACE' && curatedRaceProject ? curatedRaceProject.tags : parseCsvLike(tagsRaw)
    const keywords =
      projectType === 'RACE' && curatedRaceProject ? curatedRaceProject.keywords : parseCsvLike(keywordsRaw)

    const proposalAssetsRaw = formData.getAll('proposalAssets').filter(item => item instanceof File) as File[]
    const nextProposalAssets: any[] = []

    if (projectType !== 'RACE' && proposalAssetsRaw.length > 0) {
      for (const file of proposalAssetsRaw) {
        if (file.size === 0) continue
        if (file.size > 15 * 1024 * 1024) {
          return NextResponse.json({ success: false, error: 'A file is too large. Max size is 15MB.' }, { status: 400 })
        }
        const validation = validateAssetFile(file)
        if (!validation.ok) {
          return NextResponse.json({ success: false, error: validation.error }, { status: 400 })
        }
        const saved = await saveFile(file, session.id, 'capstone1')
        nextProposalAssets.push({
          id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
          phase: 'CAPSTONE_1',
          kind: validation.kind,
          name: saved.name,
          path: saved.path,
          size: saved.size,
          uploadedAt: new Date().toISOString(),
        })
      }
    }

    const existingMilestones: any[] = []

    const submission = await prisma.projectSubmission.upsert({
      where: { user_id_capstone_level: { user_id: session.id, capstone_level: 1 } },
      create: {
        user_id: session.id,
        current_phase: 'CAPSTONE_1',
        project_type: projectType,
        race_project_domain: projectType === 'RACE' ? raceProjectDomain : null,
        review_status: 'PENDING',
        reviewed_at: null,
        reviewed_by_user_id: null,
        
        report_status: existing?.report_status || 'NOT_STARTED',
        sponsor_name: sponsorName || null,
        sponsor_contact: sponsorContact || null,
        sponsor_reference: sponsorReference || null,
        title: finalTitle,
        abstract: finalAbstract,
        tags_json: JSON.stringify(tags),
        keywords_json: JSON.stringify(keywords),
        proposal_assets_json: projectType === 'RACE' ? null : JSON.stringify(nextProposalAssets),
      },
      update: {
        current_phase: 'CAPSTONE_1',
        project_type: projectType,
        race_project_domain: projectType === 'RACE' ? raceProjectDomain : null,
        review_status: 'PENDING',
        reviewed_at: null,
        reviewed_by_user_id: null,
        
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
          : nextProposalAssets.length > 0
            ? {
                proposal_assets_json: JSON.stringify(nextProposalAssets)
              }
            : {}),
      },
    })

    await logAction(session.id, existing ? 'UPDATE_CAPSTONE_1' : 'CREATE_CAPSTONE_1', 'CAPSTONE_SUBMISSION', submission.id, {
      projectType,
      hasDocument: projectType === 'RACE' ? false : nextProposalAssets.length > 0 || Boolean(existing?.proposal_assets_json),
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
      message: existing ? 'CAPSTONE 1 resubmitted for review' : 'CAPSTONE 1 submitted for review',
    })
  } catch (error) {
    if (error instanceof Error && error.message === 'Unauthorized') {
      return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 })
    }

    console.error('Save capstone submission error:', error)
    return NextResponse.json({ success: false, error: 'Internal server error' }, { status: 500 })
  }
}
