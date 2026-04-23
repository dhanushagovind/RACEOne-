'use client'

import Link from 'next/link'
import { ChangeEvent, DragEvent, FormEvent, useEffect, useMemo, useState } from 'react'
import {
  BookOpenCheck,
  ClipboardCheck,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  CircleDashed,
  FileText,
  Flag,
  Info,
  LockKeyhole,
  UploadCloud,
  Users,
  X,
} from 'lucide-react'
import Button from '@/components/ui/Button'
import Input from '@/components/ui/Input'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card'
import { Modal } from '@/components/ui/Modal'
import { useToast } from '@/components/ui/Toast'
import {
  CURATED_RACE_PROJECTS,
  RACE_DOMAINS,
  type CuratedProject,
  type RaceDomain,
} from '@/lib/curated-projects'
import { DEFAULT_CAPSTONE_1_MILESTONES, type CapstoneMilestone } from '@/lib/capstone-milestones'
import type { UserRole } from '@/types'

type ProjectType = 'SPONSORED' | 'RACE' | 'OTHERS'
type ReviewStatus = 'PENDING' | 'APPROVED' | 'REJECTED' | 'CHANGES_REQUESTED'

type ReviewComment = {
  id: number
  decision: string
  comment: string
  createdAt: string
  adminUsername: string
}

type AdminSubmissionRow = {
  id: number
  title: string
  reviewStatus: ReviewStatus
  updatedAt: string
  pipeline?: {
    currentStage: string
    capstone1: string
    capstone2: string
    publication: string
  }
  user: {
    username: string
    batchName: string | null
  }
}

const PROJECT_OPTIONS: Array<{ label: string; value: ProjectType; description: string }> = [
  { label: 'Sponsored', value: 'SPONSORED', description: 'External sponsor with contact details' },
  { label: 'RACE', value: 'RACE', description: 'Pick from curated RACE projects' },
  { label: 'Others', value: 'OTHERS', description: 'Student-defined capstone idea' },
]

type RaceFilterTab = 'AI' | 'CS' | 'CAS' | 'BA'

const FILTER_TAB_TO_DOMAIN: Record<RaceFilterTab, RaceDomain> = {
  AI: 'Artificial Intelligence',
  CS: 'Cyber Security',
  CAS: 'Cloud Architecture and Security',
  BA: 'Business Analytics',
}

const DOMAIN_TO_FILTER_TAB: Record<RaceDomain, RaceFilterTab> = {
  'Artificial Intelligence': 'AI',
  'Cyber Security': 'CS',
  'Cloud Architecture and Security': 'CAS',
  'Business Analytics': 'BA',
}

const statusLabel: Record<ReviewStatus, string> = {
  PENDING: 'Pending Review',
  APPROVED: 'Approved',
  REJECTED: 'Rejected',
  CHANGES_REQUESTED: 'Changes Requested',
}

const statusBadge: Record<ReviewStatus, string> = {
  PENDING: 'bg-amber-50 border-amber-200 text-amber-700',
  APPROVED: 'bg-emerald-50 border-emerald-200 text-emerald-700',
  REJECTED: 'bg-rose-50 border-rose-200 text-rose-700',
  CHANGES_REQUESTED: 'bg-blue-50 border-blue-200 text-blue-700',
}

export default function DashboardPage() {
  const { addToast } = useToast()

  const [isLoading, setIsLoading] = useState(true)
  const [isSaving, setIsSaving] = useState(false)
  const [isDragging, setIsDragging] = useState(false)

  const [projectType, setProjectType] = useState<ProjectType>('OTHERS')
  const [raceProjectDomain, setRaceProjectDomain] = useState<string>('')
  const [raceProjectTitle, setRaceProjectTitle] = useState<string>('')
  const [raceFilterTab, setRaceFilterTab] = useState<RaceFilterTab>('AI')
  const [raceInfoOpen, setRaceInfoOpen] = useState(false)
  const [sponsorName, setSponsorName] = useState('')
  const [sponsorContact, setSponsorContact] = useState('')
  const [sponsorReference, setSponsorReference] = useState('')

  const [title, setTitle] = useState('')
  const [abstract, setAbstract] = useState('')
  const [tags, setTags] = useState('')
  const [keywords, setKeywords] = useState('')

  const [documentFile, setDocumentFile] = useState<File | null>(null)
  const [existingDocumentName, setExistingDocumentName] = useState<string>('')
  const [existingDocumentSize, setExistingDocumentSize] = useState<number | null>(null)
  const [isSubmittedForReview, setIsSubmittedForReview] = useState(false)
  const [milestones, setMilestones] = useState<CapstoneMilestone[]>(DEFAULT_CAPSTONE_1_MILESTONES)
  const [reviewStatus, setReviewStatus] = useState<ReviewStatus>('PENDING')
  const [reviewComments, setReviewComments] = useState<ReviewComment[]>([])
  const [submissionStep, setSubmissionStep] = useState(1)
  const [reviewTimelineOpen, setReviewTimelineOpen] = useState(false)
  const [currentUserRole, setCurrentUserRole] = useState<UserRole | null>(null)
  const [adminRows, setAdminRows] = useState<AdminSubmissionRow[]>([])
  const [curatedProjectsByDomain, setCuratedProjectsByDomain] =
    useState<Record<RaceDomain, CuratedProject[]>>(CURATED_RACE_PROJECTS)

  const activeDocument = useMemo(() => {
    if (documentFile) {
      return { name: documentFile.name, size: documentFile.size }
    }

    if (existingDocumentName) {
      return { name: existingDocumentName, size: existingDocumentSize || 0 }
    }

    return null
  }, [documentFile, existingDocumentName, existingDocumentSize])

  const availableRaceProjects = useMemo(() => {
    if (!raceProjectDomain || !RACE_DOMAINS.includes(raceProjectDomain as RaceDomain)) {
      return []
    }
    return curatedProjectsByDomain[raceProjectDomain as RaceDomain]
  }, [raceProjectDomain, curatedProjectsByDomain])

  const selectedRaceProject = useMemo(
    () => availableRaceProjects.find((project) => project.title === raceProjectTitle) || null,
    [availableRaceProjects, raceProjectTitle]
  )

  const completedMilestones = milestones.filter((item) => item.completed).length
  const allMilestonesComplete = milestones.length > 0 && completedMilestones === milestones.length
  const milestoneProgressPercent = milestones.length
    ? Math.round((completedMilestones / milestones.length) * 100)
    : 0
  const currentMilestone = milestones.find((item) => !item.completed) || null
  const capstone2Unlocked = isSubmittedForReview && allMilestonesComplete && reviewStatus === 'APPROVED'
  const publicationUnlocked = false
  const canEditSubmission =
    !isSubmittedForReview || reviewStatus === 'REJECTED' || reviewStatus === 'CHANGES_REQUESTED'
  const totalSubmissionSteps = 3
  const wizardProgress = ((submissionStep - 1) / (totalSubmissionSteps - 1)) * 84

  const latestReviewComment = reviewComments.length > 0 ? reviewComments[0] : null

  const validateStepTwo = () => {
    if (projectType === 'SPONSORED' && !sponsorName.trim()) {
      addToast('error', 'Sponsor name is required for sponsored projects')
      return false
    }

    if (projectType === 'RACE' && !raceProjectDomain) {
      addToast('error', 'Please select a RACE project domain')
      return false
    }

    if (projectType === 'RACE' && !raceProjectTitle) {
      addToast('error', 'Please select a curated RACE project')
      return false
    }

    if (projectType !== 'RACE' && !title.trim()) {
      addToast('error', 'Title is required')
      return false
    }

    if (projectType !== 'RACE' && !abstract.trim()) {
      addToast('error', 'Abstract is required')
      return false
    }

    return true
  }

  const handleNextStep = () => {
    if (submissionStep === 2 && !validateStepTwo()) return
    setSubmissionStep((current) => Math.min(totalSubmissionSteps, current + 1))
  }

  const handlePreviousStep = () => {
    setSubmissionStep((current) => Math.max(1, current - 1))
  }

  const renderUploadArea = () => (
    <div>
      <label
        onDragOver={(event) => {
          event.preventDefault()
          setIsDragging(true)
        }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={handleDrop}
        className={`flex flex-col items-center justify-center border-2 border-dashed rounded-2xl p-8 text-center transition-colors cursor-pointer ${
          isDragging
            ? 'border-orange-500 bg-orange-50'
            : 'border-slate-300 hover:border-orange-300 hover:bg-orange-50/50'
        }`}
      >
        <input
          type="file"
          className="hidden"
          accept=".pdf,.doc,.docx,.ppt,.pptx,.txt,.zip"
          onChange={handleFileInputChange}
        />
        <UploadCloud className="w-8 h-8 text-orange-500 mb-2" />
        <p className="text-sm font-semibold text-slate-800">Drag & drop your document here</p>
        <p className="text-xs text-slate-500 mt-1">or click to select file</p>
      </label>

      {activeDocument && (
        <div className="mt-3 p-3 rounded-xl bg-slate-50 border border-slate-200 flex items-center gap-3">
          <FileText className="w-5 h-5 text-slate-500" />
          <div className="min-w-0">
            <p className="text-sm font-medium text-slate-800 truncate">{activeDocument.name}</p>
            <p className="text-xs text-slate-500">{Math.max(1, Math.round(activeDocument.size / 1024))} KB</p>
          </div>
        </div>
      )}
    </div>
  )

  useEffect(() => {
    const loadDashboardData = async () => {
      try {
        const meResponse = await fetch('/api/auth/me')
        const meData = await meResponse.json()
        const role: UserRole | null =
          meResponse.ok && meData?.success && meData?.data?.role ? meData.data.role : null
        setCurrentUserRole(role)

        if (role === 'ADMIN') {
          const adminResponse = await fetch('/api/admin/capstone1/submissions')
          const adminData = await adminResponse.json()
          if (adminResponse.ok && adminData?.success) {
            setAdminRows(Array.isArray(adminData.data) ? adminData.data : [])
          }
          return
        }

        const response = await fetch('/api/capstone1/submission')
        const data = await response.json()

        const exploreResponse = await fetch('/api/explore/projects')
        const exploreData = await exploreResponse.json()
        if (exploreResponse.ok && exploreData?.success && Array.isArray(exploreData.data)) {
          const next = RACE_DOMAINS.reduce(
            (acc, domain) => ({ ...acc, [domain]: [] as CuratedProject[] }),
            {} as Record<RaceDomain, CuratedProject[]>
          )

          for (const item of exploreData.data) {
            const domain = String(item?.domain || '') as RaceDomain
            if (!RACE_DOMAINS.includes(domain)) continue
            const title = String(item?.title || '').trim()
            const abstract = String(item?.abstract || '').trim()
            if (!title || !abstract) continue
            next[domain].push({
              title,
              abstract,
              tags: Array.isArray(item?.tags) ? item.tags : [],
              keywords: Array.isArray(item?.keywords) ? item.keywords : [],
            })
          }

          setCuratedProjectsByDomain(next)
        }

        if (!response.ok || !data.success) {
          throw new Error(data.error || 'Failed to load submission')
        }

        if (!data.data) {
          setMilestones(DEFAULT_CAPSTONE_1_MILESTONES)
          setIsSubmittedForReview(false)
          return
        }

        const submission = data.data
        setIsSubmittedForReview(true)
        setProjectType(submission.projectType || 'OTHERS')
        setRaceProjectDomain(submission.raceProjectDomain || '')
        if (submission.raceProjectDomain && RACE_DOMAINS.includes(submission.raceProjectDomain as RaceDomain)) {
          setRaceFilterTab(DOMAIN_TO_FILTER_TAB[submission.raceProjectDomain as RaceDomain])
        }
        setRaceProjectTitle(submission.raceProjectTitle || '')
        setSponsorName(submission.sponsorName || '')
        setSponsorContact(submission.sponsorContact || '')
        setSponsorReference(submission.sponsorReference || '')
        setTitle(submission.title || '')
        setAbstract(submission.abstract || '')
        setTags(Array.isArray(submission.tags) ? submission.tags.join(', ') : '')
        setKeywords(Array.isArray(submission.keywords) ? submission.keywords.join(', ') : '')
        setMilestones(Array.isArray(submission.milestones) ? submission.milestones : DEFAULT_CAPSTONE_1_MILESTONES)
        setReviewStatus(submission.reviewStatus || 'PENDING')
        setReviewComments(Array.isArray(submission.reviewComments) ? submission.reviewComments : [])
        setExistingDocumentName(submission.documentName || '')
        setExistingDocumentSize(submission.documentSize || null)
      } catch (error) {
        addToast('error', error instanceof Error ? error.message : 'Could not load CAPSTONE 1 details')
      } finally {
        setIsLoading(false)
      }
    }

    loadDashboardData()
  }, [addToast])

  const onFileSelected = (file: File | null) => {
    if (!file) return

    const maxBytes = 15 * 1024 * 1024
    if (file.size > maxBytes) {
      addToast('error', 'File too large. Please upload a file under 15MB.')
      return
    }

    setDocumentFile(file)
    addToast('success', `${file.name} added`)
  }

  const handleFileInputChange = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0] || null
    onFileSelected(file)
  }

  const handleDrop = (event: DragEvent<HTMLLabelElement>) => {
    event.preventDefault()
    setIsDragging(false)
    const file = event.dataTransfer.files?.[0] || null
    onFileSelected(file)
  }

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault()

    if (!canEditSubmission) {
      addToast('info', 'Submission is locked while under review. Wait for admin comment.')
      return
    }

    if (projectType === 'SPONSORED' && !sponsorName.trim()) {
      addToast('error', 'Sponsor name is required for sponsored projects')
      return
    }

    if (projectType === 'RACE' && !raceProjectDomain) {
      addToast('error', 'Please select a RACE project domain')
      return
    }

    if (projectType === 'RACE' && !raceProjectTitle) {
      addToast('error', 'Please select a curated RACE project')
      return
    }

    if (projectType !== 'RACE' && !title.trim()) {
      addToast('error', 'Title is required')
      return
    }

    if (projectType !== 'RACE' && !abstract.trim()) {
      addToast('error', 'Abstract is required')
      return
    }

    setIsSaving(true)

    try {
      const formData = new FormData()
      formData.set('projectType', projectType)
      formData.set('raceProjectDomain', raceProjectDomain)
      formData.set('raceProjectTitle', raceProjectTitle)
      formData.set('sponsorName', sponsorName)
      formData.set('sponsorContact', sponsorContact)
      formData.set('sponsorReference', sponsorReference)
      formData.set('title', title)
      formData.set('abstract', abstract)
      formData.set('tags', tags)
      formData.set('keywords', keywords)

      if (documentFile) {
        formData.set('document', documentFile)
      }

      const response = await fetch('/api/capstone1/submission', {
        method: 'POST',
        body: formData,
      })

      const data = await response.json()

      if (!response.ok || !data.success) {
        throw new Error(data.error || 'Failed to save CAPSTONE 1 details')
      }

      if (documentFile) {
        setExistingDocumentName(documentFile.name)
        setExistingDocumentSize(documentFile.size)
        setDocumentFile(null)
      }

      setIsSubmittedForReview(true)
      if (Array.isArray(data.data?.milestones)) {
        setMilestones(data.data.milestones)
      }
      setReviewStatus('PENDING')
      addToast('success', data.message || 'CAPSTONE 1 submitted for review')
    } catch (error) {
      addToast('error', error instanceof Error ? error.message : 'Failed to save details')
    } finally {
      setIsSaving(false)
    }
  }

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-amber-500" />
      </div>
    )
  }

  if (currentUserRole === 'ADMIN') {
    const pendingCount = adminRows.filter((row) => row.reviewStatus === 'PENDING').length
    const approvedCount = adminRows.filter((row) => row.reviewStatus === 'APPROVED').length
    const needsChangesCount = adminRows.filter((row) => row.reviewStatus === 'CHANGES_REQUESTED').length

    return (
      <div className="space-y-6">
        <section className="animate-enter rounded-3xl border border-orange-100 bg-gradient-to-r from-orange-50 via-amber-50 to-orange-50 p-7 lg:p-8 shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-orange-500">Admin Panel</p>
              <h1 className="mt-2 text-3xl lg:text-4xl font-bold tracking-tight text-slate-900">Dashboard</h1>
              <p className="mt-2 text-sm text-slate-600">
                Monitor capstone submissions, review decisions, and student progress in one place.
              </p>
            </div>
          </div>

          <div className="mt-6 grid grid-cols-1 md:grid-cols-3 gap-3">
            <div className="rounded-2xl bg-white/80 border border-white p-4">
              <p className="text-xs uppercase tracking-wide text-slate-500">Pending Reviews</p>
              <p className="mt-1 text-2xl font-bold text-slate-900">{pendingCount}</p>
            </div>
            <div className="rounded-2xl bg-white/80 border border-white p-4">
              <p className="text-xs uppercase tracking-wide text-slate-500">Approved</p>
              <p className="mt-1 text-2xl font-bold text-slate-900">{approvedCount}</p>
            </div>
            <div className="rounded-2xl bg-white/80 border border-white p-4">
              <p className="text-xs uppercase tracking-wide text-slate-500">Changes Requested</p>
              <p className="mt-1 text-2xl font-bold text-slate-900">{needsChangesCount}</p>
            </div>
          </div>
        </section>

        <div className="grid grid-cols-1 xl:grid-cols-[minmax(0,2fr)_minmax(320px,1fr)] gap-6">
          <Card className="animate-enter border border-slate-200 shadow-sm">
            <CardHeader className="border-b-0 bg-white">
              <CardTitle>Recent Submissions</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              {adminRows.slice(0, 8).map((row) => (
                <div key={row.id} className="rounded-xl border border-slate-200 bg-white px-3 py-2">
                  <p className="text-sm font-semibold text-slate-900">{row.title}</p>
                  <p className="text-xs text-slate-500 mt-1">
                    {row.user.username}
                    {row.user.batchName ? ` • ${row.user.batchName}` : ''} • {new Date(row.updatedAt).toLocaleDateString()}
                  </p>
                  <p className="text-xs text-slate-700 mt-1">{row.pipeline?.currentStage || 'CAPSTONE 1 - Pending Review'}</p>
                  <p className="text-xs font-semibold mt-1 text-orange-700">{statusLabel[row.reviewStatus]}</p>
                </div>
              ))}
              {adminRows.length === 0 && <p className="text-sm text-slate-500">No submissions available.</p>}
            </CardContent>
          </Card>

          <div className="space-y-6">
            <Card className="animate-enter border border-slate-200 shadow-sm">
              <CardHeader className="border-b-0 bg-white">
                <CardTitle>Quick Actions</CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                <Link
                  href="/dashboard/reviews"
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 flex items-center gap-2 hover:border-orange-300 transition"
                >
                  <ClipboardCheck className="w-4 h-4 text-orange-500" />
                  <span className="text-sm font-medium text-slate-800">Open Reviews</span>
                </Link>
                <Link
                  href="/dashboard/students"
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 flex items-center gap-2 hover:border-orange-300 transition"
                >
                  <Users className="w-4 h-4 text-orange-500" />
                  <span className="text-sm font-medium text-slate-800">Manage Students</span>
                </Link>
                <Link
                  href="/dashboard/batches"
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 flex items-center gap-2 hover:border-orange-300 transition"
                >
                  <BookOpenCheck className="w-4 h-4 text-orange-500" />
                  <span className="text-sm font-medium text-slate-800">Manage Batches</span>
                </Link>
                <Link
                  href="/dashboard/explore"
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 flex items-center gap-2 hover:border-orange-300 transition"
                >
                  <Info className="w-4 h-4 text-orange-500" />
                  <span className="text-sm font-medium text-slate-800">Manage Explore Projects</span>
                </Link>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <section className="animate-enter rounded-3xl border border-orange-100 bg-gradient-to-r from-orange-50 via-amber-50 to-orange-50 p-7 lg:p-8 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-orange-500">Student Workspace</p>
            <h1 className="mt-2 text-3xl lg:text-4xl font-bold tracking-tight text-slate-900">Dashboard</h1>
          </div>
          <div className={`inline-flex items-center gap-2 border rounded-md px-3 py-1.5 text-xs font-semibold ml-auto self-center ${statusBadge[reviewStatus]}`}>
            <Flag className="w-3.5 h-3.5" />
            {statusLabel[reviewStatus]}
          </div>
        </div>
      </section>

      <div className="rounded-2xl border border-slate-200 bg-white p-4 lg:p-6">
        <div className="grid grid-cols-1 md:grid-cols-[1fr_auto_1fr_auto_1fr] items-center gap-3">
          <button
            type="button"
            onClick={() => addToast('info', 'You are currently in CAPSTONE 1.')}
            className="group rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-left transition hover:-translate-y-0.5"
          >
            <div className="flex items-center gap-3">
              <span className="inline-flex items-center justify-center w-8 h-8 rounded-full bg-emerald-600 text-white">
                <Check className="w-4 h-4" />
              </span>
              <div>
                <p className="text-sm font-bold text-emerald-800">CAPSTONE 1</p>
                <p className="text-xs text-emerald-700">Active stage</p>
              </div>
            </div>
          </button>

          <div className="hidden md:block h-[2px] w-10 bg-gradient-to-r from-emerald-300 to-orange-200 rounded-full" />

          <button
            type="button"
            title={capstone2Unlocked ? 'CAPSTONE 2 unlocked' : 'Complete CAPSTONE 1 to unlock CAPSTONE 2'}
            className={`group rounded-2xl border px-4 py-3 text-left transition ${
              capstone2Unlocked
                ? 'border-orange-200 bg-orange-50 hover:-translate-y-0.5'
                : 'border-slate-200 bg-slate-50 hover:border-amber-300'
            }`}
            onClick={() =>
              addToast(
                capstone2Unlocked ? 'success' : 'info',
                capstone2Unlocked
                  ? 'CAPSTONE 2 is unlocked and will be enabled next.'
                  : 'Complete CAPSTONE 1 to move to CAPSTONE 2.'
              )
            }
          >
            <div className="flex items-center gap-3">
              <span
                className={`inline-flex items-center justify-center w-8 h-8 rounded-full ${
                  capstone2Unlocked ? 'bg-orange-600 text-white' : 'bg-white border border-slate-300 text-slate-500'
                }`}
              >
                {capstone2Unlocked ? <Check className="w-4 h-4" /> : <LockKeyhole className="w-4 h-4" />}
              </span>
              <div>
                <p className={`text-sm font-bold ${capstone2Unlocked ? 'text-orange-800' : 'text-slate-700'}`}>
                  CAPSTONE 2
                </p>
                <p className={`text-xs ${capstone2Unlocked ? 'text-orange-600' : 'text-slate-500'}`}>
                  {capstone2Unlocked ? 'Ready to start' : 'Locked'}
                </p>
              </div>
            </div>
          </button>

          <div className="hidden md:block h-[2px] w-10 bg-slate-200 rounded-full" />

          <button
            type="button"
            title="Complete CAPSTONE 1 and CAPSTONE 2 to unlock Publication"
            className={`group rounded-2xl border px-4 py-3 text-left transition ${
              publicationUnlocked
                ? 'border-amber-200 bg-amber-50 hover:-translate-y-0.5'
                : 'border-slate-200 bg-slate-50 hover:border-amber-300'
            }`}
            onClick={() =>
              addToast('info', 'Publication is locked until you complete CAPSTONE 1 and CAPSTONE 2.')
            }
          >
            <div className="flex items-center gap-3">
              <span
                className={`inline-flex items-center justify-center w-8 h-8 rounded-full ${
                  publicationUnlocked
                    ? 'bg-amber-600 text-white'
                    : 'bg-white border border-slate-300 text-slate-500'
                }`}
              >
                {publicationUnlocked ? <Check className="w-4 h-4" /> : <LockKeyhole className="w-4 h-4" />}
              </span>
              <div>
                <p className={`text-sm font-bold ${publicationUnlocked ? 'text-amber-800' : 'text-slate-700'}`}>
                  PUBLICATION
                </p>
                <p className={`text-xs ${publicationUnlocked ? 'text-amber-600' : 'text-slate-500'}`}>
                  {publicationUnlocked ? 'Unlocked' : 'Locked'}
                </p>
              </div>
            </div>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-[minmax(0,2fr)_minmax(320px,1fr)] gap-6">
        <div className="space-y-6">
          <Card className="capstone-submission-card animate-enter border border-slate-200 shadow-sm overflow-hidden">
            <CardHeader className="bg-white border-b-0 pb-3">
              <CardTitle className="inline-flex items-center gap-2">
                {canEditSubmission ? 'CAPSTONE 1 Submission' : 'CAPSTONE 1 submitted for review'}
                <span className={`h-2 w-2 rounded-full ${canEditSubmission ? 'bg-emerald-500' : 'bg-amber-500'}`} />
              </CardTitle>
              <div className="mt-3 border-b border-slate-100 mx-2" />
            </CardHeader>
            <CardContent className="p-5 lg:p-6">
              {canEditSubmission ? (
              <form onSubmit={handleSubmit} className="space-y-6">
                <fieldset disabled={!canEditSubmission || isSaving} className="space-y-6 disabled:opacity-75">
                  <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
                    <div className="relative">
                      <div className="absolute top-[14px] left-[8%] right-[8%] h-0.5 bg-slate-200 rounded-full" />
                      <div
                        className="absolute top-[14px] left-[8%] h-0.5 bg-orange-500 rounded-full transition-all duration-500"
                        style={{ width: `${wizardProgress}%` }}
                      />
                      <div className="relative grid grid-cols-3 gap-2">
                        {(['Source', 'Details', 'Review'] as const).map((label, index) => {
                          const step = index + 1
                          const isDone = step < submissionStep
                          const isActive = step === submissionStep
                          return (
                            <button
                              key={label}
                              type="button"
                              disabled={step > submissionStep}
                              onClick={() => step < submissionStep && setSubmissionStep(step)}
                              className="text-center"
                            >
                              <span
                                className={`mx-auto wizard-dot inline-flex h-7 w-7 items-center justify-center rounded-full border-2 transition-all ${
                                  isDone
                                    ? 'bg-emerald-500 border-emerald-500 text-white'
                                    : isActive
                                      ? 'bg-orange-500 border-orange-500 text-white wizard-dot-active'
                                      : 'bg-white border-slate-300 text-slate-400'
                                }`}
                              >
                                {isDone ? <Check className="w-3.5 h-3.5" /> : <span className="h-2 w-2 rounded-full bg-current" />}
                              </span>
                              <p
                                className={`mt-2 text-xs font-semibold transition ${
                                  isDone ? 'text-emerald-700' : isActive ? 'text-orange-700' : 'text-slate-400'
                                }`}
                              >
                                {label}
                              </p>
                            </button>
                          )
                        })}
                      </div>
                    </div>
                  </div>

                  <div key={`submission-step-${submissionStep}`} className="wizard-step-panel space-y-5">
                    {submissionStep === 1 && (
                      <div className="space-y-3">
                        <p className="text-sm font-semibold text-slate-700">Choose your project source</p>
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                          {PROJECT_OPTIONS.map((option) => (
                            <label
                              key={option.value}
                              className={`rounded-2xl border px-4 py-3 cursor-pointer transition-all ${
                                projectType === option.value
                                  ? 'border-orange-300 bg-orange-50 text-orange-700 shadow-sm'
                                  : 'border-slate-200 bg-white hover:border-orange-200'
                              }`}
                            >
                              <div className="flex items-center gap-2">
                                <input
                                  type="radio"
                                  name="projectType"
                                  className="accent-orange-500"
                                  value={option.value}
                                  checked={projectType === option.value}
                                  onChange={() => {
                                    setProjectType(option.value)
                                    if (option.value === 'RACE') {
                                      setDocumentFile(null)
                                      setExistingDocumentName('')
                                      setExistingDocumentSize(null)
                                    } else {
                                      setRaceProjectDomain('')
                                      setRaceProjectTitle('')
                                      setRaceInfoOpen(false)
                                    }
                                  }}
                                />
                                <span className="text-sm font-semibold">{option.label}</span>
                              </div>
                              <p className="text-xs text-slate-500 mt-2 leading-5">{option.description}</p>
                            </label>
                          ))}
                        </div>
                      </div>
                    )}

                    {submissionStep === 2 && projectType === 'SPONSORED' && (
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <Input
                          label="Sponsor Name"
                          value={sponsorName}
                          onChange={(e) => setSponsorName(e.target.value)}
                          required
                        />
                        <Input
                          label="Sponsor Contact"
                          value={sponsorContact}
                          onChange={(e) => setSponsorContact(e.target.value)}
                        />
                        <div className="md:col-span-2">
                          <Input
                            label="Reference / Notes"
                            value={sponsorReference}
                            onChange={(e) => setSponsorReference(e.target.value)}
                          />
                        </div>
                        <div className="md:col-span-2 grid grid-cols-1 gap-4">
                          <Input
                            label="Project Title"
                            value={title}
                            onChange={(e) => setTitle(e.target.value)}
                            required
                          />
                          <div>
                            <label className="block text-sm font-medium text-slate-700 mb-1">Abstract</label>
                            <textarea
                              value={abstract}
                              onChange={(e) => setAbstract(e.target.value)}
                              rows={5}
                              className="w-full px-3 py-2 border border-slate-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-orange-500"
                              required
                            />
                          </div>
                          <Input
                            label="Tags"
                            value={tags}
                            onChange={(e) => setTags(e.target.value)}
                            helperText="Comma-separated"
                          />
                          <Input
                            label="Keywords"
                            value={keywords}
                            onChange={(e) => setKeywords(e.target.value)}
                            helperText="Comma-separated"
                          />
                          {renderUploadArea()}
                        </div>
                      </div>
                    )}

                    {submissionStep === 2 && projectType === 'RACE' && (
                      <div className="space-y-4">
                        <p className="text-sm font-semibold text-slate-700">Pick one curated RACE project</p>
                        <div className="flex flex-wrap gap-2">
                          {(Object.keys(FILTER_TAB_TO_DOMAIN) as RaceFilterTab[]).map((tab) => (
                            <button
                              key={tab}
                              type="button"
                              onClick={() => {
                                const domain = FILTER_TAB_TO_DOMAIN[tab]
                                setRaceFilterTab(tab)
                                setRaceProjectDomain(domain)
                                setRaceProjectTitle('')
                                setRaceInfoOpen(false)
                              }}
                              className={`px-3 py-1.5 rounded-xl border text-sm font-semibold transition ${
                                raceFilterTab === tab
                                  ? 'bg-orange-50 text-orange-700 border-orange-300'
                                  : 'bg-white text-slate-600 border-slate-200 hover:border-orange-200'
                              }`}
                            >
                              {tab}
                            </button>
                          ))}
                        </div>

                        <div className="space-y-2">
                          {(curatedProjectsByDomain[FILTER_TAB_TO_DOMAIN[raceFilterTab]] || []).map((project) => {
                            const isSelected =
                              raceProjectDomain === FILTER_TAB_TO_DOMAIN[raceFilterTab] &&
                              raceProjectTitle === project.title

                            return (
                              <div
                                key={project.title}
                                className={`rounded-2xl border px-3 py-3 flex items-center justify-between gap-3 transition ${
                                  isSelected
                                    ? 'border-emerald-300 bg-emerald-50'
                                    : 'border-slate-200 bg-white hover:border-orange-200'
                                }`}
                              >
                                <div className="min-w-0">
                                  <p className="text-sm font-semibold text-slate-900 truncate">{project.title}</p>
                                  <p className="text-xs text-slate-500 mt-1 truncate">{project.tags.join(', ')}</p>
                                </div>
                                <div className="flex gap-2">
                                  <Button
                                    type="button"
                                    variant="secondary"
                                    size="sm"
                                    className="px-2.5"
                                    title="Info"
                                    onClick={() => {
                                      setRaceProjectDomain(FILTER_TAB_TO_DOMAIN[raceFilterTab])
                                      setRaceProjectTitle(project.title)
                                      setRaceInfoOpen(true)
                                    }}
                                  >
                                    <Info className="w-4 h-4" />
                                  </Button>
                                  <Button
                                    type="button"
                                    size="sm"
                                    className="px-2.5"
                                    title={isSelected ? 'Unselect' : 'Select'}
                                    onClick={() => {
                                      const domain = FILTER_TAB_TO_DOMAIN[raceFilterTab]
                                      const currentlySelected =
                                        raceProjectDomain === domain && raceProjectTitle === project.title
                                      if (currentlySelected) {
                                        setRaceProjectTitle('')
                                        setRaceInfoOpen(false)
                                      } else {
                                        setRaceProjectDomain(domain)
                                        setRaceProjectTitle(project.title)
                                      }
                                    }}
                                  >
                                    {isSelected ? <X className="w-4 h-4" /> : <Check className="w-4 h-4" />}
                                  </Button>
                                </div>
                              </div>
                            )
                          })}
                        </div>
                      </div>
                    )}

                    {submissionStep === 2 && projectType === 'OTHERS' && (
                      <div className="grid grid-cols-1 gap-4">
                        <Input
                          label="Project Title"
                          value={title}
                          onChange={(e) => setTitle(e.target.value)}
                          required
                        />
                        <div>
                          <label className="block text-sm font-medium text-slate-700 mb-1">Abstract</label>
                          <textarea
                            value={abstract}
                            onChange={(e) => setAbstract(e.target.value)}
                            rows={5}
                            className="w-full px-3 py-2 border border-slate-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-orange-500"
                            required
                          />
                        </div>
                        <Input
                          label="Tags"
                          value={tags}
                          onChange={(e) => setTags(e.target.value)}
                          helperText="Comma-separated"
                        />
                        <Input
                          label="Keywords"
                          value={keywords}
                          onChange={(e) => setKeywords(e.target.value)}
                          helperText="Comma-separated"
                        />
                        {renderUploadArea()}
                      </div>
                    )}

                    {submissionStep === 3 && (
                      <div className="space-y-4">
                        <div className="rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3">
                          <p className="text-xs uppercase tracking-wide text-slate-500">Summary</p>
                          <p className="mt-1 text-sm font-semibold text-slate-800">
                            Source: {projectType === 'SPONSORED' ? 'Sponsored' : projectType === 'RACE' ? 'RACE' : 'Others'}
                          </p>
                          <p className="text-sm text-slate-600 mt-1">
                            {projectType === 'RACE'
                              ? raceProjectTitle || 'No curated project selected yet.'
                              : title || 'No project title added yet.'}
                          </p>
                        </div>

                        {projectType !== 'RACE' ? (
                          <div className="rounded-2xl border border-slate-200 bg-white px-4 py-3">
                            <p className="text-sm font-semibold text-slate-800">Document</p>
                            <p className="text-xs text-slate-500 mt-1">
                              {activeDocument
                                ? `${activeDocument.name} (${Math.max(1, Math.round(activeDocument.size / 1024))} KB)`
                                : 'No document uploaded'}
                            </p>
                          </div>
                        ) : (
                          <div className="rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3">
                            <p className="text-sm font-semibold text-emerald-800">RACE selection ready</p>
                            <p className="text-xs text-emerald-700 mt-1">
                              Upload is hidden for RACE since project details come from curated list.
                            </p>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                </fieldset>

                <div className="flex items-center justify-between gap-3">
                  <Button
                    type="button"
                    variant="secondary"
                    onClick={handlePreviousStep}
                    disabled={!canEditSubmission || submissionStep === 1}
                  >
                    Back
                  </Button>
                  <div className="flex items-center gap-2">
                    {submissionStep < totalSubmissionSteps ? (
                      <Button
                        type="button"
                        onClick={handleNextStep}
                        disabled={!canEditSubmission}
                      >
                        Next
                      </Button>
                    ) : (
                      <Button type="submit" isLoading={isSaving} disabled={!canEditSubmission}>
                        {reviewStatus === 'CHANGES_REQUESTED' || reviewStatus === 'REJECTED'
                          ? 'Resubmit CAPSTONE 1'
                          : 'Submit CAPSTONE 1'}
                      </Button>
                    )}
                  </div>
                </div>
              </form>
              ) : (
                <div className="space-y-5">
                  <div className="wizard-step-panel rounded-2xl border border-amber-200 bg-amber-50/60 p-5">
                    <div className="flex gap-3">
                      <div className="w-10 h-10 rounded-xl bg-white border border-amber-200 flex items-center justify-center text-amber-700 shrink-0">
                        <LockKeyhole className="w-5 h-5" />
                      </div>
                      <div>
                        <p className="text-sm font-semibold text-slate-900">Submission is under admin review</p>
                        <p className="mt-1 text-sm text-slate-700 leading-6">
                          Your submission is with admin for review. You cannot edit or resubmit until admin posts a decision.
                        </p>
                        {latestReviewComment && (
                          <p className="mt-2 text-xs text-slate-600">
                            Latest admin comment: &quot;{latestReviewComment.comment}&quot; by {latestReviewComment.adminUsername}
                          </p>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="wizard-step-panel rounded-2xl border border-slate-200 bg-slate-50 p-4">
                    <p className="text-xs uppercase tracking-wide text-slate-500">Submitted Details</p>
                    <div className="mt-3 grid grid-cols-1 md:grid-cols-2 gap-3 text-sm">
                      <div className="rounded-xl border border-slate-200 bg-white px-3 py-2">
                        <p className="text-xs text-slate-500">Source</p>
                        <p className="mt-1 font-semibold text-slate-800">
                          {projectType === 'SPONSORED' ? 'Sponsored' : projectType === 'RACE' ? 'RACE' : 'Others'}
                        </p>
                      </div>
                      <div className="rounded-xl border border-slate-200 bg-white px-3 py-2">
                        <p className="text-xs text-slate-500">Title</p>
                        <p className="mt-1 font-semibold text-slate-800">
                          {projectType === 'RACE' ? raceProjectTitle || 'Not selected' : title || 'Not added'}
                        </p>
                      </div>
                      <div className="rounded-xl border border-slate-200 bg-white px-3 py-2">
                        <p className="text-xs text-slate-500">Document</p>
                        <p className="mt-1 font-semibold text-slate-800">
                          {projectType === 'RACE'
                            ? 'Not required for RACE'
                            : activeDocument
                              ? `${activeDocument.name} (${Math.max(1, Math.round(activeDocument.size / 1024))} KB)`
                              : 'No document'}
                        </p>
                      </div>
                      <div className="rounded-xl border border-slate-200 bg-white px-3 py-2">
                        <p className="text-xs text-slate-500">Status</p>
                        <p className="mt-1 font-semibold text-slate-800">{statusLabel[reviewStatus]}</p>
                      </div>
                    </div>
                  </div>

                  <div className="wizard-step-panel border-t border-slate-200 pt-4">
                    <button
                      type="button"
                      className="w-full flex items-center justify-between text-left"
                      onClick={() => setReviewTimelineOpen((open) => !open)}
                    >
                      <div>
                        <p className="text-sm font-semibold text-slate-900">Review Timeline</p>
                        <p className="text-xs text-slate-500 mt-0.5">
                          {reviewComments.length === 0
                            ? 'No comments yet'
                            : `${reviewComments.length} review update${reviewComments.length > 1 ? 's' : ''}`}
                        </p>
                      </div>
                      {reviewTimelineOpen ? (
                        <ChevronUp className="w-4 h-4 text-slate-500" />
                      ) : (
                        <ChevronDown className="w-4 h-4 text-slate-500" />
                      )}
                    </button>

                    {reviewTimelineOpen && (
                      <div className="pt-3 space-y-2">
                        {reviewComments.length === 0 ? (
                          <p className="text-sm text-slate-500">No review comments yet.</p>
                        ) : (
                          reviewComments.map((item) => (
                            <div key={item.id} className="rounded-xl bg-slate-50 border border-slate-200 px-3 py-2">
                              <p className="text-xs text-slate-500">
                                {item.decision.replace('_', ' ')} by {item.adminUsername} on{' '}
                                {new Date(item.createdAt).toLocaleDateString()}
                              </p>
                              <p className="text-sm text-slate-800 mt-1">{item.comment}</p>
                            </div>
                          ))
                        )}
                      </div>
                    )}
                  </div>

                </div>
              )}
            </CardContent>
          </Card>
        </div>

        <div className="space-y-6">
          <Card className="animate-enter border border-slate-200 shadow-sm">
            <CardHeader className="border-b-0 bg-white">
              <CardTitle className="flex items-center justify-between gap-3">
                <span>Milestones</span>
                <span className="text-xs font-semibold px-2.5 py-1 rounded-full border border-orange-200 bg-orange-50 text-orange-700">
                  {milestoneProgressPercent}% complete
                </span>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="rounded-xl border border-slate-200 bg-slate-50 p-3">
                <p className="text-[11px] uppercase tracking-wide text-slate-500">Current Milestone</p>
                <p className="mt-1 text-sm font-semibold text-slate-900">
                  {currentMilestone ? currentMilestone.title : 'All milestones completed'}
                </p>
                <div className="mt-3 h-2 rounded-full bg-slate-200 overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-orange-500 to-amber-500 transition-all duration-500"
                    style={{ width: `${milestoneProgressPercent}%` }}
                  />
                </div>
                <p className="mt-2 text-xs text-slate-500">
                  {completedMilestones}/{milestones.length} milestones completed. Updated by admin.
                </p>
              </div>

              {milestones.map((item) => (
                <div
                  key={item.id}
                  className={`w-full rounded-xl border px-3 py-2 text-left flex items-center justify-between ${
                    item.completed
                      ? 'border-emerald-200 bg-emerald-50'
                      : 'border-slate-200 bg-white'
                  }`}
                >
                  <div>
                    <p className="text-sm font-medium text-slate-800">{item.title}</p>
                    <p className="text-xs text-slate-500">Admin managed</p>
                  </div>
                  {item.completed ? (
                    <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                  ) : (
                    <CircleDashed className="w-4 h-4 text-orange-400" />
                  )}
                </div>
              ))}
            </CardContent>
          </Card>

        </div>
      </div>

      <Modal
        isOpen={raceInfoOpen && Boolean(selectedRaceProject)}
        onClose={() => setRaceInfoOpen(false)}
        title="Curated Project Details"
        size="lg"
      >
        {selectedRaceProject && (
          <div className="space-y-4">
            <div>
              <p className="text-xs uppercase tracking-wide text-slate-500">Title</p>
              <p className="text-sm font-semibold text-slate-900 mt-1">{selectedRaceProject.title}</p>
            </div>
            <div>
              <p className="text-xs uppercase tracking-wide text-slate-500">Abstract</p>
              <p className="text-sm text-slate-800 mt-1 leading-relaxed">{selectedRaceProject.abstract}</p>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <div>
                <p className="text-xs uppercase tracking-wide text-slate-500">Tags</p>
                <p className="text-sm text-slate-800 mt-1">{selectedRaceProject.tags.join(', ')}</p>
              </div>
              <div>
                <p className="text-xs uppercase tracking-wide text-slate-500">Keywords</p>
                <p className="text-sm text-slate-800 mt-1">{selectedRaceProject.keywords.join(', ')}</p>
              </div>
            </div>
          </div>
        )}
      </Modal>
    </div>
  )
}
