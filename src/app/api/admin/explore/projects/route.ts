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

function safeParseJsonArray(value: string | null): string[] {
  if (!value) return []
  try {
    const parsed = JSON.parse(value)
    return Array.isArray(parsed) ? parsed.filter((item): item is string => typeof item === 'string') : []
  } catch {
    return []
  }
}

export async function GET() {
  try {
    await requireAdmin()

    const rows = await prisma.curatedRaceProject.findMany({
      orderBy: [{ domain: 'asc' }, { title: 'asc' }],
    })

    return NextResponse.json({
      success: true,
      data: rows.map((row) => ({
        id: row.id,
        domain: row.domain,
        title: row.title,
        abstract: row.abstract,
        tags: safeParseJsonArray(row.tags_json),
        keywords: safeParseJsonArray(row.keywords_json),
        isActive: row.is_active,
      })),
    })
  } catch (error) {
    if (error instanceof Error && error.message === 'Unauthorized') {
      return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 })
    }

    if (error instanceof Error && error.message.includes('Forbidden')) {
      return NextResponse.json({ success: false, error: 'Forbidden' }, { status: 403 })
    }

    console.error('Admin explore projects fetch error:', error)
    return NextResponse.json({ success: false, error: 'Internal server error' }, { status: 500 })
  }
}

export async function POST(request: Request) {
  try {
    await requireAdmin()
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

    const created = await prisma.curatedRaceProject.create({
      data: {
        domain,
        title,
        abstract,
        tags_json: JSON.stringify(tags),
        keywords_json: JSON.stringify(keywords),
        is_active: true,
      },
    })

    return NextResponse.json({
      success: true,
      data: {
        id: created.id,
        domain: created.domain,
        title: created.title,
        abstract: created.abstract,
        tags,
        keywords,
        isActive: created.is_active,
      },
      message: 'Project added to Explore successfully',
    })
  } catch (error) {
    if (error instanceof Error && error.message === 'Unauthorized') {
      return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 })
    }

    if (error instanceof Error && error.message.includes('Forbidden')) {
      return NextResponse.json({ success: false, error: 'Forbidden' }, { status: 403 })
    }

    console.error('Admin explore project create error:', error)
    return NextResponse.json({ success: false, error: 'Internal server error' }, { status: 500 })
  }
}
