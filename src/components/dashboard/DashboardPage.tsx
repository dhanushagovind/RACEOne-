'use client'

import { ChangeEvent, FormEvent, useEffect, useMemo, useState } from 'react'
import { addDays, format, subDays } from 'date-fns'
import { motion } from 'framer-motion'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import {
  Eye,
  Lock,
  UploadCloud,
  Play,
  ChevronRight,
} from 'lucide-react'
import Button from '@/components/ui/Button'
import { Modal } from '@/components/ui/Modal'
import { useToast } from '@/components/ui/Toast'
import { StatsCard } from '@/components/dashboard/StatsCard'
import { ProgressCard } from '@/components/dashboard/ProgressCard'
import { CalendarWidget, type CalendarEvent } from '@/components/dashboard/CalendarWidget'
import { TaskList } from '@/components/dashboard/TaskList'
import { RACE_DOMAINS, type RaceDomain } from '@/lib/curated-projects'

type ReviewStatus = 'PENDING' | 'APPROVED' | 'REJECTED' | 'CHANGES_REQUESTED'
type ProjectType = 'SPONSORED' | 'RACE' | 'OTHERS'

type SubmissionPayload = {
  projectType: ProjectType
  raceProjectDomain: string | null
  raceProjectTitle: string | null
  title: string
  abstract: string
  tags: string[]
  keywords: string[]
  sponsorName: string | null
  sponsorContact: string | null
  sponsorReference: string | null
  documentName: string | null
  reviewStatus: ReviewStatus
  reviewComments: Array<{ id: number; comment: string; createdAt: string; adminUsername: string }>
  cap1Approved: boolean
  cap1Completed: boolean
  capstone1Status: 'NOT_STARTED' | 'SUBMITTED' | 'APPROVED'
  capstone1GithubLink: string
  capstone1LiveLink: string
  capstone2Status: 'NOT_STARTED' | 'SUBMITTED' | 'CHANGES_REQUESTED' | 'APPROVED'
  capstone2Comment: string
  capstone2GithubLink: string
  capstone2LiveLink: string
  mentor: { name: string; phone: string; linkedin: string; team: string }
  viva: { scheduledAt: string | null; notes: string }
  pipeline: {
    capstone2Unlocked: boolean
    publicationUnlocked: boolean
    capstone2: string
    publication: string
  }
}

type ExploreProject = {
  id: number | null
  domain: RaceDomain
  title: string
  abstract: string
  tags: string[]
  keywords: string[]
}

type ManagerStage = 'CAP1' | 'CAP2' | null

export function StudentDashboardPage() {
  const router = useRouter()
  const { addToast } = useToast()

  const [tab, setTab] = useState('Active')
  const [loading, setLoading] = useState(true)
  const [submissionLoading, setSubmissionLoading] = useState(true)
  const [submission, setSubmission] = useState<SubmissionPayload | null>(null)
  const [activeManager, setActiveManager] = useState<ManagerStage>(null)
  const [isSaving, setIsSaving] = useState(false)

  const [projectType, setProjectType] = useState<ProjectType>('OTHERS')
  const [sponsorName, setSponsorName] = useState('')
  const [sponsorContact, setSponsorContact] = useState('')
  const [sponsorReference, setSponsorReference] = useState('')
  const [title, setTitle] = useState('')
  const [abstract, setAbstract] = useState('')
  const [tags, setTags] = useState('')
  const [keywords, setKeywords] = useState('')
  const [cap1Document, setCap1Document] = useState<File | null>(null)

  const [raceProjects, setRaceProjects] = useState<ExploreProject[]>([])
  const [raceDomain, setRaceDomain] = useState<RaceDomain>('Artificial Intelligence')
  const [raceTitle, setRaceTitle] = useState('')

  const [cap2GithubLink, setCap2GithubLink] = useState('')
  const [cap2LiveLink, setCap2LiveLink] = useState('')
  const [cap2Files, setCap2Files] = useState<File[]>([])

  const canEditCap1 = !submission || submission.reviewStatus === 'REJECTED' || submission.reviewStatus === 'CHANGES_REQUESTED'
  const cap2Unlocked = Boolean(submission?.pipeline?.capstone2Unlocked)
  const publicationUnlocked = Boolean(submission?.pipeline?.publicationUnlocked)

  const cap1Progress = useMemo(() => {
    if (!submission) return 0
    if (submission.cap1Completed) return 100
    if (submission.reviewStatus === 'APPROVED') {
      if (submission.capstone1Status === 'SUBMITTED' || submission.capstone1Status === 'APPROVED') return 80
      return 60 // Proposal approved, waiting for report/final docs
    }
    if (submission.reviewStatus === 'PENDING') return 40
    if (submission.reviewStatus === 'CHANGES_REQUESTED') return 25
    if (submission.reviewStatus === 'REJECTED') return 10
    return 0
  }, [submission])

  const cap2Progress = useMemo(() => {
    if (!cap2Unlocked) return 0
    if (submission?.capstone2Status === 'APPROVED') return 100
    if (submission?.capstone2Status === 'SUBMITTED') return 50
    if (submission?.capstone2Status === 'CHANGES_REQUESTED') return 25
    return 0
  }, [submission, cap2Unlocked])

  const pubProgress = useMemo(() => {
    if (!publicationUnlocked) return 0
    const pub = submission?.pipeline?.publication
    if (pub === 'PUBLISHED') return 100
    if (pub === 'SUBMITTED') return 60
    return 10
  }, [submission, publicationUnlocked])

  // Which stage is the student currently in?
  const activeStage = useMemo(() => {
    if (!submission || !submission.cap1Completed) return 'CAP1'
    if (!publicationUnlocked) return 'CAP2'
    return 'PUB'
  }, [submission, publicationUnlocked])

  const activeProgress = useMemo(() => {
    if (activeStage === 'CAP1') return cap1Progress
    if (activeStage === 'CAP2') return cap2Progress
    return pubProgress
  }, [activeStage, cap1Progress, cap2Progress, pubProgress])

  const activeStageBadge = useMemo(() => {
    if (activeStage === 'CAP1') return 'CAPSTONE 1'
    if (activeStage === 'CAP2') return 'CAPSTONE 2'
    return 'PUBLICATION'
  }, [activeStage])

  const activeStatusLabel = useMemo(() => {
    if (activeStage === 'CAP1') {
      if (!submission) return 'DRAFT'
      if (submission.reviewStatus === 'APPROVED') {
        if (submission.capstone1Status === 'SUBMITTED') return 'REPORT SUBMITTED'
        if (submission.capstone1Status === 'APPROVED') return 'REPORT APPROVED'
        return 'REPORT PENDING'
      }
      return submission.reviewStatus.replace('_', ' ')
    }
    if (activeStage === 'CAP2') return String(submission?.capstone2Status || 'NOT STARTED').replace('_', ' ')
    return String(submission?.pipeline?.publication || 'DRAFT')
  }, [activeStage, submission])

  const activeStatusTone = useMemo(() => {
    if (activeStage === 'CAP1') {
      if (!submission) return 'neutral' as const
      if (submission.reviewStatus === 'PENDING') return 'pending' as const
      if (submission.reviewStatus === 'REJECTED') return 'rejected' as const
      if (submission.reviewStatus === 'CHANGES_REQUESTED') return 'changes' as const
      if (submission.reviewStatus === 'APPROVED') {
        if (submission.capstone1Status === 'SUBMITTED') return 'pending' as const
        return 'approved' as const // Proposal approved, prompt for final docs
      }
      return 'neutral' as const
    }
    if (activeStage === 'CAP2') {
      const s = submission?.capstone2Status
      if (s === 'APPROVED') return 'approved' as const
      if (s === 'SUBMITTED') return 'pending' as const
      if (s === 'CHANGES_REQUESTED') return 'changes' as const
      return 'neutral' as const
    }
    return 'neutral' as const
  }, [activeStage, submission])

  const projectTitle = useMemo(() => {
    const name = submission?.title?.trim()
    return name && name.length > 0 ? name : 'No capstone project selected yet'
  }, [submission?.title])

  const projectTitlePreview = useMemo(() => {
    return projectTitle.length > 64 ? `${projectTitle.slice(0, 64).trim()}...` : projectTitle
  }, [projectTitle])

  const projectAbstractPreview = useMemo(() => {
    const text = submission?.abstract?.trim()
    if (!text) return 'Submit CAPSTONE 1 proposal to start tracking.'
    return text.length > 86 ? `${text.slice(0, 86).trim()}...` : text
  }, [submission?.abstract])

  const statusBadge = useMemo(() => {
    if (!submission) return 'DRAFT'
    return submission.reviewStatus.replace('_', ' ')
  }, [submission])

  const statusBadgeTone = useMemo(() => {
    if (!submission) return 'neutral' as const
    if (submission.reviewStatus === 'PENDING') return 'pending' as const
    if (submission.reviewStatus === 'APPROVED') return 'approved' as const
    if (submission.reviewStatus === 'REJECTED') return 'rejected' as const
    if (submission.reviewStatus === 'CHANGES_REQUESTED') return 'changes' as const
    return 'neutral' as const
  }, [submission])

  const topActionLabel = useMemo(() => {
    if (!submission || canEditCap1) return 'Open CAPSTONE 1'
    if (submission.reviewStatus === 'APPROVED' && !submission.cap1Completed) return 'Upload Final Docs'
    if (cap2Unlocked && submission.mentor?.name) return 'Open CAPSTONE 2'
    if (publicationUnlocked) return 'Open Publication'
    return 'Resume'
  }, [submission, canEditCap1, cap2Unlocked, publicationUnlocked])

  const handleTopAction = () => {
    if (!submission || canEditCap1) {
      router.push('/dashboard/capstone-1')
      return
    }
    if (submission.reviewStatus === 'APPROVED' && !submission.cap1Completed) {
      router.push('/dashboard/capstone-1')
      return
    }
    if (publicationUnlocked) {
      router.push('/dashboard/publication')
      return
    }
    if (cap2Unlocked && submission.mentor?.name) {
      router.push('/dashboard/capstone-2')
      return
    }
    router.push('/dashboard/capstone-1')
  }

  const fetchSubmission = async () => {
    setSubmissionLoading(true)
    try {
      const response = await fetch('/api/v1/me/capstones/1')
      const data = await response.json()
      if (response.ok && data?.success) {
        setSubmission(data.data)
      }
    } catch {
      addToast('error', 'Failed to load capstone submission')
    } finally {
      setSubmissionLoading(false)
    }
  }

  const fetchRaceProjects = async (domain: RaceDomain) => {
    try {
      const response = await fetch(`/api/v1/projects?page=1&limit=50&domain=${encodeURIComponent(domain)}`)
      const data = await response.json()
      if (response.ok && data?.success && Array.isArray(data.data)) {
        setRaceProjects(
          data.data.map((item: ExploreProject) => ({
            id: item.id,
            domain: item.domain,
            title: item.title,
            abstract: item.abstract,
            tags: Array.isArray(item.tags) ? item.tags : [],
            keywords: Array.isArray(item.keywords) ? item.keywords : [],
          }))
        )
      }
    } catch {
      setRaceProjects([])
    }
  }

  useEffect(() => {
    const timer = setTimeout(() => setLoading(false), 600)
    fetchSubmission()
    return () => clearTimeout(timer)
  }, [])

  useEffect(() => {
    if (projectType === 'RACE') {
      fetchRaceProjects(raceDomain)
    }
  }, [projectType, raceDomain])

  useEffect(() => {
    if (!submission) {
      setProjectType('OTHERS')
      setSponsorName('')
      setSponsorContact('')
      setSponsorReference('')
      setTitle('')
      setAbstract('')
      setTags('')
      setKeywords('')
      setRaceTitle('')
      setCap2GithubLink('')
      setCap2LiveLink('')
      return
    }

    setProjectType(submission.projectType)
    setSponsorName(submission.sponsorName || '')
    setSponsorContact(submission.sponsorContact || '')
    setSponsorReference(submission.sponsorReference || '')
    setTitle(submission.title || '')
    setAbstract(submission.abstract || '')
    setTags(Array.isArray(submission.tags) ? submission.tags.join(', ') : '')
    setKeywords(Array.isArray(submission.keywords) ? submission.keywords.join(', ') : '')
    if (submission.raceProjectDomain && RACE_DOMAINS.includes(submission.raceProjectDomain as RaceDomain)) {
      setRaceDomain(submission.raceProjectDomain as RaceDomain)
    }
    setRaceTitle(submission.raceProjectTitle || '')
    setCap2GithubLink(submission.capstone2GithubLink || '')
    setCap2LiveLink(submission.capstone2LiveLink || '')
  }, [submission])

  const selectedRaceProject = useMemo(
    () => raceProjects.find((project) => project.title === raceTitle) || null,
    [raceProjects, raceTitle]
  )

  const taskItems = useMemo(() => {
    if (!submission) {
      return [
        {
          id: '1',
          title: 'Start CAPSTONE 1 proposal',
          subtitle: 'Open CAPSTONE 1 and submit your proposal details',
          type: 'Review' as const,
        },
        {
          id: '2',
          title: 'Select your project source',
          subtitle: 'Choose Sponsored, RACE, or Others',
          type: 'Assignment' as const,
        },
        {
          id: '3',
          title: 'Wait for admin review',
          subtitle: 'CAPSTONE 2 unlocks only after CAPSTONE 1 approval',
          type: 'Test' as const,
        },
      ]
    }

    return [
      {
        id: '1',
        title: submission.reviewStatus === 'PENDING' ? 'Wait for CAPSTONE 1 review' : 'Prepare CAPSTONE 2 report',
        subtitle:
          submission.reviewStatus === 'PENDING'
            ? 'Admin decision pending'
            : 'Upload files + links in CAPSTONE 2 workspace',
        type: 'Review' as const,
      },
      {
        id: '2',
        title: 'Check mentor details',
        subtitle: submission.mentor?.name ? `Assigned: ${submission.mentor.name}` : 'Mentor not assigned yet',
        type: 'Assignment' as const,
      },
      {
        id: '3',
        title: 'Track viva updates',
        subtitle: submission.pipeline?.publicationUnlocked ? 'Publication unlocked' : 'Will unlock after CAPSTONE 2 approval',
        type: 'Test' as const,
      },
    ]
  }, [submission])

  const calendarEvents = useMemo<CalendarEvent[]>(() => {
    if (!submission) return []
    const today = new Date()
    const items: CalendarEvent[] = []

    if (submission?.reviewStatus === 'APPROVED') {
      items.push({
        id: 's-3',
        date: format(subDays(today, 1), 'yyyy-MM-dd'),
        type: 'decision',
        title: 'CAPSTONE 1 approved',
        actor: 'admin',
        timeLabel: '09:40 AM',
      })
    }

    if (submission?.mentor?.name) {
      items.push({
        id: 's-4',
        date: format(today, 'yyyy-MM-dd'),
        type: 'milestone',
        title: `Mentor assigned: ${submission.mentor.name}`,
        actor: 'system',
        timeLabel: '11:15 AM',
      })
    }

    if (submission?.pipeline?.publicationUnlocked) {
      items.push({
        id: 's-5',
        date: format(addDays(today, 2), 'yyyy-MM-dd'),
        type: 'viva',
        title: 'Publication stage unlocked',
        actor: 'system',
        timeLabel: 'Upcoming',
      })
    }

    return items
  }, [submission])

  const stageRows = useMemo(
    () => [
      {
        id: 'cap1',
        title: 'CAPSTONE 1 Submission',
        subtitle: 'Proposal, final docs & viva',
        progress: cap1Progress,
        status: submission 
          ? (submission.cap1Completed ? 'COMPLETED' : submission.reviewStatus === 'APPROVED' ? (submission.capstone1Status === 'SUBMITTED' ? 'FINAL DOCS SUBMITTED' : 'PROPOSAL APPROVED') : submission.reviewStatus.replace('_', ' ')) 
          : 'Not Started',
        actionLabel: canEditCap1 ? (submission ? 'Resubmit' : 'Start') : submission?.reviewStatus === 'APPROVED' && !submission?.cap1Completed ? 'Upload Docs' : 'View',
        locked: false,
      },
      {
        id: 'cap2',
        title: 'CAPSTONE 2 Report',
        subtitle: 'Report + PPT submission',
        progress: cap2Progress,
        status: !cap2Unlocked ? 'Locked' : String(submission?.capstone2Status || 'NOT STARTED').replace('_', ' '),
        actionLabel: cap2Unlocked ? 'Open' : 'Locked',
        locked: !cap2Unlocked,
      },
      {
        id: 'publication',
        title: 'Publication Track',
        subtitle: 'Paper preparation and submission',
        progress: pubProgress,
        status: !publicationUnlocked ? 'Locked' : String(submission?.pipeline?.publication || 'DRAFT'),
        actionLabel: publicationUnlocked ? 'Open' : 'Locked',
        locked: !publicationUnlocked,
      },
    ],
    [submission, canEditCap1, cap2Unlocked, publicationUnlocked, cap1Progress, cap2Progress, pubProgress]
  )

  const handleOpenStage = (stageId: string) => {
    if (stageId === 'cap1') {
      router.push('/dashboard/capstone-1')
      return
    }

    if (stageId === 'cap2') {
      if (!cap2Unlocked) {
        addToast('info', 'CAPSTONE 2 is locked until CAPSTONE 1 is approved.')
        return
      }
      router.push('/dashboard/capstone-2')
      return
    }

    if (stageId === 'publication') {
      if (!publicationUnlocked) {
        addToast('info', 'Publication is locked until CAPSTONE 2 is approved.')
        return
      }
      router.push('/dashboard/publication')
    }
  }

  const onCap1File = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0] || null
    if (!file) return
    if (file.size > 15 * 1024 * 1024) {
      addToast('error', 'CAPSTONE 1 file must be under 15MB')
      return
    }
    setCap1Document(file)
  }

  const onCap2Files = (event: ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(event.target.files || [])
    if (files.length === 0) return
    setCap2Files((prev) => [...prev, ...files])
  }

  const submitCap1 = async (event: FormEvent) => {
    event.preventDefault()
    if (!canEditCap1) {
      addToast('info', 'CAPSTONE 1 is locked while under review.')
      return
    }

    if (projectType === 'RACE' && !raceTitle) {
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
      formData.set('sponsorName', sponsorName)
      formData.set('sponsorContact', sponsorContact)
      formData.set('sponsorReference', sponsorReference)

      if (projectType === 'RACE') {
        formData.set('raceProjectDomain', raceDomain)
        formData.set('raceProjectTitle', raceTitle)
      } else {
        formData.set('title', title)
        formData.set('abstract', abstract)
        formData.set('tags', tags)
        formData.set('keywords', keywords)
      }

      if (cap1Document && projectType !== 'RACE') {
        formData.set('document', cap1Document)
      }

      const response = await fetch('/api/v1/me/capstones/1', {
        method: 'POST',
        body: formData,
      })
      const data = await response.json()

      if (!response.ok || !data?.success) {
        throw new Error(data?.error || 'Failed to submit CAPSTONE 1')
      }

      addToast('success', data?.message || 'CAPSTONE 1 submitted for review')
      setCap1Document(null)
      setActiveManager(null)
      await fetchSubmission()
    } catch (error) {
      addToast('error', error instanceof Error ? error.message : 'Failed to submit CAPSTONE 1')
    } finally {
      setIsSaving(false)
    }
  }

  const submitCap2 = async (event: FormEvent) => {
    event.preventDefault()

    if (!cap2Unlocked) {
      addToast('error', 'CAPSTONE 2 is still locked')
      return
    }

    if (!submission?.mentor?.name) {
      addToast('error', 'Mentor is not assigned yet.')
      return
    }

    if (!cap2GithubLink.trim() && !cap2LiveLink.trim() && cap2Files.length === 0) {
      addToast('error', 'Upload at least one file or add GitHub/live link')
      return
    }

    setIsSaving(true)
    try {
      const formData = new FormData()
      formData.set('phase', 'CAPSTONE_2')
      formData.set('capstone2GithubLink', cap2GithubLink)
      formData.set('capstone2LiveLink', cap2LiveLink)
      for (const file of cap2Files) {
        formData.append('capstone2Assets', file)
      }

      const response = await fetch('/api/v1/me/capstones/1', { method: 'POST', body: formData })
      const data = await response.json()
      if (!response.ok || !data?.success) {
        throw new Error(data?.error || 'Failed to submit CAPSTONE 2')
      }

      addToast('success', data?.message || 'CAPSTONE 2 submitted for review')
      setCap2Files([])
      setActiveManager(null)
      await fetchSubmission()
    } catch (error) {
      addToast('error', error instanceof Error ? error.message : 'Failed to submit CAPSTONE 2')
    } finally {
      setIsSaving(false)
    }
  }

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 items-start gap-4 xl:grid-cols-[minmax(0,1.55fr)_320px]">
        <div className="space-y-4">
          <ProgressCard
            title={projectTitlePreview}
            subtitle={projectAbstractPreview}
            progress={activeProgress}
            badges={[
              { label: activeStageBadge, tone: 'neutral' },
              { label: activeStatusLabel, tone: activeStatusTone },
            ]}
            actionLabel={topActionLabel}
            onAction={handleTopAction}
          />

          <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
            {loading || submissionLoading
              ? Array.from({ length: 3 }).map((_, index) => (
                  <div key={index} className="h-44 animate-pulse rounded-2xl border border-slate-200 bg-slate-100 dark:border-slate-700 dark:bg-slate-800" />
                ))
              : (
                <>
                  <StatsCard
                    title="CAPSTONE 1"
                    value={
                      submission 
                        ? (submission.cap1Completed ? 'Completed' : submission.reviewStatus === 'APPROVED' ? (submission.capstone1Status === 'SUBMITTED' ? 'Under Review' : 'Final Docs') : String(submission.reviewStatus).replace('_', ' ')) 
                        : 'Not Started'
                    }
                    subtitle={
                      submission?.cap1Completed ? 'Viva & final docs approved' : submission?.reviewStatus === 'APPROVED' ? 'Awaiting final docs verification' : 'Proposal review'
                    }
                    progress={cap1Progress}
                    tone="orange"
                  />
                  <StatsCard
                    title="CAPSTONE 2"
                    value={cap2Unlocked ? String(submission?.capstone2Status || 'NOT STARTED').replace('_', ' ') : 'Locked'}
                    subtitle={
                      !cap2Unlocked
                        ? 'Complete CAPSTONE 1 first'
                        : !submission?.mentor?.name
                          ? 'Waiting for mentor'
                          : 'Report + PPT submission'
                    }
                    progress={cap2Progress}
                    tone="rose"
                  />
                  <StatsCard
                    title="Publication"
                    value={publicationUnlocked ? String(submission?.pipeline?.publication || 'DRAFT') : 'Locked'}
                    subtitle={publicationUnlocked ? 'Paper preparation track' : 'Complete CAPSTONE 2 first'}
                    progress={pubProgress}
                    tone="emerald"
                  />
                </>
              )}
          </div>

          <motion.section
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, delay: 0.08 }}
            className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-700 dark:bg-slate-900"
          >
            <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
              <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-100">Capstone Stages</h2>
              <div className="inline-flex items-center gap-1 rounded-md bg-slate-50 p-1 dark:bg-slate-800">
                {['Active', 'Completed'].map((item) => (
                  <button
                    key={item}
                    type="button"
                    onClick={() => setTab(item)}
                    className={`rounded-md border border-transparent px-3 py-1.5 text-xs font-semibold transition ${
                      tab === item
                        ? 'bg-white text-orange-700 shadow-sm dark:bg-slate-900'
                        : 'text-slate-600 hover:border-slate-200 hover:bg-white hover:text-orange-700 dark:text-slate-300 dark:hover:border-slate-700 dark:hover:bg-slate-900'
                    }`}
                  >
                    {item}
                  </button>
                ))}
              </div>
            </div>

            <div className="overflow-hidden rounded-md border border-slate-200 dark:border-slate-700">
              <div className="hidden grid-cols-[minmax(0,2fr)_minmax(0,1.2fr)_minmax(0,0.8fr)_72px] gap-3 border-b border-slate-200 bg-slate-50 px-4 py-2 text-xs font-semibold uppercase tracking-wide text-slate-500 dark:border-slate-700 dark:bg-slate-800/70 md:grid">
                <span>Stage</span>
                <span>Progress</span>
                <span>Status</span>
                <span>Action</span>
              </div>

              <div className="divide-y divide-slate-200 dark:divide-slate-700">
                {(loading || submissionLoading ? [] : stageRows)
                  .filter((row) => (tab === 'Completed' ? row.progress >= 100 : row.progress < 100))
                  .map((row, idx) => (
                    <motion.div
                      key={row.id}
                      initial={{ opacity: 0, x: -10 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ duration: 0.3, delay: 0.04 * idx }}
                      className={`grid gap-3 px-4 py-3 md:grid-cols-[minmax(0,2fr)_minmax(0,1.2fr)_minmax(0,0.8fr)_72px] md:items-center ${
                        row.locked ? 'opacity-50' : ''
                      }`}
                    >
                      <div className="min-w-0">
                        <p className="truncate text-sm font-semibold text-slate-900 dark:text-slate-100">{row.title}</p>
                        <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">{row.subtitle}</p>
                      </div>
                      <div className="flex items-center gap-2">
                        <div className="h-2 w-full rounded-full bg-slate-100 dark:bg-slate-800">
                          <motion.div
                            initial={{ width: 0 }}
                            animate={{ width: `${row.progress}%` }}
                            transition={{ duration: 0.6 }}
                            className="h-full rounded-full bg-gradient-to-r from-orange-500 to-amber-500"
                          />
                        </div>
                        <p className="w-10 shrink-0 text-xs font-medium text-slate-500 dark:text-slate-400">{row.progress}%</p>
                      </div>
                      <span className={`inline-flex w-fit rounded-md border px-2 py-0.5 text-[11px] font-semibold ${
                        row.locked
                          ? 'border-slate-200 bg-slate-50 text-slate-500 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-400'
                          : 'border-orange-200 bg-orange-50 text-orange-700 dark:border-orange-900/30 dark:bg-orange-900/10 dark:text-orange-300'
                      }`}>
                        {row.status}
                      </span>
                      <button
                        type="button"
                        onClick={() => handleOpenStage(row.id)}
                        className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-transparent text-slate-700 transition hover:border-orange-300 hover:bg-white hover:text-orange-700 dark:text-slate-300 dark:hover:border-slate-700 dark:hover:bg-slate-900"
                        aria-label={row.actionLabel === 'Locked' ? 'Locked' : 'View'}
                        title={row.actionLabel === 'Locked' ? 'Locked' : 'View'}
                      >
                        {row.actionLabel === 'Locked' ? <Lock className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                      </button>
                    </motion.div>
                  ))}
                {(loading || submissionLoading) &&
                  Array.from({ length: 3 }).map((_, idx) => (
                    <div key={`row-skeleton-${idx}`} className="grid gap-3 px-4 py-4 md:grid-cols-[minmax(0,2fr)_minmax(0,1.2fr)_minmax(0,0.8fr)_72px]">
                      <div className="h-4 w-5/6 animate-pulse rounded bg-slate-100 dark:bg-slate-800" />
                      <div className="h-2 animate-pulse rounded bg-slate-100 dark:bg-slate-800" />
                      <div className="h-5 w-20 animate-pulse rounded bg-slate-100 dark:bg-slate-800" />
                      <div className="h-7 w-14 animate-pulse rounded bg-slate-100 dark:bg-slate-800" />
                    </div>
                  ))}
              </div>
            </div>
          </motion.section>
        </div>

        <div className="space-y-4">
          <CalendarWidget title="Status Calendar" events={calendarEvents} />
          <TaskList title="Upcoming Tasks" tasks={taskItems} />
        </div>
      </div>

      <Modal isOpen={activeManager === 'CAP1'} onClose={() => setActiveManager(null)} title="Manage CAPSTONE 1" size="lg">
        {!canEditCap1 ? (
          <div className="space-y-2">
            <p className="text-sm text-slate-700">CAPSTONE 1 is currently under review and cannot be edited.</p>
            <p className="text-xs text-slate-500">Latest status: {submission?.reviewStatus.replace('_', ' ')}</p>
            {submission?.reviewComments?.[0] && (
              <p className="text-xs text-slate-600 rounded-lg border border-slate-200 bg-slate-50 p-3">
                {submission.reviewComments[0].comment}
              </p>
            )}
          </div>
        ) : (
          <form onSubmit={submitCap1} className="space-y-4">
            <div>
              <label className="text-sm font-medium text-slate-700">Project Type</label>
              <select
                value={projectType}
                onChange={(e) => setProjectType(e.target.value as ProjectType)}
                className="mt-1 h-10 w-full rounded-lg border border-slate-300 px-3 text-sm"
              >
                <option value="SPONSORED">Sponsored</option>
                <option value="RACE">RACE</option>
                <option value="OTHERS">Others</option>
              </select>
            </div>

            {projectType === 'RACE' ? (
              <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                <div>
                  <label className="text-sm font-medium text-slate-700">Domain</label>
                  <select
                    value={raceDomain}
                    onChange={(e) => {
                      setRaceDomain(e.target.value as RaceDomain)
                      setRaceTitle('')
                    }}
                    className="mt-1 h-10 w-full rounded-lg border border-slate-300 px-3 text-sm"
                  >
                    {RACE_DOMAINS.map((domain) => (
                      <option key={domain} value={domain}>{domain}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="text-sm font-medium text-slate-700">Curated Project</label>
                  <select
                    value={raceTitle}
                    onChange={(e) => setRaceTitle(e.target.value)}
                    className="mt-1 h-10 w-full rounded-lg border border-slate-300 px-3 text-sm"
                  >
                    <option value="">Select project</option>
                    {raceProjects.map((project) => (
                      <option key={project.title} value={project.title}>{project.title}</option>
                    ))}
                  </select>
                </div>
                {selectedRaceProject && (
                  <div className="md:col-span-2 rounded-lg border border-slate-200 bg-slate-50 p-3">
                    <p className="text-xs text-slate-600">{selectedRaceProject.abstract}</p>
                  </div>
                )}
              </div>
            ) : (
              <>
                <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                  <input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Project title" className="h-10 rounded-lg border border-slate-300 px-3 text-sm" />
                  <input value={tags} onChange={(e) => setTags(e.target.value)} placeholder="Tags (comma separated)" className="h-10 rounded-lg border border-slate-300 px-3 text-sm" />
                </div>
                <textarea value={abstract} onChange={(e) => setAbstract(e.target.value)} rows={4} placeholder="Abstract" className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" />
                <input value={keywords} onChange={(e) => setKeywords(e.target.value)} placeholder="Keywords (comma separated)" className="h-10 w-full rounded-lg border border-slate-300 px-3 text-sm" />

                {projectType === 'SPONSORED' && (
                  <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                    <input value={sponsorName} onChange={(e) => setSponsorName(e.target.value)} placeholder="Sponsor name" className="h-10 rounded-lg border border-slate-300 px-3 text-sm" />
                    <input value={sponsorContact} onChange={(e) => setSponsorContact(e.target.value)} placeholder="Sponsor contact" className="h-10 rounded-lg border border-slate-300 px-3 text-sm" />
                    <input value={sponsorReference} onChange={(e) => setSponsorReference(e.target.value)} placeholder="Reference" className="h-10 rounded-lg border border-slate-300 px-3 text-sm md:col-span-2" />
                  </div>
                )}

                <label className="flex cursor-pointer items-center justify-center gap-2 rounded-xl border-2 border-dashed border-slate-300 p-4 text-xs text-slate-600 hover:border-orange-300 hover:bg-orange-50">
                  <UploadCloud className="h-4 w-4 text-orange-500" />
                  {cap1Document ? cap1Document.name : submission?.documentName || 'Upload CAPSTONE 1 document (optional)'}
                  <input type="file" className="hidden" accept=".pdf,.doc,.docx,.ppt,.pptx,.txt" onChange={onCap1File} />
                </label>
              </>
            )}

            <div className="flex justify-end">
              <Button type="submit" isLoading={isSaving}>{submission ? 'Resubmit CAPSTONE 1' : 'Submit CAPSTONE 1'}</Button>
            </div>
          </form>
        )}
      </Modal>

      <Modal isOpen={activeManager === 'CAP2'} onClose={() => setActiveManager(null)} title="Manage CAPSTONE 2" size="lg">
        {!cap2Unlocked ? (
          <div className="flex items-start gap-2 rounded-lg border border-slate-200 bg-slate-50 p-3 text-sm text-slate-700">
            <Lock className="h-4 w-4 text-slate-500 mt-0.5" />
            CAPSTONE 2 is locked. Complete CAPSTONE 1 approval and milestones first.
          </div>
        ) : (
          <form onSubmit={submitCap2} className="space-y-4">
            <div className="rounded-lg border border-slate-200 bg-slate-50 p-3 text-xs text-slate-600">
              {submission?.mentor?.name ? `Mentor assigned: ${submission.mentor.name}` : 'Mentor not assigned yet'}
            </div>
            <input value={cap2GithubLink} onChange={(e) => setCap2GithubLink(e.target.value)} placeholder="GitHub repository link" className="h-10 w-full rounded-lg border border-slate-300 px-3 text-sm" />
            <input value={cap2LiveLink} onChange={(e) => setCap2LiveLink(e.target.value)} placeholder="Live project link" className="h-10 w-full rounded-lg border border-slate-300 px-3 text-sm" />

            <label className="flex cursor-pointer items-center justify-center gap-2 rounded-xl border-2 border-dashed border-slate-300 p-4 text-xs text-slate-600 hover:border-orange-300 hover:bg-orange-50">
              <UploadCloud className="h-4 w-4 text-orange-500" />
              {cap2Files.length > 0 ? `${cap2Files.length} file(s) selected` : 'Upload CAPSTONE 2 files (doc/ppt/video)'}
              <input type="file" className="hidden" multiple accept=".pdf,.doc,.docx,.ppt,.pptx,.txt,.mp4,.mov,.avi" onChange={onCap2Files} />
            </label>

            <div className="space-y-1">
              {cap2Files.map((file) => (
                <p key={`${file.name}-${file.size}`} className="text-xs text-slate-500">{file.name}</p>
              ))}
            </div>

            <div className="flex justify-end">
              <Button type="submit" isLoading={isSaving}>Submit CAPSTONE 2</Button>
            </div>
          </form>
        )}
      </Modal>

      <div className="text-xs text-slate-500">
        Need curated ideas? Go to{' '}
        <Link href="/dashboard/explore" className="font-semibold text-orange-700 hover:text-orange-800">
          Explore Projects
        </Link>
        .
      </div>
    </div>
  )
}
