import { NextResponse } from 'next/server'
import prisma from '@/lib/db'
import { requireAdmin } from '@/lib/auth'
import { RACE_DOMAINS } from '@/lib/curated-projects'

function parseTags(value: unknown): string[] {
  if (Array.isArray(value)) {
    return value.filter((item): item is string => typeof item === 'string').map((item) => item.trim()).filter(Boolean)
  }

  if (typeof value === 'string') {
    return value.split(',').map((item) => item.trim()).filter(Boolean)
  }

  return []
}

export async function PUT(
  request: Request,
  { params }: { params: { id: string } }
) {
  try {
    await requireAdmin()

    const projectId = Number(params.id)
    if (!Number.isFinite(projectId)) {
      return NextResponse.json({ success: false, error: 'Invalid project id' }, { status: 400 })
    }

    const body = await request.json()
    const domain = String(body?.domain || '').trim()
    const title = String(body?.title || '').trim()
    const abstract = String(body?.abstract || '').trim()
    const tags = parseTags(body?.tags)
    const keywords = parseTags(body?.keywords)

    if (!RACE_DOMAINS.includes(domain as (typeof RACE_DOMAINS)[number])) {
      return NextResponse.json({ success: false, error: 'Invalid domain' }, { status: 400 })
    }

    if (!title) {
      return NextResponse.json({ success: false, error: 'Title is required' }, { status: 400 })
    }

    if (!abstract) {
      return NextResponse.json({ success: false, error: 'Abstract is required' }, { status: 400 })
    }

    const updated = await prisma.curatedRaceProject.update({
      where: { id: projectId },
      data: {
        domain,
        title,
        abstract,
        tags_json: JSON.stringify(tags),
        keywords_json: JSON.stringify(keywords),
      },
    })

    return NextResponse.json({
      success: true,
      data: {
        id: updated.id,
        domain: updated.domain,
        title: updated.title,
        abstract: updated.abstract,
        tags,
        keywords,
        isActive: updated.is_active,
      },
      message: 'Project updated successfully',
    })
  } catch (error) {
    if (error instanceof Error && error.message === 'Unauthorized') {
      return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 })
    }

    if (error instanceof Error && error.message.includes('Forbidden')) {
      return NextResponse.json({ success: false, error: 'Forbidden' }, { status: 403 })
    }

    console.error('Admin explore project update error:', error)
    return NextResponse.json({ success: false, error: 'Internal server error' }, { status: 500 })
  }
}

export async function DELETE(
  _request: Request,
  { params }: { params: { id: string } }
) {
  try {
    await requireAdmin()

    const projectId = Number(params.id)
    if (!Number.isFinite(projectId)) {
      return NextResponse.json({ success: false, error: 'Invalid project id' }, { status: 400 })
    }

    await prisma.curatedRaceProject.delete({
      where: { id: projectId },
    })

    return NextResponse.json({
      success: true,
      message: 'Project deleted from Explore successfully',
    })
  } catch (error) {
    if (error instanceof Error && error.message === 'Unauthorized') {
      return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 })
    }

    if (error instanceof Error && error.message.includes('Forbidden')) {
      return NextResponse.json({ success: false, error: 'Forbidden' }, { status: 403 })
    }

    console.error('Admin explore project delete error:', error)
    return NextResponse.json({ success: false, error: 'Internal server error' }, { status: 500 })
  }
}
