'use client'

import { useEffect, useState, useMemo } from 'react'
import Link from 'next/link'
import { useParams, useRouter } from 'next/navigation'
import { motion, AnimatePresence } from 'framer-motion'
import {
  ArrowLeft,
  CheckCircle2,
  Lock,
  MessageSquareWarning,
  XCircle,
  FileText,
  UserPlus,
  FileUp,
  Clock,
  ExternalLink,
  Download,
  ChevronLeft,
  ChevronRight
} from 'lucide-react'
import Button from '@/components/ui/Button'
import { useToast } from '@/components/ui/Toast'

type ReviewStatus = 'PENDING' | 'APPROVED' | 'REJECTED' | 'CHANGES_REQUESTED'

type SubmissionDetail = {
  id: number
  capstoneLevel: number
  title: string
  abstract: string
  projectType: string
  raceProjectDomain: string | null
  sponsorName: string | null
  sponsorContact: string | null
  sponsorReference: string | null
  reviewStatus: ReviewStatus
  user: {
    id: number
    username: string
    batchName: string | null
  }
  proposalAssets: Array<{
    id: string
    kind: 'DOC' | 'PPT' | 'VIDEO'
    name: string
    size: number
    uploadedAt: string
  }>
  tags: string[]
  keywords: string[]
  pipeline: {
    currentStage: string
    capstone1: string
    capstone2: string
    publication: string
  }
  capstone1Status: 'NOT_STARTED' | 'SUBMITTED' | 'APPROVED'
  capstone1Assets: Array<{ id: string; kind: 'DOC' | 'PPT' | 'VIDEO'; name: string; size: number; uploadedAt: string }>
  capstone1GithubLink: string
  capstone1LiveLink: string
  capstone1FinalStatus: 'NOT_STARTED' | 'SUBMITTED' | 'APPROVED'
  capstone1FinalAssets: Array<{ id: string; kind: 'DOC' | 'PPT' | 'VIDEO'; name: string; size: number; uploadedAt: string }>
  capstone1FinalGithubLink: string
  capstone1FinalLiveLink: string
  capstone1FinalSubmittedAt: string | null

  capstone2Status: 'NOT_STARTED' | 'SUBMITTED' | 'CHANGES_REQUESTED' | 'APPROVED'
  capstone2Comment: string
  capstone2GithubLink: string
  capstone2LiveLink: string
  capstone2Assets: Array<{ id: string; kind: 'DOC' | 'PPT' | 'VIDEO'; name: string; size: number; uploadedAt: string }>
  capstone2FinalStatus: 'NOT_STARTED' | 'SUBMITTED' | 'CHANGES_REQUESTED' | 'APPROVED'
  capstone2FinalComment: string
  capstone2FinalGithubLink: string
  capstone2FinalLiveLink: string
  capstone2FinalAssets: Array<{ id: string; kind: 'DOC' | 'PPT' | 'VIDEO'; name: string; size: number; uploadedAt: string }>
  capstone2FinalSubmittedAt: string | null

  mentor: {
    name: string
    phone: string
    linkedin: string
    team: string
  }
  viva: {
    scheduledAt: string | null
    notes: string
  }
  reviewComments: Array<{
    id: number
    decision: string
    comment: string
    adminUsername: string
    createdAt: string
  }>
}

function SectionHeading({ num, title, isLocked, isCompleted }: { num: number, title: string, isLocked: boolean, isCompleted: boolean }) {
  return (
    <div className="flex items-center gap-3 border-b border-gray-100 pb-3 mb-4">
      <div className={`flex items-center justify-center w-6 h-6 rounded-full text-xs font-bold ${
        isCompleted ? 'bg-emerald-100 text-emerald-700' :
        isLocked ? 'bg-gray-100 text-gray-500' :
        'bg-orange-500 text-white'
      }`}>
        {isCompleted ? <CheckCircle2 className="w-4 h-4" /> : num}
      </div>
      <h2 className={`text-lg font-bold ${isLocked ? 'text-gray-400' : 'text-gray-900'}`}>{title}</h2>
      {isLocked && <Lock className="w-4 h-4 text-gray-300 ml-auto" />}
    </div>
  )
}

function CommentHistory({ comments }: { comments: SubmissionDetail['reviewComments'] }) {
  if (!comments || comments.length === 0) return null
  return (
    <div className="mt-6 space-y-3">
      <h4 className="text-xs font-bold text-gray-500 uppercase tracking-wider">Decision History</h4>
      <div className="space-y-3">
        {comments.map((c) => (
          <div key={c.id} className="bg-gray-50 rounded-lg p-3 border border-gray-100 text-sm">
            <div className="flex items-center justify-between mb-1">
              <span className="font-semibold text-gray-700">{c.decision.replace('_', ' ')}</span>
              <span className="text-xs text-gray-400">{new Date(c.createdAt).toLocaleDateString()}</span>
            </div>
            <p className="text-gray-600">{c.comment || 'No comment provided.'}</p>
            <p className="text-xs text-gray-400 mt-2">By {c.adminUsername}</p>
          </div>
        ))}
      </div>
    </div>
  )
}

export default function ReviewDetailPage() {
  const params = useParams<{ id: string }>()
  const router = useRouter()
  const { addToast } = useToast()
  const submissionId = Number(params?.id)

  const [isLoading, setIsLoading] = useState(true)
  const [detail, setDetail] = useState<SubmissionDetail | null>(null)

  const [comment, setComment] = useState('')
  const [cap2Comment, setCap2Comment] = useState('')
  const [finalComment, setFinalComment] = useState('')
  const [mentorName, setMentorName] = useState('')
  const [mentorPhone, setMentorPhone] = useState('')
  const [mentorLinkedin, setMentorLinkedin] = useState('')
  const [mentorTeam, setMentorTeam] = useState('')
  const [vivaScheduledAt, setVivaScheduledAt] = useState('')
  const [vivaNotes, setVivaNotes] = useState('')

  const [isSaving, setIsSaving] = useState(false)
  const [currentSlide, setCurrentSlide] = useState(0)

  const fetchDetail = async () => {
    if (!Number.isInteger(submissionId)) return
    setIsLoading(true)
    try {
      const response = await fetch(`/api/v1/admin/submissions/${submissionId}`)
      const data = await response.json()
      if (!response.ok || !data.success) throw new Error(data.error || 'Failed to load details')
      
      const payload = data.data as SubmissionDetail
      setDetail(payload)
      setCap2Comment(payload.capstoneLevel === 1 ? '' : payload.capstone2Comment || '')
      setFinalComment(payload.capstoneLevel === 1 ? '' : payload.capstone2FinalComment || '')
      setMentorName(payload.mentor.name || '')
      setMentorPhone(payload.mentor.phone || '')
      setMentorLinkedin(payload.mentor.linkedin || '')
      setMentorTeam(payload.mentor.team || '')
      setVivaScheduledAt(payload.viva.scheduledAt ? new Date(payload.viva.scheduledAt).toISOString().slice(0, 16) : '')
      setVivaNotes(payload.viva.notes || '')
      
      // Auto-focus on active slide
      if (!payload.mentor.name && payload.reviewStatus === 'APPROVED') setCurrentSlide(1)
      else if (payload.mentor.name && payload.capstoneLevel === 1 && payload.capstone1Status !== 'APPROVED') setCurrentSlide(2)
      else if (payload.mentor.name && payload.capstoneLevel === 2 && payload.capstone2Status !== 'APPROVED') setCurrentSlide(2)
      else if (payload.mentor.name && !payload.viva.scheduledAt) setCurrentSlide(3)
      else if (payload.viva.scheduledAt && payload.capstoneLevel === 1 && payload.capstone1FinalStatus !== 'APPROVED') setCurrentSlide(4)
      else if (payload.viva.scheduledAt && payload.capstoneLevel === 2 && payload.capstone2FinalStatus !== 'APPROVED') setCurrentSlide(4)
      else if (payload.capstoneLevel === 1 && payload.capstone1FinalStatus === 'APPROVED') setCurrentSlide(4)
      else if (payload.capstoneLevel === 2 && payload.capstone2FinalStatus === 'APPROVED') setCurrentSlide(4)
      else setCurrentSlide(0)

    } catch (error) {
      addToast('error', error instanceof Error ? error.message : 'Failed to load details')
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    fetchDetail()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [submissionId])

  const decideCap1 = async (decision: ReviewStatus) => {
    if (!detail) return
    if ((decision === 'REJECTED' || decision === 'CHANGES_REQUESTED') && !comment.trim()) {
      addToast('error', 'Comment is required')
      return
    }
    setIsSaving(true)
    try {
      const response = await fetch(`/api/v1/admin/submissions/${detail.id}/decision`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ decision, comment: comment.trim() }),
      })
      const data = await response.json()
      if (!response.ok || !data.success) throw new Error(data.error || 'Failed to update decision')
      addToast('success', 'Capstone 1 Decision updated')
      setComment('')
      fetchDetail()
    } catch (error) {
      addToast('error', error instanceof Error ? error.message : 'Failed to update decision')
    } finally {
      setIsSaving(false)
    }
  }

  const saveWorkflow = async (payload: any, successMessage: string) => {
    if (!detail) return
    setIsSaving(true)
    try {
      const response = await fetch(`/api/v1/admin/submissions/${detail.id}/workflow`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      })
      const data = await response.json()
      if (!response.ok || !data.success) throw new Error(data.error || 'Failed to update workflow')
      addToast('success', successMessage)
      fetchDetail()
    } catch (error) {
      addToast('error', error instanceof Error ? error.message : 'Failed to update workflow')
    } finally {
      setIsSaving(false)
    }
  }

  if (isLoading) {
    return <div className="flex justify-center py-20"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-orange-500" /></div>
  }

  if (!detail) {
    return (
      <div className="space-y-4">
        <Button type="button" variant="secondary" onClick={() => router.push('/dashboard/reviews')}>
          <ArrowLeft className="w-4 h-4" /> Back
        </Button>
        <div className="p-10 text-center text-gray-500 bg-white rounded-xl border border-gray-200">Submission not found.</div>
      </div>
    )
  }

  // Derived states
  const isCap1Approved = detail.reviewStatus === 'APPROVED'
  const isMentorAssigned = Boolean(detail.mentor.name)
  const isReportApproved = detail.capstoneLevel === 1 ? detail.capstone1Status === 'APPROVED' : detail.capstone2Status === 'APPROVED'
  const isVivaScheduled = Boolean(detail.viva.scheduledAt)
  const isFinalDocsApproved = detail.capstoneLevel === 1 ? detail.capstone1FinalStatus === 'APPROVED' : detail.capstone2FinalStatus === 'APPROVED'
  
  const slides = [
    { key: 'proposal', label: '1. Proposal' },
    { key: 'mentor', label: '2. Mentor' },
    { key: 'report', label: '3. Report & PPT' },
    { key: 'viva', label: '4. Viva' },
    { key: 'final', label: '5. Final Docs' }
  ]

  const milestoneStates = [isCap1Approved, isMentorAssigned, isReportApproved, isVivaScheduled, isFinalDocsApproved]
  const completedMilestones = milestoneStates.filter(Boolean).length
  const milestoneProgress = completedMilestones >= 5 ? 100 : (completedMilestones / 4) * 100

  return (
    <div className="space-y-6 max-w-5xl mx-auto pb-20 overflow-visible px-2">
      <div className="flex items-center gap-4">
        <Button type="button" variant="ghost" onClick={() => router.push('/dashboard/reviews')} className="px-2">
          <ArrowLeft className="w-5 h-5 text-gray-500" />
        </Button>
        <div>
          <h1 className="text-2xl font-bold text-gray-900">{detail.user.username}{`'`}s Capstone {detail.capstoneLevel}</h1>
        </div>
      </div>

      {/* Animated Milestone Tracker */}
      <section className="px-4 py-6 bg-white rounded-2xl border border-gray-100 shadow-sm">
        <div className="relative pt-1">
          <div className="absolute left-[12%] right-[12%] top-4 h-[2px] bg-slate-100" />
          <motion.div
            initial={{ width: 0 }}
            animate={{ width: `${Math.max(0, Math.min(100, milestoneProgress * 0.76))}%` }}
            transition={{ duration: 0.7, ease: 'easeOut' }}
            className="absolute left-[12%] top-4 h-[2px] bg-gradient-to-r from-orange-400 to-orange-500"
          />

          <div className="relative grid grid-cols-4 gap-2">
            {slides.map((slide, index) => {
              const done = milestoneStates[index]
              const active = currentSlide === index
              return (
                <div key={slide.key} className="text-center cursor-pointer group" onClick={() => setCurrentSlide(index)}>
                  <span
                    className={`mx-auto inline-flex h-8 w-8 items-center justify-center rounded-full border-2 transition-all ${
                      done
                        ? 'border-orange-500 bg-orange-500 text-white'
                        : active
                          ? 'border-orange-400 bg-white text-orange-600 shadow-[0_0_0_4px_rgba(249,115,22,0.15)] scale-110'
                          : 'border-slate-200 bg-white text-slate-400 group-hover:border-slate-300'
                    }`}
                  >
                    {done ? <CheckCircle2 className="h-4 w-4" /> : <span className="h-1.5 w-1.5 rounded-full bg-current" />}
                  </span>
                  <p className={`mt-2 text-[12px] font-bold ${done || active ? 'text-slate-800' : 'text-slate-400'} group-hover:text-slate-600 transition-colors`}>{slide.label}</p>
                </div>
              )
            })}
          </div>
        </div>
      </section>

      {/* Horizontal Carousel */}
      <div className="relative">
        <div className="flex gap-4 mb-4 justify-end">
          <Button variant="secondary" onClick={() => setCurrentSlide(Math.max(0, currentSlide - 1))} disabled={currentSlide === 0}>
            <ChevronLeft className="w-5 h-5" />
          </Button>
          <Button variant="secondary" onClick={() => setCurrentSlide(Math.min(3, currentSlide + 1))} disabled={currentSlide === 3}>
            <ChevronRight className="w-5 h-5" />
          </Button>
        </div>

        <div className="overflow-hidden bg-transparent rounded-2xl">
          <motion.div 
            className="flex w-full"
            animate={{ x: `-${currentSlide * 100}%` }}
            transition={{ type: "spring", stiffness: 300, damping: 30 }}
          >
            
            {/* Slide 1: Proposal */}
            <div className="w-full flex-shrink-0 p-1">
               <div className={`bg-white rounded-2xl border ${isCap1Approved ? 'border-gray-200 opacity-80' : 'border-orange-300 shadow-md ring-4 ring-orange-50'} p-6 transition-all h-full`}>
                <SectionHeading num={1} title={`Capstone ${detail.capstoneLevel}: Proposal Review`} isLocked={false} isCompleted={isCap1Approved} />
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <p className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">Project Details</p>
                    <h3 className="text-lg font-bold text-gray-900 leading-tight">{detail.title}</h3>
                    <p className="text-sm text-gray-600 mt-2">{detail.projectType} • {detail.raceProjectDomain}</p>
                    <p className="text-sm text-gray-700 mt-4 leading-relaxed bg-gray-50 p-4 rounded-lg border border-gray-100">{detail.abstract}</p>
                    
                    {detail.projectType === 'SPONSORED' && detail.sponsorName && (
                      <div className="mt-4 p-4 rounded-lg bg-blue-50 border border-blue-100">
                        <p className="text-xs font-bold text-blue-600 uppercase tracking-wider mb-2">Sponsor Details</p>
                        <p className="text-sm text-gray-800 font-semibold">{detail.sponsorName}</p>
                        {detail.sponsorContact && <p className="text-sm text-gray-600 mt-1">Contact: {detail.sponsorContact}</p>}
                        {detail.sponsorReference && <p className="text-sm text-gray-600 mt-1 break-all">Reference: <a href={detail.sponsorReference} target="_blank" className="text-blue-500 hover:underline">{detail.sponsorReference}</a></p>}
                      </div>
                    )}
                    
                    {(detail.tags.length > 0 || detail.keywords.length > 0) && (
                      <div className="mt-4 flex flex-wrap gap-1">
                        {[...detail.tags, ...detail.keywords].map(t => (
                          <span key={t} className="px-2 py-1 bg-gray-100 text-gray-600 text-xs rounded-md">{t}</span>
                        ))}
                      </div>
                    )}
                  </div>

                  <div className="flex flex-col">
                    <p className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">Submitted Document</p>
                    {detail.proposalAssets && detail.proposalAssets.length > 0 ? (
                      <div className="space-y-3 mb-6">
                        {detail.proposalAssets.map(asset => (
                          <div key={asset.id} className="flex items-center justify-between p-3 border border-gray-200 rounded-lg bg-gray-50">
                            <div className="flex items-center gap-3">
                              <FileText className="w-8 h-8 text-orange-500" />
                              <div>
                                <p className="text-sm font-semibold text-gray-800 line-clamp-1">{asset.name}</p>
                                <div className="flex gap-2 items-center mt-0.5">
                                  <span className="px-1.5 py-0.5 bg-gray-200 text-gray-700 text-[10px] font-bold uppercase rounded">{asset.kind}</span>
                                  <span className="text-[10px] text-gray-500">{Math.round(asset.size/1024)} KB</span>
                                </div>
                              </div>
                            </div>
                            <Button variant="ghost" className="text-orange-600 hover:text-orange-700 h-8 w-8 p-0 shrink-0">
                              <Download className="w-4 h-4" />
                            </Button>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <p className="text-sm text-gray-500 italic mb-6">No documents uploaded.</p>
                    )}

                    {!isCap1Approved && (
                      <div className="mt-auto bg-orange-50 border border-orange-100 p-4 rounded-xl">
                        <label className="block text-sm font-bold text-gray-800 mb-2">Admin Decision</label>
                        <textarea
                          value={comment}
                          onChange={(e) => setComment(e.target.value)}
                          rows={3}
                          className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-orange-500 outline-none"
                          placeholder="Comment (Required for changes/rejection)"
                        />
                        <div className="flex items-center gap-2 mt-3">
                          <Button type="button" onClick={() => decideCap1('APPROVED')} isLoading={isSaving} className="flex-1 bg-emerald-600 hover:bg-emerald-700">Approve</Button>
                          <Button type="button" variant="secondary" onClick={() => decideCap1('CHANGES_REQUESTED')} isLoading={isSaving} className="flex-1">Changes Req.</Button>
                          <Button type="button" variant="danger" onClick={() => decideCap1('REJECTED')} isLoading={isSaving} className="flex-1">Reject</Button>
                        </div>
                      </div>
                    )}

                    <CommentHistory comments={detail.reviewComments} />
                  </div>
                </div>
              </div>
            </div>

            {/* Slide 2: Mentor Assignment */}
            <div className="w-full flex-shrink-0 p-1">
              <div className={`bg-white rounded-2xl border ${!isCap1Approved ? 'border-gray-100 bg-gray-50/50' : isMentorAssigned ? 'border-gray-200 opacity-80' : 'border-blue-300 shadow-md ring-4 ring-blue-50'} p-6 transition-all h-full`}>
                <SectionHeading num={2} title="Mentor Assignment" isLocked={!isCap1Approved} isCompleted={isMentorAssigned} />
                
                {!isCap1Approved ? (
                  <div className="flex flex-col items-center justify-center py-10 text-gray-400">
                    <Lock className="w-10 h-10 mb-3 text-gray-300" />
                    <p className="text-sm text-gray-500">Approve Capstone 1 to unlock Mentor Assignment.</p>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Mentor Name</label>
                      <input value={mentorName} onChange={(e) => setMentorName(e.target.value)} className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm" placeholder="e.g. John Doe" />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Phone / WhatsApp</label>
                      <input value={mentorPhone} onChange={(e) => setMentorPhone(e.target.value)} className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm" placeholder="+1234567890" />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-gray-500 uppercase mb-1">LinkedIn URL</label>
                      <input value={mentorLinkedin} onChange={(e) => setMentorLinkedin(e.target.value)} className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm" placeholder="https://linkedin.com/..." />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Team / Department</label>
                      <input value={mentorTeam} onChange={(e) => setMentorTeam(e.target.value)} className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm" placeholder="e.g. Cloud Architecture" />
                    </div>
                    <div className="md:col-span-2 flex justify-end mt-2">
                        <Button type="button" variant="secondary" onClick={() => saveWorkflow({ mentorName, mentorPhone, mentorLinkedin, mentorTeam }, 'Mentor details saved')} isLoading={isSaving}>
                          Save Mentor Details
                        </Button>
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Slide 3: Report & PPT Review */}
            <div className="w-full flex-shrink-0 p-1">
              <div className={`bg-white rounded-2xl border ${!isMentorAssigned ? 'border-gray-100 bg-gray-50/50' : isReportApproved ? 'border-gray-200 opacity-80' : 'border-amber-300 shadow-md ring-4 ring-amber-50'} p-6 transition-all h-full`}>
                <SectionHeading num={3} title="Report & PPT Review" isLocked={!isMentorAssigned} isCompleted={isReportApproved} />
                
                {!isMentorAssigned ? (
                  <div className="flex flex-col items-center justify-center py-10 text-gray-400">
                    <Lock className="w-10 h-10 mb-3 text-gray-300" />
                    <p className="text-sm text-gray-500">Assign Mentor to unlock Pre-Viva review.</p>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <p className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-3">Student Uploads</p>
                      {(detail.capstoneLevel === 1 ? detail.capstone1Assets : detail.capstone2Assets).length === 0 ? (
                        <div className="p-6 border-2 border-dashed border-gray-200 rounded-xl text-center">
                          <p className="text-sm text-gray-500">Student has not uploaded any files yet.</p>
                        </div>
                      ) : (
                        <div className="space-y-2">
                          {(detail.capstoneLevel === 1 ? detail.capstone1Assets : detail.capstone2Assets).map((asset) => (
                            <div key={asset.id} className="flex items-center justify-between p-3 border border-gray-200 rounded-lg bg-gray-50">
                              <div className="flex items-center gap-3">
                                <FileUp className="w-5 h-5 text-amber-500" />
                                <div>
                                  <p className="text-sm font-semibold text-gray-800 line-clamp-1">{asset.name}</p>
                                  <p className="text-xs text-gray-500">{asset.kind} • {Math.round(asset.size/1024)} KB</p>
                                </div>
                              </div>
                            </div>
                          ))}
                        </div>
                      )}

                      <div className="mt-4 space-y-2">
                        {(detail.capstoneLevel === 1 ? detail.capstone1GithubLink : detail.capstone2GithubLink) && (
                          <a href={detail.capstoneLevel === 1 ? detail.capstone1GithubLink : detail.capstone2GithubLink} target="_blank" rel="noreferrer" className="flex items-center gap-2 text-sm text-blue-600 hover:underline">
                            <ExternalLink className="w-4 h-4" /> GitHub Repository
                          </a>
                        )}
                        {(detail.capstoneLevel === 1 ? detail.capstone1LiveLink : detail.capstone2LiveLink) && (
                          <a href={detail.capstoneLevel === 1 ? detail.capstone1LiveLink : detail.capstone2LiveLink} target="_blank" rel="noreferrer" className="flex items-center gap-2 text-sm text-blue-600 hover:underline">
                            <ExternalLink className="w-4 h-4" /> Live Project Link
                          </a>
                        )}
                      </div>
                    </div>

                    <div className="flex flex-col">
                      <p className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-3">Admin Decision</p>
                      <div className="bg-amber-50 border border-amber-100 p-4 rounded-xl flex-1 flex flex-col">
                        <div className="mb-4">
                          <span className="text-xs font-semibold px-2 py-1 bg-white border border-amber-200 text-amber-700 rounded-md">
                              Status: {detail.capstoneLevel === 1 ? detail.capstone1Status : detail.capstone2Status.replace('_', ' ')}
                          </span>
                        </div>
                        <textarea
                          value={cap2Comment}
                          onChange={(e) => setCap2Comment(e.target.value)}
                          rows={4}
                          className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-amber-500 outline-none flex-1 mb-3"
                          placeholder="Feedback for Pre-Viva Report..."
                        />
                        {!isReportApproved && (
                          <div className="flex items-center gap-2 mt-auto">
                            <Button type="button" onClick={() => saveWorkflow({ reportStatus: 'APPROVED', reportComment: cap2Comment }, 'Report Approved')} isLoading={isSaving} className="flex-1 bg-emerald-600 hover:bg-emerald-700">Approve</Button>
                            <Button type="button" variant="secondary" onClick={() => saveWorkflow({ reportStatus: 'CHANGES_REQUESTED', reportComment: cap2Comment }, 'Changes Requested')} isLoading={isSaving} className="flex-1">Changes Req.</Button>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Slide 4: Viva */}
            <div className="w-full flex-shrink-0 p-1">
               <div className={`bg-white rounded-2xl border ${!isReportApproved ? 'border-gray-100 bg-gray-50/50' : 'border-indigo-300 shadow-md ring-4 ring-indigo-50'} p-6 transition-all h-full`}>
                <SectionHeading num={4} title="Viva Scheduling & Closure" isLocked={!isReportApproved} isCompleted={Boolean(detail.viva.scheduledAt)} />
                
                {!isReportApproved ? (
                  <div className="flex flex-col items-center justify-center py-10 text-gray-400">
                    <Lock className="w-10 h-10 mb-3 text-gray-300" />
                    <p className="text-sm text-gray-500">Approve Report & PPT to unlock Viva Scheduling.</p>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Viva Schedule</label>
                      <input type="datetime-local" value={vivaScheduledAt} onChange={(e) => setVivaScheduledAt(e.target.value)} className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm" />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Admin Notes</label>
                      <input value={vivaNotes} onChange={(e) => setVivaNotes(e.target.value)} className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm" placeholder="Any remarks or links for the Viva" />
                    </div>
                    <div className="md:col-span-2 flex justify-end mt-2">
                        <Button type="button" onClick={() => saveWorkflow({ vivaScheduledAt: vivaScheduledAt || null, vivaNotes }, 'Viva details saved')} isLoading={isSaving} className="bg-indigo-600 hover:bg-indigo-700 text-white">
                          Save Viva Details
                        </Button>
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Slide 5: Final Docs */}
            <div className="w-full flex-shrink-0 p-1">
              <div className={`bg-white rounded-2xl border ${!isVivaScheduled ? 'border-gray-100 bg-gray-50/50' : isFinalDocsApproved ? 'border-gray-200 opacity-80' : 'border-purple-300 shadow-md ring-4 ring-purple-50'} p-6 transition-all h-full`}>
                <SectionHeading num={5} title={`Capstone ${detail.capstoneLevel}: Final Documents`} isLocked={!isVivaScheduled} isCompleted={isFinalDocsApproved} />
                
                {!isVivaScheduled ? (
                  <div className="flex flex-col items-center justify-center py-10 text-gray-400">
                    <Lock className="w-10 h-10 mb-3 text-gray-300" />
                    <p className="text-sm text-gray-500">Schedule Viva to unlock final documents review.</p>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <p className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-3">Student Uploads</p>
                      {(detail.capstoneLevel === 1 ? detail.capstone1FinalAssets : detail.capstone2FinalAssets).length === 0 ? (
                        <div className="p-6 border-2 border-dashed border-gray-200 rounded-xl text-center">
                          <p className="text-sm text-gray-500">Student has not uploaded final documents yet.</p>
                        </div>
                      ) : (
                        <div className="space-y-2">
                          {(detail.capstoneLevel === 1 ? detail.capstone1FinalAssets : detail.capstone2FinalAssets).map((asset) => (
                            <div key={asset.id} className="flex items-center justify-between p-3 border border-gray-200 rounded-lg bg-gray-50">
                              <div className="flex items-center gap-3">
                                <FileUp className="w-5 h-5 text-purple-500" />
                                <div>
                                  <p className="text-sm font-semibold text-gray-800 line-clamp-1">{asset.name}</p>
                                  <p className="text-xs text-gray-500">{asset.kind} • {Math.round(asset.size/1024)} KB</p>
                                </div>
                              </div>
                            </div>
                          ))}
                        </div>
                      )}

                      <div className="mt-4 space-y-2">
                        {(detail.capstoneLevel === 1 ? detail.capstone1FinalGithubLink : detail.capstone2FinalGithubLink) && (
                          <a href={detail.capstoneLevel === 1 ? detail.capstone1FinalGithubLink : detail.capstone2FinalGithubLink} target="_blank" rel="noreferrer" className="flex items-center gap-2 text-sm text-blue-600 hover:underline">
                            <ExternalLink className="w-4 h-4" /> Final GitHub Repository
                          </a>
                        )}
                        {(detail.capstoneLevel === 1 ? detail.capstone1FinalLiveLink : detail.capstone2FinalLiveLink) && (
                          <a href={detail.capstoneLevel === 1 ? detail.capstone1FinalLiveLink : detail.capstone2FinalLiveLink} target="_blank" rel="noreferrer" className="flex items-center gap-2 text-sm text-blue-600 hover:underline">
                            <ExternalLink className="w-4 h-4" /> Final Live Project Link
                          </a>
                        )}
                      </div>
                    </div>

                    <div className="flex flex-col">
                      <p className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-3">Admin Decision</p>
                      <div className="bg-purple-50 border border-purple-100 p-4 rounded-xl flex-1 flex flex-col">
                        <div className="mb-4">
                          <span className="text-xs font-semibold px-2 py-1 bg-white border border-purple-200 text-purple-700 rounded-md">
                              Status: {detail.capstoneLevel === 1 ? detail.capstone1FinalStatus : detail.capstone2FinalStatus.replace('_', ' ')}
                          </span>
                        </div>
                        <textarea
                          value={finalComment}
                          onChange={(e) => setFinalComment(e.target.value)}
                          rows={4}
                          className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-purple-500 outline-none flex-1 mb-3"
                          placeholder="Feedback for Final Docs..."
                        />
                        {!isFinalDocsApproved && (
                          <div className="flex items-center gap-2 mt-auto">
                            <Button type="button" onClick={() => saveWorkflow({ finalStatus: 'APPROVED', finalComment }, 'Final Documents Approved')} isLoading={isSaving} className="flex-1 bg-emerald-600 hover:bg-emerald-700">Approve</Button>
                            <Button type="button" variant="secondary" onClick={() => saveWorkflow({ finalStatus: 'CHANGES_REQUESTED', finalComment }, 'Changes Requested')} isLoading={isSaving} className="flex-1">Changes Req.</Button>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>

          </motion.div>
        </div>
      </div>
    </div>
  )
}
