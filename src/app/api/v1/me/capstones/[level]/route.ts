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

// buildPipeline is computed inline in the GET handler using both cap1 + cap2 records.

export async function GET(request: Request, { params }: { params: { level: string } }) {
  try {
    const session = await requireAuth()

    const level = Number(params.level) || 1

    const cap1 = await prisma.projectSubmission.findUnique({
      where: { userId_capstoneLevel: { userId: session.id, capstoneLevel: 1 } },
      include: {
        reviewComments: {
          orderBy: { createdAt: 'desc' },
          take: 10,
          include: { adminUser: { select: { username: true } } },
        },
      },
    })

    const cap2 = await prisma.projectSubmission.findUnique({
      where: { userId_capstoneLevel: { userId: session.id, capstoneLevel: 2 } },
    })

    const targetSubmission = level === 1 ? cap1 : cap2 || cap1

    if (!targetSubmission) {
      return NextResponse.json({ success: true, data: null })
    }

    const cap1ProposalApproved = cap1?.reviewStatus === 'APPROVED'
    const cap1Completed = cap1?.finalStatus === 'APPROVED'
    const cap2Unlocked = cap1Completed
    const publicationUnlocked = cap2?.reportStatus === 'APPROVED'

    const pipeline = {
      capstone1: cap1ProposalApproved ? (cap1Completed ? 'COMPLETED' : cap1?.reportStatus || 'PROPOSAL_APPROVED') : cap1?.reviewStatus || 'NOT_STARTED',
      capstone2: cap2Unlocked ? cap2?.reportStatus || 'NOT_STARTED' : 'LOCKED',
      publication: publicationUnlocked ? 'UNLOCKED' : 'LOCKED',
      capstone2Unlocked: cap2Unlocked,
      publicationUnlocked,
      milestones: [],
    }

    return NextResponse.json({
      success: true,
      data: {
        projectType: targetSubmission.projectType,
        raceProjectDomain: targetSubmission.raceProjectDomain,
        raceProjectTitle: targetSubmission.projectType === 'RACE' ? targetSubmission.title : null,
        milestones: pipeline.milestones,
        reviewStatus: targetSubmission.reviewStatus || 'PENDING',
        reviewComments: (cap1?.reviewComments || []).map((item) => ({
          id: item.id,
          decision: item.decision,
          comment: item.comment,
          createdAt: item.createdAt,
          adminUsername: item.adminUser?.username || 'Admin',
        })),
        sponsorName: targetSubmission.sponsorName,
        sponsorContact: targetSubmission.sponsorContact,
        sponsorReference: targetSubmission.sponsorReference,
        title: targetSubmission.title,
        abstract: targetSubmission.abstract,
        tags: targetSubmission.tagsJson ? JSON.parse(targetSubmission.tagsJson) : [],
        keywords: targetSubmission.keywordsJson ? JSON.parse(targetSubmission.keywordsJson) : [],
        proposalAssets: parseCapstoneAssets(cap1?.proposalAssetsJson || '[]'),
        
        // Merged capstone 1 final docs data
        capstone1Status: cap1?.finalStatus || 'NOT_STARTED',
        capstone1Assets: parseCapstoneAssets(cap1?.finalAssetsJson || '[]'),
        capstone1GithubLink: cap1?.finalGithubLink || '',
        capstone1LiveLink: cap1?.finalLiveLink || '',
        capstone1SubmittedAt: cap1?.finalSubmittedAt,

        // Merged capstone 2 data
        capstone2Status: cap2?.finalStatus || 'NOT_STARTED',
        capstone2Comment: cap2?.finalComment || '',
        capstone2GithubLink: cap2?.finalGithubLink || '',
        capstone2LiveLink: cap2?.finalLiveLink || '',
        capstone2Assets: parseCapstoneAssets(cap2?.finalAssetsJson || '[]'),
        capstone2SubmittedAt: cap2?.finalSubmittedAt,
        
        mentor: {
          name: cap1?.mentorName || '',
          phone: cap1?.mentorName ? (cap1?.mentorPhone || '') : '',
          linkedin: cap1?.mentorName ? (cap1?.mentorLinkedin || '') : '',
          team: cap1?.mentorName ? (cap1?.mentorTeam || '') : '',
        },
        viva: {
          scheduledAt: cap2?.vivaScheduledAt || cap1?.vivaScheduledAt,
          notes: cap2?.vivaNotes || cap1?.vivaNotes || '',
        },
        currentPhase: cap2 ? cap2.currentPhase : cap1?.currentPhase || 'CAPSTONE_1',
        cap1Approved: cap1ProposalApproved,
        cap1Completed,
        pipeline,
        updatedAt: targetSubmission.updatedAt,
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

async function handlePreVivaReport(session: { id: number }, formData: FormData, level: number) {
  const cap = await prisma.projectSubmission.findUnique({
    where: { userId_capstoneLevel: { userId: session.id, capstoneLevel: level } },
  })

  if (!cap) {
    return NextResponse.json({ success: false, error: `Submit CAPSTONE ${level} proposal first.` }, { status: 400 })
  }

  const isUnlocked = level === 1 ? cap.reviewStatus === 'APPROVED' : true // Cap 2 is unlocked if it exists (created by admin or previous step)
  if (!isUnlocked) {
    return NextResponse.json(
      { success: false, error: `CAPSTONE ${level} is locked. Proposal must be approved first.` },
      { status: 409 }
    )
  }

  if (!cap.mentorName?.trim()) {
    return NextResponse.json(
      { success: false, error: 'Mentor is not assigned yet. Wait for admin assignment before uploading report.' },
      { status: 409 }
    )
  }

  const githubLink = String(formData.get('githubLink') || '').trim()
  const liveLink = String(formData.get('liveLink') || '').trim()
  const assetsIncoming = formData.getAll('assets').filter((item) => item instanceof File) as File[]

  if (!githubLink && !liveLink && assetsIncoming.length === 0 && !cap.reportAssetsJson) {
    return NextResponse.json(
      { success: false, error: 'Upload at least one file or add GitHub/live project link.' },
      { status: 400 }
    )
  }

  const existingAssets = parseCapstoneAssets(cap.reportAssetsJson || '[]')
  const nextAssets: CapstoneAsset[] = [...existingAssets]

  for (const file of assetsIncoming) {
    if (file.size === 0) continue
    const validation = validateAssetFile(file)
    if (!validation.ok) {
      return NextResponse.json({ success: false, error: validation.error }, { status: 400 })
    }

    const saved = await saveFile(file, session.id, `capstone${level}` as 'capstone1' | 'capstone2')
    nextAssets.push({
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
      phase: `CAPSTONE_${level}_PRE_VIVA` as any,
      kind: validation.kind,
      name: saved.name,
      path: saved.path,
      size: saved.size,
      uploadedAt: new Date().toISOString(),
    })
  }

  const submission = await prisma.projectSubmission.upsert({
    where: { userId_capstoneLevel: { userId: session.id, capstoneLevel: level } },
    create: {
      userId: session.id,
      capstoneLevel: level,
      currentPhase: `CAPSTONE_${level}_PRE_VIVA`,
      projectType: cap.projectType,
      raceProjectDomain: cap.raceProjectDomain,
      title: cap.title,
      abstract: cap.abstract,
      tagsJson: cap.tagsJson,
      keywordsJson: cap.keywordsJson,
      mentorName: cap.mentorName,
      mentorPhone: cap.mentorPhone,
      mentorLinkedin: cap.mentorLinkedin,
      mentorTeam: cap.mentorTeam,
      reportAssetsJson: JSON.stringify(nextAssets),
      reportGithubLink: githubLink || null,
      reportLiveLink: liveLink || null,
      reportStatus: 'SUBMITTED',
      reportSubmittedAt: new Date(),
    },
    update: {
      reportAssetsJson: JSON.stringify(nextAssets),
      reportGithubLink: githubLink || null,
      reportLiveLink: liveLink || null,
      reportStatus: 'SUBMITTED',
      reportComment: null,
      reportSubmittedAt: new Date(),
    },
  })

  await logAction(session.id, `SUBMIT_CAPSTONE_${level}_PRE_VIVA`, 'CAPSTONE_SUBMISSION', submission.id, {
    assets: nextAssets.length,
    hasGithubLink: Boolean(githubLink),
    hasLiveLink: Boolean(liveLink),
  })

  return NextResponse.json({
    success: true,
    data: {
      id: submission.id,
      capstoneStatus: submission.reportStatus,
      capstoneAssets: nextAssets,
      capstoneGithubLink: submission.reportGithubLink,
      capstoneLiveLink: submission.reportLiveLink,
      capstoneSubmittedAt: submission.reportSubmittedAt,
    },
    message: `CAPSTONE ${level} pre-viva report submitted for admin review`,
  })
}

async function handleFinalDocs(session: { id: number }, formData: FormData, level: number) {
  const cap = await prisma.projectSubmission.findUnique({
    where: { userId_capstoneLevel: { userId: session.id, capstoneLevel: level } },
  })

  if (!cap || !cap.vivaScheduledAt) {
    return NextResponse.json({ success: false, error: `CAPSTONE ${level} Viva must be scheduled before final docs.` }, { status: 400 })
  }

  const githubLink = String(formData.get('githubLink') || '').trim()
  const liveLink = String(formData.get('liveLink') || '').trim()
  const assetsIncoming = formData.getAll('assets').filter((item) => item instanceof File) as File[]

  if (!githubLink && !liveLink && assetsIncoming.length === 0 && !cap.finalAssetsJson) {
    return NextResponse.json(
      { success: false, error: 'Upload at least one final document (PPT/Plagiarism report) or add a project link.' },
      { status: 400 }
    )
  }

  const existingAssets = parseCapstoneAssets(cap.finalAssetsJson || '[]')
  const nextAssets: CapstoneAsset[] = [...existingAssets]

  for (const file of assetsIncoming) {
    if (file.size === 0) continue
    const validation = validateAssetFile(file)
    if (!validation.ok) {
      return NextResponse.json({ success: false, error: validation.error }, { status: 400 })
    }

    const saved = await saveFile(file, session.id, `capstone${level}` as 'capstone1' | 'capstone2')
    nextAssets.push({
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
      phase: `CAPSTONE_${level}_FINAL` as any,
      kind: validation.kind,
      name: saved.name,
      path: saved.path,
      size: saved.size,
      uploadedAt: new Date().toISOString(),
    })
  }

  const submission = await prisma.projectSubmission.update({
    where: { userId_capstoneLevel: { userId: session.id, capstoneLevel: level } },
    data: {
      finalAssetsJson: JSON.stringify(nextAssets),
      finalGithubLink: githubLink || null,
      finalLiveLink: liveLink || null,
      finalStatus: 'SUBMITTED',
      finalComment: null,
      finalSubmittedAt: new Date(),
    },
  })

  await logAction(session.id, `SUBMIT_CAPSTONE_${level}_FINAL`, 'CAPSTONE_SUBMISSION', submission.id, {
    assets: nextAssets.length,
    hasGithubLink: Boolean(githubLink),
    hasLiveLink: Boolean(liveLink),
  })

  return NextResponse.json({
    success: true,
    data: {
      id: submission.id,
      capstoneStatus: submission.finalStatus,
      capstoneAssets: nextAssets,
      capstoneGithubLink: submission.finalGithubLink,
      capstoneLiveLink: submission.finalLiveLink,
      capstoneSubmittedAt: submission.finalSubmittedAt,
    },
    message: `CAPSTONE ${level} final documents submitted for admin review`,
  })
}

export async function POST(request: Request, context: { params: { level: string } }) {
  try {
    const session = await requireAuth()
    const formData = await request.formData()
    const level = Number(context.params.level) || 1
    const phase = String(formData.get('phase') || `CAPSTONE_${level}`).toUpperCase()

    if (phase === 'FINAL_DOCS') {
      return handleFinalDocs(session, formData, level)
    }

    if (phase === 'PRE_VIVA') {
      return handlePreVivaReport(session, formData, level)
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
      where: { userId_capstoneLevel: { userId: session.id, capstoneLevel: 1 } },
    })

    if (existing && ['PENDING', 'APPROVED'].includes(existing.reviewStatus || 'PENDING')) {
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
          isActive: true,
        },
      })

      if (dbProject) {
        curatedRaceProject = {
          title: dbProject.title,
          abstract: dbProject.abstract,
          tags: dbProject.tagsJson ? JSON.parse(dbProject.tagsJson) : [],
          keywords: dbProject.keywordsJson ? JSON.parse(dbProject.keywordsJson) : [],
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
      where: { userId_capstoneLevel: { userId: session.id, capstoneLevel: 1 } },
      create: {
        userId: session.id,
        currentPhase: 'CAPSTONE_1',
        projectType: projectType,
        raceProjectDomain: projectType === 'RACE' ? raceProjectDomain : null,
        reviewStatus: 'PENDING',
        reviewedAt: null,
        reviewedByUserId: null,
        
        reportStatus: existing?.reportStatus || 'NOT_STARTED',
        sponsorName: sponsorName || null,
        sponsorContact: sponsorContact || null,
        sponsorReference: sponsorReference || null,
        title: finalTitle,
        abstract: finalAbstract,
        tagsJson: JSON.stringify(tags),
        keywordsJson: JSON.stringify(keywords),
        proposalAssetsJson: projectType === 'RACE' ? null : JSON.stringify(nextProposalAssets),
      },
      update: {
        currentPhase: 'CAPSTONE_1',
        projectType: projectType,
        raceProjectDomain: projectType === 'RACE' ? raceProjectDomain : null,
        reviewStatus: 'PENDING',
        reviewedAt: null,
        reviewedByUserId: null,
        
        sponsorName: sponsorName || null,
        sponsorContact: sponsorContact || null,
        sponsorReference: sponsorReference || null,
        title: finalTitle,
        abstract: finalAbstract,
        tagsJson: JSON.stringify(tags),
        keywordsJson: JSON.stringify(keywords),
        ...(projectType === 'RACE'
          ? {
              documentPath: null,
              documentName: null,
              documentSize: null,
            }
          : nextProposalAssets.length > 0
            ? {
                proposalAssetsJson: JSON.stringify(nextProposalAssets)
              }
            : {}),
      },
    })

    await logAction(session.id, existing ? 'UPDATE_CAPSTONE_1' : 'CREATE_CAPSTONE_1', 'CAPSTONE_SUBMISSION', submission.id, {
      projectType,
      hasDocument: projectType === 'RACE' ? false : nextProposalAssets.length > 0 || Boolean(existing?.proposalAssetsJson),
      tagsCount: tags.length,
      keywordsCount: keywords.length,
    })

    return NextResponse.json({
      success: true,
      data: {
        id: submission.id,
        updatedAt: submission.updatedAt,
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
