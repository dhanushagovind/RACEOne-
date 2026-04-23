'use client'

import { FormEvent, KeyboardEvent, MouseEvent, useCallback, useEffect, useRef, useState } from 'react'
import { Bot, CheckCircle2, Filter, Flag, Info, Pencil, Plus, Trash2 } from 'lucide-react'
import { useRouter } from 'next/navigation'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card'
import { Modal } from '@/components/ui/Modal'
import Button from '@/components/ui/Button'
import Input from '@/components/ui/Input'
import { useToast } from '@/components/ui/Toast'
import {
  RACE_DOMAINS,
  type RaceDomain,
} from '@/lib/curated-projects'
import type { UserRole } from '@/types'

type ExploreProject = {
  id: number | null
  domain: RaceDomain
  title: string
  abstract: string
  tags: string[]
  keywords: string[]
}

type ExploreProjectsResponse = {
  success: boolean
  data?: Array<{
    id?: number | null
    domain: RaceDomain
    title: string
    abstract: string
    tags?: string[]
    keywords?: string[]
  }>
  pagination?: {
    page: number
    limit: number
    total: number
    hasMore: boolean
  }
  error?: string
}

type FormState = {
  domain: RaceDomain
  title: string
  abstract: string
  tags: string
  keywords: string
}

const DEFAULT_FORM_STATE: FormState = {
  domain: 'Artificial Intelligence',
  title: '',
  abstract: '',
  tags: '',
  keywords: '',
}

const PAGE_SIZE = 10

export default function ExplorePage() {
  const router = useRouter()
  const { addToast } = useToast()
  const [activeDomain, setActiveDomain] = useState<RaceDomain | 'ALL'>('ALL')
  const [activeProject, setActiveProject] = useState<ExploreProject | null>(null)
  const [currentCapstonePhase, setCurrentCapstonePhase] = useState<'CAPSTONE 1' | 'CAPSTONE 2'>('CAPSTONE 1')
  const [currentUserRole, setCurrentUserRole] = useState<UserRole | null>(null)
  const [projects, setProjects] = useState<ExploreProject[]>([])
  const [page, setPage] = useState(1)
  const [hasMore, setHasMore] = useState(true)
  const [isInitialLoading, setIsInitialLoading] = useState(true)
  const [isFetchingMore, setIsFetchingMore] = useState(false)
  const [hasLoadedOnce, setHasLoadedOnce] = useState(false)

  const [editorOpen, setEditorOpen] = useState(false)
  const [editingProjectId, setEditingProjectId] = useState<number | null>(null)
  const [formState, setFormState] = useState<FormState>(DEFAULT_FORM_STATE)
  const [isSaving, setIsSaving] = useState(false)
  const [deletingProjectId, setDeletingProjectId] = useState<number | null>(null)
  const observerRef = useRef<HTMLDivElement | null>(null)
  const requestVersionRef = useRef(0)
  const refreshTokenRef = useRef(0)

  const mapProjects = useCallback((raw: ExploreProjectsResponse['data']) => {
    if (!Array.isArray(raw)) return []
    return raw
      .filter((item) => RACE_DOMAINS.includes(item.domain))
      .map((item) => ({
        id: item.id ?? null,
        domain: item.domain,
        title: item.title,
        abstract: item.abstract,
        tags: Array.isArray(item.tags) ? item.tags : [],
        keywords: Array.isArray(item.keywords) ? item.keywords : [],
      }))
  }, [])

  const fetchProjectsPage = useCallback(
    async (targetPage: number, options?: { reset?: boolean }) => {
      const isReset = Boolean(options?.reset)
      const thisRequestVersion = ++requestVersionRef.current
      const domainQuery = encodeURIComponent(activeDomain)
      const response = await fetch(
        `/api/explore/projects?page=${targetPage}&limit=${PAGE_SIZE}&domain=${domainQuery}`
      )
      const data = (await response.json()) as ExploreProjectsResponse

      if (!response.ok || !data?.success) {
        throw new Error(data?.error || 'Failed to load projects')
      }

      if (requestVersionRef.current !== thisRequestVersion) return false

      const mapped = mapProjects(data.data)
      setProjects((prev) => (isReset ? mapped : [...prev, ...mapped]))
      setPage(targetPage)
      setHasMore(Boolean(data.pagination?.hasMore))
      return true
    },
    [activeDomain, mapProjects]
  )

  const refreshProjects = useCallback(async () => {
    const currentRefreshToken = ++refreshTokenRef.current
    setIsInitialLoading(true)
    setHasLoadedOnce(false)
    setProjects([])
    setPage(1)
    setHasMore(true)
    try {
      const applied = await fetchProjectsPage(1, { reset: true })
      if (refreshTokenRef.current === currentRefreshToken && applied) {
        setHasLoadedOnce(true)
      }
    } finally {
      if (refreshTokenRef.current === currentRefreshToken) {
        setIsInitialLoading(false)
      }
    }
  }, [fetchProjectsPage])

  useEffect(() => {
    const loadPageData = async () => {
      try {
        const meResponse = await fetch('/api/auth/me')
        const meData = await meResponse.json()
        const role: UserRole | null =
          meResponse.ok && meData?.success && meData?.data?.role ? meData.data.role : null

        setCurrentUserRole(role)

        if (role === 'STUDENT') {
          const submissionResponse = await fetch('/api/capstone1/submission')
          const submissionData = await submissionResponse.json()

          const payload = submissionData?.data
          const milestones: Array<{ completed?: boolean }> = Array.isArray(payload?.milestones)
            ? payload.milestones
            : []

          const allMilestonesComplete =
            milestones.length > 0 && milestones.every((item) => Boolean(item?.completed))
          const isApproved = payload?.reviewStatus === 'APPROVED'

          if (allMilestonesComplete && isApproved) {
            setCurrentCapstonePhase('CAPSTONE 2')
          }
        }
      } catch (error) {
        addToast('error', error instanceof Error ? error.message : 'Failed to load explore data')
      }
    }

    loadPageData()
  }, [addToast])

  useEffect(() => {
    const loadInitial = async () => {
      try {
        await refreshProjects()
      } catch (error) {
        addToast('error', error instanceof Error ? error.message : 'Failed to load explore projects')
      }
    }
    loadInitial()
  }, [activeDomain, addToast, refreshProjects])

  useEffect(() => {
    const target = observerRef.current
    if (!target) return

    const observer = new IntersectionObserver(
      async (entries) => {
        const first = entries[0]
        if (!first?.isIntersecting || isInitialLoading || isFetchingMore || !hasMore) return

        setIsFetchingMore(true)
        try {
          await fetchProjectsPage(page + 1)
        } catch (error) {
          addToast('error', error instanceof Error ? error.message : 'Failed to load more projects')
        } finally {
          setIsFetchingMore(false)
        }
      },
      { rootMargin: '200px 0px' }
    )

    observer.observe(target)
    return () => observer.disconnect()
  }, [addToast, fetchProjectsPage, hasMore, isFetchingMore, isInitialLoading, page])

  const openCreate = () => {
    setEditingProjectId(null)
    setFormState(DEFAULT_FORM_STATE)
    setEditorOpen(true)
  }

  const openEdit = (project: ExploreProject) => {
    setEditingProjectId(project.id)
    setFormState({
      domain: project.domain,
      title: project.title,
      abstract: project.abstract,
      tags: project.tags.join(', '),
      keywords: project.keywords.join(', '),
    })
    setEditorOpen(true)
  }

  const handleSave = async (event: FormEvent) => {
    event.preventDefault()
    if (currentUserRole !== 'ADMIN') return

    setIsSaving(true)
    try {
      const payload = {
        domain: formState.domain,
        title: formState.title,
        abstract: formState.abstract,
        tags: formState.tags,
        keywords: formState.keywords,
      }

      const isEditing = editingProjectId !== null
      const response = await fetch(
        isEditing ? `/api/admin/explore/projects/${editingProjectId}` : '/api/admin/explore/projects',
        {
          method: isEditing ? 'PUT' : 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        }
      )

      const data = await response.json()
      if (!response.ok || !data?.success) {
        throw new Error(data?.error || 'Failed to save project')
      }

      addToast('success', data?.message || (isEditing ? 'Project updated' : 'Project added'))
      setEditorOpen(false)
      setEditingProjectId(null)
      setFormState(DEFAULT_FORM_STATE)
      await refreshProjects()
    } catch (error) {
      addToast('error', error instanceof Error ? error.message : 'Failed to save project')
    } finally {
      setIsSaving(false)
    }
  }

  const handleDelete = async (project: ExploreProject) => {
    if (currentUserRole !== 'ADMIN' || project.id === null) return
    const shouldDelete = window.confirm(`Delete project "${project.title}"?`)
    if (!shouldDelete) return

    setDeletingProjectId(project.id)
    try {
      const response = await fetch(`/api/admin/explore/projects/${project.id}`, {
        method: 'DELETE',
      })
      const data = await response.json()

      if (!response.ok || !data?.success) {
        throw new Error(data?.error || 'Failed to delete project')
      }

      addToast('success', data?.message || 'Project deleted')
      await refreshProjects()
    } catch (error) {
      addToast('error', error instanceof Error ? error.message : 'Failed to delete project')
    } finally {
      setDeletingProjectId(null)
    }
  }

  const handleAskRia = () => {
    router.push('/ria')
  }

  return (
    <div className="space-y-6">
      <section className="animate-enter rounded-3xl border border-orange-100 bg-gradient-to-r from-orange-50 via-amber-50 to-orange-50 p-7 lg:p-8">
        <div className="flex items-center justify-between gap-4 flex-wrap">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-orange-500">Curated by RACE</p>
            <h1 className="mt-2 text-3xl lg:text-4xl font-bold tracking-tight text-slate-900">Explore Projects</h1>
          </div>
          <div className="flex items-center gap-2">
            <Button
              type="button"
              variant="secondary"
              className="border-orange-200 text-orange-700 hover:bg-orange-50"
              onClick={handleAskRia}
            >
              <Bot className="w-4 h-4" />
              Ask RIA
            </Button>
            {currentUserRole === 'ADMIN' && (
              <Button type="button" onClick={openCreate}>
                <Plus className="w-4 h-4" />
                Add Project
              </Button>
            )}
          </div>
        </div>
      </section>

      <Card className="animate-enter border border-slate-200 shadow-sm">
        <CardHeader className="bg-white pb-3 border-b-0">
          <CardTitle className="text-base flex items-center gap-2">
            <Filter className="w-4 h-4 text-orange-500" />
            Filter by Domain
          </CardTitle>
          <div className="mt-3 border-b border-slate-100 mx-2" />
        </CardHeader>
        <CardContent className="p-4">
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setActiveDomain('ALL')}
              className={`px-3 py-1.5 rounded-xl border text-sm font-semibold transition ${
                activeDomain === 'ALL'
                  ? 'bg-orange-50 text-orange-700 border-orange-300'
                  : 'bg-white border-slate-200 text-slate-600 hover:border-orange-200'
              }`}
            >
              ALL
            </button>
            {RACE_DOMAINS.map((domain) => (
              <button
                key={domain}
                type="button"
                onClick={() => setActiveDomain(domain)}
                className={`px-3 py-1.5 rounded-xl border text-sm font-semibold transition ${
                  activeDomain === domain
                    ? 'bg-orange-50 text-orange-700 border-orange-300'
                    : 'bg-white border-slate-200 text-slate-600 hover:border-orange-200'
                }`}
              >
                {domain}
              </button>
            ))}
          </div>
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {isInitialLoading &&
          Array.from({ length: PAGE_SIZE }).map((_, index) => (
            <Card key={`skeleton-initial-${index}`} className="border border-slate-200 shadow-sm">
              <CardContent className="p-5 animate-pulse">
                <div className="h-6 w-36 rounded-full bg-slate-200" />
                <div className="mt-3 h-6 w-5/6 rounded bg-slate-200" />
                <div className="mt-2 h-6 w-2/3 rounded bg-slate-200" />
                <div className="mt-4 h-4 w-full rounded bg-slate-200" />
                <div className="mt-2 h-4 w-5/6 rounded bg-slate-200" />
                <div className="mt-2 h-4 w-3/4 rounded bg-slate-200" />
                <div className="mt-4 flex gap-2">
                  <div className="h-7 w-20 rounded-full bg-slate-200" />
                  <div className="h-7 w-24 rounded-full bg-slate-200" />
                  <div className="h-7 w-20 rounded-full bg-slate-200" />
                </div>
              </CardContent>
            </Card>
          ))}

        {!isInitialLoading &&
          projects.map((project, index) => (
            <div
              key={`${project.id ?? 'default'}-${project.domain}-${project.title}`}
              className="animate-enter"
              style={{ animationDelay: `${index * 45}ms` }}
            >
              <Card className="border border-slate-200 shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-md">
                <CardContent className="p-5">
                  <div
                    className="flex flex-col h-full cursor-pointer"
                    role="button"
                    tabIndex={0}
                    onClick={() => setActiveProject(project)}
                    onKeyDown={(event: KeyboardEvent<HTMLDivElement>) => {
                      if (event.key === 'Enter' || event.key === ' ') {
                        event.preventDefault()
                        setActiveProject(project)
                      }
                    }}
                  >
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <span className="inline-flex rounded-full px-2.5 py-1 text-[11px] font-semibold bg-orange-50 text-orange-700 border border-orange-100">
                        {project.domain}
                      </span>
                      <h2 className="mt-2 text-base font-semibold text-slate-900 leading-6 line-clamp-2 min-h-[3rem]">
                        {project.title}
                      </h2>
                    </div>
                    <div className="flex items-center gap-2">
                      {currentUserRole === 'ADMIN' && project.id !== null && (
                        <>
                          <Button
                            type="button"
                            variant="secondary"
                            size="sm"
                            className="px-2.5"
                            title="Edit"
                            onClick={(event: MouseEvent<HTMLButtonElement>) => {
                              event.stopPropagation()
                              openEdit(project)
                            }}
                          >
                            <Pencil className="w-4 h-4" />
                          </Button>
                          <Button
                            type="button"
                            variant="secondary"
                            size="sm"
                            className="px-2.5"
                            title="Delete"
                            disabled={deletingProjectId === project.id}
                            onClick={(event: MouseEvent<HTMLButtonElement>) => {
                              event.stopPropagation()
                              handleDelete(project)
                            }}
                          >
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        </>
                      )}
                      <Button
                        type="button"
                        variant="secondary"
                        size="sm"
                        title="Info"
                        className="px-2.5"
                        onClick={(event: MouseEvent<HTMLButtonElement>) => {
                          event.stopPropagation()
                          setActiveProject(project)
                        }}
                      >
                        <Info className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>

                  <p className="mt-3 text-sm text-slate-600 leading-6 line-clamp-3 min-h-[4.5rem]">
                    {project.abstract}
                  </p>

                  <div className="mt-4 flex flex-wrap gap-1.5">
                    {project.tags.map((tag) => (
                      <span
                        key={tag}
                        className="inline-flex items-center rounded-full px-2.5 py-1 text-[11px] font-semibold bg-slate-100 text-slate-700"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>

                  {currentUserRole === 'STUDENT' && (
                    <div className="mt-4 text-xs text-slate-500 inline-flex items-center gap-1.5">
                      <Flag className="w-3.5 h-3.5 text-orange-500" />
                      Want to use this project for {currentCapstonePhase}?
                    </div>
                  )}
                  </div>
                </CardContent>
              </Card>
            </div>
          ))}
      </div>

      {hasLoadedOnce && !isInitialLoading && projects.length === 0 && (
        <Card className="border border-slate-200 shadow-sm">
          <CardContent className="p-8 text-center text-slate-500">No projects found for selected domain.</CardContent>
        </Card>
      )}

      {!isInitialLoading && hasMore && <div ref={observerRef} className="h-2 w-full" aria-hidden="true" />}

      {!isInitialLoading && isFetchingMore && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {Array.from({ length: 2 }).map((_, index) => (
            <Card key={`skeleton-next-${index}`} className="border border-slate-200 shadow-sm">
              <CardContent className="p-5 animate-pulse">
                <div className="h-6 w-32 rounded-full bg-slate-200" />
                <div className="mt-3 h-6 w-3/4 rounded bg-slate-200" />
                <div className="mt-2 h-4 w-full rounded bg-slate-200" />
                <div className="mt-2 h-4 w-4/5 rounded bg-slate-200" />
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      <Modal
        isOpen={Boolean(activeProject)}
        onClose={() => setActiveProject(null)}
        title="Project Details"
        size="lg"
      >
        {activeProject && (
          <div className="space-y-4">
            <div className="inline-flex items-center gap-2 rounded-full border border-orange-100 bg-orange-50 px-3 py-1 text-xs font-semibold text-orange-700">
              <CheckCircle2 className="w-3.5 h-3.5" />
              {activeProject.domain}
            </div>
            <div>
              <p className="text-xs uppercase tracking-wide text-slate-500">Title</p>
              <p className="text-sm font-semibold text-slate-900 mt-1">{activeProject.title}</p>
            </div>
            <div>
              <p className="text-xs uppercase tracking-wide text-slate-500">Abstract</p>
              <p className="text-sm text-slate-800 mt-1 leading-relaxed">{activeProject.abstract}</p>
            </div>
            <div>
              <p className="text-xs uppercase tracking-wide text-slate-500">Tags</p>
              <p className="text-sm text-slate-800 mt-1">{activeProject.tags.join(', ')}</p>
            </div>
            <div>
              <p className="text-xs uppercase tracking-wide text-slate-500">Keywords</p>
              <p className="text-sm text-slate-800 mt-1">{activeProject.keywords.join(', ')}</p>
            </div>
          </div>
        )}
      </Modal>

      <Modal
        isOpen={editorOpen}
        onClose={() => {
          if (isSaving) return
          setEditorOpen(false)
          setEditingProjectId(null)
          setFormState(DEFAULT_FORM_STATE)
        }}
        title={editingProjectId === null ? 'Add Explore Project' : 'Edit Explore Project'}
        size="lg"
      >
        <form onSubmit={handleSave} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Domain</label>
            <select
              value={formState.domain}
              onChange={(event) => setFormState((prev) => ({ ...prev, domain: event.target.value as RaceDomain }))}
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-orange-500"
              required
            >
              {RACE_DOMAINS.map((domain) => (
                <option key={domain} value={domain}>
                  {domain}
                </option>
              ))}
            </select>
          </div>

          <Input
            label="Project Title"
            value={formState.title}
            onChange={(event) => setFormState((prev) => ({ ...prev, title: event.target.value }))}
            required
          />

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Abstract</label>
            <textarea
              rows={5}
              value={formState.abstract}
              onChange={(event) => setFormState((prev) => ({ ...prev, abstract: event.target.value }))}
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-orange-500"
              required
            />
          </div>

          <Input
            label="Tags"
            helperText="Comma-separated"
            value={formState.tags}
            onChange={(event) => setFormState((prev) => ({ ...prev, tags: event.target.value }))}
          />

          <Input
            label="Keywords"
            helperText="Comma-separated"
            value={formState.keywords}
            onChange={(event) => setFormState((prev) => ({ ...prev, keywords: event.target.value }))}
          />

          <div className="flex justify-end gap-2">
            <Button type="button" variant="secondary" onClick={() => setEditorOpen(false)} disabled={isSaving}>
              Cancel
            </Button>
            <Button type="submit" isLoading={isSaving}>
              {editingProjectId === null ? 'Add Project' : 'Save Changes'}
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  )
}
