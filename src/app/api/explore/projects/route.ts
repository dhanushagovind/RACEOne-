import { NextResponse } from 'next/server'
import prisma from '@/lib/db'
import { requireAuth } from '@/lib/auth'
import { CURATED_RACE_PROJECTS, RACE_DOMAINS } from '@/lib/curated-projects'

export const dynamic = 'force-dynamic'

function safeParseJsonArray(value: string | null): string[] {
  if (!value) return []
  try {
    const parsed = JSON.parse(value)
    return Array.isArray(parsed) ? parsed.filter((item): item is string => typeof item === 'string') : []
  } catch {
    return []
  }
}

function defaultProjects() {
  return RACE_DOMAINS.flatMap((domain) =>
    CURATED_RACE_PROJECTS[domain].map((project) => ({
      id: null,
      domain,
      title: project.title,
      abstract: project.abstract,
      tags: project.tags,
      keywords: project.keywords,
      source: 'DEFAULT' as const,
    }))
  )
}

function parsePositiveInt(value: string | null, fallback: number) {
  const parsed = Number(value)
  if (!Number.isInteger(parsed) || parsed <= 0) return fallback
  return parsed
}

export async function GET(request: Request) {
  try {
    await requireAuth()

    const { searchParams } = new URL(request.url)
    const page = parsePositiveInt(searchParams.get('page'), 1)
    const rawLimit = parsePositiveInt(searchParams.get('limit'), 10)
    const limit = Math.min(rawLimit, 50)
    const offset = (page - 1) * limit
    const requestedDomain = searchParams.get('domain')
    const domainFilter =
      requestedDomain && requestedDomain !== 'ALL' && RACE_DOMAINS.includes(requestedDomain as (typeof RACE_DOMAINS)[number])
        ? requestedDomain
        : null

    const rows = await prisma.curatedRaceProject.findMany({
      where: {
        is_active: true,
        ...(domainFilter ? { domain: domainFilter } : {}),
      },
      orderBy: [{ domain: 'asc' }, { title: 'asc' }],
      skip: offset,
      take: limit,
    })
    const totalRows = await prisma.curatedRaceProject.count({
      where: {
        is_active: true,
        ...(domainFilter ? { domain: domainFilter } : {}),
      },
    })

    if (totalRows === 0) {
      const fallback = defaultProjects().filter((project) => (domainFilter ? project.domain === domainFilter : true))
      const paginatedFallback = fallback.slice(offset, offset + limit)
      return NextResponse.json({
        success: true,
        data: paginatedFallback,
        pagination: {
          page,
          limit,
          total: fallback.length,
          hasMore: offset + paginatedFallback.length < fallback.length,
        },
      })
    }

    return NextResponse.json({
      success: true,
      data: rows.map((row) => ({
        id: row.id,
        domain: row.domain,
        title: row.title,
        abstract: row.abstract,
        tags: safeParseJsonArray(row.tags_json),
        keywords: safeParseJsonArray(row.keywords_json),
        source: 'ADMIN' as const,
      })),
      pagination: {
        page,
        limit,
        total: totalRows,
        hasMore: offset + rows.length < totalRows,
      },
    })
  } catch (error) {
    if (error instanceof Error && error.message === 'Unauthorized') {
      return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 })
    }

    console.error('Explore projects fetch error:', error)
    return NextResponse.json({ success: false, error: 'Internal server error' }, { status: 500 })
  }
}
