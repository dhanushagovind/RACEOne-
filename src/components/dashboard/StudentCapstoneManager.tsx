'use client'

import { ChangeEvent, FormEvent, useEffect, useMemo, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import {
  CheckCircle2,
  FileText,
  UploadCloud,
  ChevronDown,
  ChevronUp,
  FileUp,
  ExternalLink,
  Lock,
  ChevronLeft,
  ChevronRight,
  User,
  GraduationCap
} from 'lucide-react'
import Button from '@/components/ui/Button'
import { useToast } from '@/components/ui/Toast'
import { RACE_DOMAINS, type RaceDomain } from '@/lib/curated-projects'

type ReviewStatus = 'PENDING' | 'APPROVED' | 'REJECTED' | 'CHANGES_REQUESTED'
type ProjectType = 'SPONSORED' | 'RACE' | 'OTHERS'

export type SubmissionPayload = {
  cap1Approved?: boolean;
  projectType: ProjectType
  raceProjectDomain: RaceDomain | null
  raceProjectTitle: string | null
  title: string
  abstract: string
  tags: string[]
  keywords: string[]
  sponsorName: string | null
  sponsorContact: string | null
  sponsorReference: string | null
  proposalAssets: Array<{ id: string; kind: 'DOC' | 'PPT' | 'VIDEO'; name: string; size: number }>
  reviewStatus: ReviewStatus
  reviewComments: Array<{ id: number; decision?: string; comment: string; createdAt: string; adminUsername: string }>
  capstone1Status: 'NOT_STARTED' | 'SUBMITTED' | 'APPROVED'
  capstone1GithubLink?: string
  capstone1LiveLink?: string
  capstone2Status: 'NOT_STARTED' | 'SUBMITTED' | 'CHANGES_REQUESTED' | 'APPROVED'
  capstone2Comment: string
  capstone2GithubLink?: string
  capstone2LiveLink?: string
  capstone2Assets: Array<{ id: string; kind: 'DOC' | 'PPT' | 'VIDEO'; name: string; size: number }>
  mentor: { name: string; phone: string; linkedin: string; team: string }
  viva: { scheduledAt: string | null; notes: string }
  pipeline: {
    capstone2Unlocked: boolean
    publicationUnlocked: boolean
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

export function StudentCapstoneManager({ level = 1 }: { level?: number }) {
  const { addToast } = useToast()
  const [loading, setLoading] = useState(true)
  const [isSaving, setIsSaving] = useState(false)
  const [submission, setSubmission] = useState<SubmissionPayload | null>(null)
  
  const [currentSlide, setCurrentSlide] = useState(0)

  // Capstone 1 State
  const [projectType, setProjectType] = useState<ProjectType>('OTHERS')
  const [sponsorName, setSponsorName] = useState('')
  const [sponsorContact, setSponsorContact] = useState('')
  const [sponsorReference, setSponsorReference] = useState('')
  const [title, setTitle] = useState('')
  const [abstract, setAbstract] = useState('')
  const [cap1Proposal, setCap1Proposal] = useState<File | null>(null)
  const [cap1Ppt, setCap1Ppt] = useState<File | null>(null)
  const [cap1Video, setCap1Video] = useState<File | null>(null)  
  const [raceProjects, setRaceProjects] = useState<ExploreProject[]>([])
  const [raceDomain, setRaceDomain] = useState<RaceDomain>('Artificial Intelligence')
  const [raceTitle, setRaceTitle] = useState('')

  // Pre-Viva Report State
  const [reportDoc, setReportDoc] = useState<File | null>(null)
  const [reportPpt, setReportPpt] = useState<File | null>(null)
  const [reportGithubLink, setReportGithubLink] = useState('')
  const [reportLiveLink, setReportLiveLink] = useState('')

  // Final Docs State (Capstone 1 or 2)
  const [cap2GithubLink, setCap2GithubLink] = useState('')
  const [cap2LiveLink, setCap2LiveLink] = useState('')
  const [cap2Report, setCap2Report] = useState<File | null>(null)
  const [cap2Ppt, setCap2Ppt] = useState<File | null>(null)
  // Publication State
  const [publicationTrackOpen, setPublicationTrackOpen] = useState(false)
  const [isActivityOpen, setIsActivityOpen] = useState(false)

  const canEditCap1 = !submission || submission.reviewStatus === 'REJECTED' || submission.reviewStatus === 'CHANGES_REQUESTED'
  const cap1Approved = submission?.reviewStatus === 'APPROVED'
  const cap2Unlocked = Boolean(submission?.pipeline?.capstone2Unlocked)
  const publicationUnlocked = Boolean(submission?.pipeline?.publicationUnlocked)

  const fetchSubmission = async () => {
    setLoading(true)
    try {
      const response = await fetch(`/api/v1/me/capstones/${level}`)
      const data = await response.json()
      if (response.ok && data?.success) {
        setSubmission(data.data)
      }
    } catch {
      addToast('error', 'Failed to load student capstone workspace')
    } finally {
      setLoading(false)
    }
  }

  const fetchRaceProjects = async (domain: RaceDomain) => {
    try {
      const response = await fetch(`/api/v1/projects?page=1&limit=50&domain=${encodeURIComponent(domain)}`)
      const data = await response.json()
      if (response.ok && data?.success && Array.isArray(data.data)) {
        setRaceProjects(data.data)
      }
    } catch {
      setRaceProjects([])
    }
  }

  useEffect(() => {
    fetchSubmission()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  useEffect(() => {
    if (projectType === 'RACE') {
      fetchRaceProjects(raceDomain)
    }
  }, [projectType, raceDomain])

  useEffect(() => {
    if (!submission) return
    setProjectType(submission.projectType)
    setSponsorName(submission.sponsorName || '')
    setSponsorContact(submission.sponsorContact || '')
    setSponsorReference(submission.sponsorReference || '')
    setTitle(submission.title || '')
    setAbstract(submission.abstract || '')
    if (submission.raceProjectDomain && RACE_DOMAINS.includes(submission.raceProjectDomain as RaceDomain)) {
      setRaceDomain(submission.raceProjectDomain as RaceDomain)
    }
    setRaceTitle(submission.raceProjectTitle || '')
    setReportGithubLink(level === 1 ? (submission.capstone1GithubLink || '') : (submission.capstone2GithubLink || ''))
    setReportLiveLink(level === 1 ? (submission.capstone1LiveLink || '') : (submission.capstone2LiveLink || ''))
    
    // Auto focus slide
    if (level === 1 && submission.reviewStatus !== 'APPROVED') setCurrentSlide(0)
    else if (!submission.mentor?.name) setCurrentSlide(1)
    else if (submission.capstone1Status !== 'APPROVED') setCurrentSlide(2)
    else if (!submission.viva?.scheduledAt) setCurrentSlide(3)
    else if (submission.capstone1Status !== 'APPROVED' && submission.capstone2Status !== 'APPROVED') setCurrentSlide(4)
    else setCurrentSlide(4)
  }, [submission, level])

  const submitCap1 = async (event: FormEvent) => {
    event.preventDefault()
    if (!canEditCap1) return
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
      }
      if (projectType !== 'RACE') {
        if (!cap1Proposal || !cap1Ppt) {
          addToast('error', 'Proposal Doc and PPT are mandatory.')
          setIsSaving(false)
          return
        }
        formData.append('proposalAssets', cap1Proposal)
        formData.append('proposalAssets', cap1Ppt)
        if (cap1Video) formData.append('proposalAssets', cap1Video)
      }
      const response = await fetch('/api/v1/me/capstones/1', { method: 'POST', body: formData })
      const data = await response.json()
      if (!response.ok || !data?.success) throw new Error(data?.error || 'Failed to submit')
      addToast('success', data?.message || 'CAPSTONE 1 submitted for review')
      setCap1Proposal(null)
      setCap1Ppt(null)
      setCap1Video(null)
      await fetchSubmission()
    } catch (error) {
      addToast('error', error instanceof Error ? error.message : 'Failed to submit')
    } finally {
      setIsSaving(false)
    }
  }

  const submitPreViva = async (event: FormEvent) => {
    event.preventDefault()
    if (level === 2 && !cap2Unlocked) return
    setIsSaving(true)
    try {
      const formData = new FormData()
      formData.set('phase', 'PRE_VIVA')
      formData.set('githubLink', reportGithubLink)
      formData.set('liveLink', reportLiveLink)
      if (!reportDoc || !reportPpt) {
        addToast('error', 'Report Doc and PPT are mandatory.')
        setIsSaving(false)
        return
      }
      formData.append('assets', reportDoc)
      formData.append('assets', reportPpt)
      const response = await fetch(`/api/v1/me/capstones/${level}`, { method: 'POST', body: formData })
      const data = await response.json()
      if (!response.ok || !data?.success) throw new Error(data?.error || 'Failed to submit pre-viva report')
      addToast('success', data?.message || 'Pre-viva report submitted')
      setReportDoc(null)
      setReportPpt(null)
      await fetchSubmission()
    } catch (error) {
      addToast('error', error instanceof Error ? error.message : 'Failed to submit')
    } finally {
      setIsSaving(false)
    }
  }

  const submitFinalDocs = async (event: FormEvent) => {
    event.preventDefault()
    if (level === 2 && !cap2Unlocked) return
    setIsSaving(true)
    try {
      const formData = new FormData()
      formData.set('phase', 'FINAL_DOCS')
      formData.set('githubLink', cap2GithubLink)
      formData.set('liveLink', cap2LiveLink)
      if (!cap2Report || !cap2Ppt) {
        addToast('error', 'Final Documents (PPT, Plagiarism Report) are mandatory.')
        setIsSaving(false)
        return
      }
      formData.append('assets', cap2Report)
      formData.append('assets', cap2Ppt)
      const response = await fetch(`/api/v1/me/capstones/${level}`, { method: 'POST', body: formData })
      const data = await response.json()
      if (!response.ok || !data?.success) throw new Error(data?.error || 'Failed to submit')
      addToast('success', data?.message || 'Final documents submitted')
      setCap2Report(null)
      setCap2Ppt(null)
      await fetchSubmission()
    } catch (error) {
      addToast('error', error instanceof Error ? error.message : 'Failed to submit')
    } finally {
      setIsSaving(false)
    }
  }

  if (loading) {
    return <div className="flex justify-center py-20"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-orange-500" /></div>
  }

  const slides = [
    { id: 'proposal', label: 'Proposal' },
    { id: 'mentor', label: 'Mentor' },
    { id: 'previva', label: 'Report & PPT' },
    { id: 'viva', label: 'Viva' },
    { id: 'final', label: 'Final Docs' },
  ]

  const proposalDone = level === 1 ? submission?.reviewStatus === 'APPROVED' : true
  const mentorDone = Boolean(submission?.mentor?.name)
  const preVivaDone = Boolean(submission?.capstone1Status === 'APPROVED')
  const vivaDone = Boolean(submission?.viva?.scheduledAt)
  const finalDocsDone = Boolean(
    level === 1 
      ? (submission?.capstone1Status === 'SUBMITTED' || submission?.capstone1Status === 'APPROVED')
      : (submission?.capstone2Status === 'SUBMITTED' || submission?.capstone2Status === 'CHANGES_REQUESTED' || submission?.capstone2Status === 'APPROVED')
  )

  const milestoneStates = [proposalDone, mentorDone, preVivaDone, vivaDone, finalDocsDone]
  const completedMilestones = milestoneStates.filter(Boolean).length
  const milestoneProgress = (completedMilestones / (slides.length - 1)) * 100

  const timelineItems = submission?.reviewComments || []
  const adminComments = timelineItems.filter((item) => item.comment && item.comment.trim().length > 0)

  return (
    <div className="space-y-6 max-w-5xl mx-auto pb-20 overflow-visible px-2">
      
      {/* Animated Milestone Tracker */}
      {level === 2 && !submission?.cap1Approved ? (
        <div className="flex flex-col items-center justify-center h-48 bg-white rounded-2xl border border-gray-100 shadow-sm text-gray-400 p-6 text-center">
          <Lock className="w-12 h-12 mb-4 text-gray-200" />
          <h2 className="text-lg font-bold text-gray-900 mb-2">Capstone 2 Locked</h2>
          <p className="text-sm font-medium">You must complete Capstone 1 before you can start Capstone 2.</p>
        </div>
      ) : (
        <>
          <section className="px-4 py-6 bg-white rounded-2xl border border-gray-100 shadow-sm">
        <div className="relative pt-1">
          <div className="absolute left-[10%] right-[10%] top-4 h-[2px] bg-slate-100" />
          <motion.div
            initial={{ width: 0 }}
            animate={{ width: `${Math.max(0, Math.min(100, milestoneProgress * 0.8))}%` }}
            transition={{ duration: 0.7, ease: 'easeOut' }}
            className="absolute left-[10%] top-4 h-[2px] bg-gradient-to-r from-orange-400 to-orange-500"
          />

          <div className="relative grid grid-cols-5 gap-2">
            {slides.map((slide, index) => {
              const done = milestoneStates[index]
              const active = currentSlide === index
              return (
                <div key={slide.id} className="text-center cursor-pointer group" onClick={() => setCurrentSlide(index)}>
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
          <Button variant="secondary" onClick={() => setCurrentSlide(Math.min(4, currentSlide + 1))} disabled={currentSlide === 4}>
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
               <div className={`bg-white rounded-2xl border ${proposalDone ? 'border-gray-200 opacity-80' : 'border-orange-300 shadow-md ring-4 ring-orange-50'} p-6 transition-all h-full`}>
                <SectionHeading num={1} title="Capstone 1: Proposal" isLocked={false} isCompleted={proposalDone} />
                
                <form onSubmit={submitCap1} className="space-y-6">
                  {/* Status Box */}
                  <div className={`rounded-xl border p-4 ${proposalDone ? 'border-emerald-200 bg-emerald-50' : submission?.reviewStatus === 'CHANGES_REQUESTED' ? 'border-amber-200 bg-amber-50' : 'border-blue-200 bg-blue-50'}`}>
                    <p className="text-sm font-bold text-slate-800">Status: {submission?.reviewStatus ? submission.reviewStatus.replace('_', ' ') : 'NOT STARTED'}</p>
                    {submission?.reviewStatus === 'CHANGES_REQUESTED' && adminComments.length > 0 && (
                       <p className="text-xs text-slate-600 mt-2">Admin says: {`"${adminComments[0].comment}"`}</p>
                    )}
                  </div>

                  {!canEditCap1 && submission ? (
                    <div className="grid grid-cols-2 gap-4">
                      <div className="col-span-2">
                        <label className="text-xs font-bold text-slate-500 uppercase">Title</label>
                        <p className="text-sm font-bold text-slate-900 mt-1">{submission.projectType === 'RACE' ? submission.raceProjectTitle : submission.title}</p>
                      </div>
                      {submission.proposalAssets && submission.proposalAssets.length > 0 && (
                        <div className="col-span-2 mt-2">
                          <label className="text-xs font-bold text-slate-500 uppercase mb-2 block">Uploaded Files</label>
                          <div className="space-y-2">
                            {submission.proposalAssets.map(asset => (
                              <div key={asset.id} className="flex items-center gap-3 p-2 border border-slate-100 rounded-lg bg-slate-50">
                                <FileText className="w-5 h-5 text-orange-500" />
                                <div>
                                  <p className="text-xs font-semibold text-slate-800 line-clamp-1">{asset.name}</p>
                                  <p className="text-[10px] text-slate-500">{asset.kind} • {Math.round(asset.size/1024)} KB</p>
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  ) : (
                    <>
                      <div>
                        <label className="text-xs font-bold text-slate-500 uppercase mb-2 block">Project Type</label>
                        <div className="flex gap-2">
                          {['RACE', 'SPONSORED', 'OTHERS'].map(type => (
                            <button key={type} type="button" onClick={() => setProjectType(type as ProjectType)} className={`flex-1 py-2 rounded-lg text-xs font-bold border transition ${projectType === type ? 'bg-orange-100 border-orange-300 text-orange-700' : 'bg-white border-slate-200 text-slate-600'}`}>
                              {type}
                            </button>
                          ))}
                        </div>
                      </div>

                      {projectType === 'RACE' ? (
                        <>
                          <div>
                            <label className="text-xs font-bold text-slate-500 uppercase">Domain</label>
                            <select value={raceDomain} onChange={e => setRaceDomain(e.target.value as RaceDomain)} className="w-full mt-1 p-2 border rounded-lg text-sm bg-white">
                              {RACE_DOMAINS.map(d => <option key={d} value={d}>{d}</option>)}
                            </select>
                          </div>
                          <div>
                            <label className="text-xs font-bold text-slate-500 uppercase">Project</label>
                            <select value={raceTitle} onChange={e => setRaceTitle(e.target.value)} className="w-full mt-1 p-2 border rounded-lg text-sm bg-white">
                              <option value="">Select a project...</option>
                              {raceProjects.map(p => <option key={p.title} value={p.title}>{p.title}</option>)}
                            </select>
                          </div>
                        </>
                      ) : (
                        <>
                          <div>
                            <label className="text-xs font-bold text-slate-500 uppercase">Title</label>
                            <input value={title} onChange={e => setTitle(e.target.value)} className="w-full mt-1 p-2 border rounded-lg text-sm" placeholder="Project Title" />
                          </div>
                          <div>
                            <label className="text-xs font-bold text-slate-500 uppercase">Abstract</label>
                            <textarea value={abstract} onChange={e => setAbstract(e.target.value)} className="w-full mt-1 p-2 border rounded-lg text-sm" rows={4} placeholder="Project Abstract..." />
                          </div>
                          
                          {projectType === 'SPONSORED' && (
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                              <div className="md:col-span-2">
                                <label className="text-xs font-bold text-slate-500 uppercase">Sponsor Company Name <span className="text-red-500">*</span></label>
                                <input value={sponsorName} onChange={e => setSponsorName(e.target.value)} className="w-full mt-1 p-2 border rounded-lg text-sm" placeholder="e.g. Acme Corp" />
                              </div>
                              <div>
                                <label className="text-xs font-bold text-slate-500 uppercase">Contact Email / Phone</label>
                                <input value={sponsorContact} onChange={e => setSponsorContact(e.target.value)} className="w-full mt-1 p-2 border rounded-lg text-sm" placeholder="Optional" />
                              </div>
                              <div>
                                <label className="text-xs font-bold text-slate-500 uppercase">MOU / Reference Link</label>
                                <input value={sponsorReference} onChange={e => setSponsorReference(e.target.value)} className="w-full mt-1 p-2 border rounded-lg text-sm" placeholder="Optional URL or Reference ID" />
                              </div>
                            </div>
                          )}
                          
                          <div className="space-y-4">
                             <div>
                               <label className="text-xs font-bold text-slate-500 uppercase block mb-2">Upload Proposal Doc <span className="text-red-500">*</span></label>
                               <input type="file" accept=".doc,.docx,.pdf" onChange={e => setCap1Proposal(e.target.files?.[0] || null)} className="text-sm file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-orange-50 file:text-orange-700 hover:file:bg-orange-100" />
                             </div>
                             <div>
                               <label className="text-xs font-bold text-slate-500 uppercase block mb-2">Upload PPT <span className="text-red-500">*</span></label>
                               <input type="file" accept=".ppt,.pptx,.pdf" onChange={e => setCap1Ppt(e.target.files?.[0] || null)} className="text-sm file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-orange-50 file:text-orange-700 hover:file:bg-orange-100" />
                             </div>
                             <div>
                               <label className="text-xs font-bold text-slate-500 uppercase block mb-2">Upload Video (Optional)</label>
                               <input type="file" accept="video/*" onChange={e => setCap1Video(e.target.files?.[0] || null)} className="text-sm file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-orange-50 file:text-orange-700 hover:file:bg-orange-100" />
                             </div>
                          </div>
                        </>
                      )}

                      <div className="flex justify-end pt-4">
                        <Button type="submit" isLoading={isSaving} className="bg-orange-500 hover:bg-orange-600 text-white">Submit Proposal</Button>
                      </div>
                    </>
                  )}
                </form>

                {/* Activity Log for Capstone 1 */}
                {submission && (
                  <div className="mt-8 pt-6 border-t border-gray-100">
                    <button
                      type="button"
                      onClick={() => setIsActivityOpen(!isActivityOpen)}
                      className="w-full flex items-center justify-between py-2 text-slate-600 hover:text-slate-900 transition-colors"
                    >
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-bold">Activity & Comments History</span>
                        <span className="px-2 py-0.5 rounded-full bg-slate-100 text-[10px] font-bold">{adminComments.length}</span>
                      </div>
                      {isActivityOpen ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                    </button>
                    
                    <AnimatePresence>
                      {isActivityOpen && (
                        <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="overflow-hidden">
                          <div className="pt-4 space-y-3">
                            {adminComments.length === 0 ? (
                              <p className="text-sm text-slate-400 bg-slate-50 p-4 rounded-lg text-center">No comments yet.</p>
                            ) : (
                              adminComments.map(item => (
                                <div key={item.id} className="p-3 bg-slate-50 rounded-lg border border-slate-100">
                                  <div className="flex items-center justify-between mb-1">
                                    <span className="text-xs font-bold text-slate-700">{item.adminUsername}</span>
                                    <span className="text-[10px] text-slate-400">{new Date(item.createdAt).toLocaleString()}</span>
                                  </div>
                                  <p className="text-sm text-slate-800">{item.comment}</p>
                                </div>
                              ))
                            )}
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                )}
              </div>
            </div>

            {/* Slide 2: Mentor */}
            <div className="w-full flex-shrink-0 p-1">
              <div className={`bg-white rounded-2xl border ${!proposalDone ? 'border-gray-100 bg-gray-50/50' : mentorDone ? 'border-gray-200 opacity-80' : 'border-blue-300 shadow-md ring-4 ring-blue-50'} p-6 transition-all h-full`}>
                <SectionHeading num={2} title="Mentor Assignment" isLocked={!proposalDone} isCompleted={mentorDone} />
                
                {!proposalDone ? (
                  <div className="flex flex-col items-center justify-center py-20 text-gray-400">
                    <Lock className="w-12 h-12 mb-4 text-gray-300" />
                    <p className="text-sm text-gray-500 font-bold">Approve Capstone 1 to unlock your Mentor.</p>
                  </div>
                ) : !mentorDone ? (
                  <div className="flex flex-col items-center justify-center py-20 text-blue-500">
                    <User className="w-12 h-12 mb-4 text-blue-300 animate-pulse" />
                    <p className="text-sm font-bold">Admin is currently assigning a mentor for you.</p>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-6">
                    <div className="bg-blue-50 border border-blue-100 p-6 rounded-xl col-span-2 flex items-center gap-4">
                       <div className="w-16 h-16 rounded-full bg-blue-200 flex items-center justify-center text-blue-700 font-bold text-2xl">
                          {submission?.mentor?.name?.charAt(0)}
                       </div>
                       <div>
                         <h3 className="text-xl font-bold text-slate-900">{submission?.mentor?.name}</h3>
                         <p className="text-sm text-slate-600 font-semibold">{submission?.mentor?.team}</p>
                       </div>
                    </div>
                    <div className="p-4 border border-slate-100 rounded-xl">
                      <p className="text-xs font-bold text-slate-400 uppercase mb-1">Phone</p>
                      <p className="text-sm font-bold text-slate-800">{submission?.mentor?.phone || 'N/A'}</p>
                    </div>
                    <div className="p-4 border border-slate-100 rounded-xl">
                      <p className="text-xs font-bold text-slate-400 uppercase mb-1">LinkedIn</p>
                      {submission?.mentor?.linkedin ? (
                        <a href={submission.mentor.linkedin} target="_blank" rel="noreferrer" className="text-sm font-bold text-blue-600 hover:underline flex items-center gap-1">View Profile <ExternalLink className="w-3 h-3" /></a>
                      ) : <p className="text-sm font-bold text-slate-800">N/A</p>}
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Slide 3: Pre-Viva Report & PPT */}
            <div className="w-full flex-shrink-0 p-1">
               <div className={`bg-white rounded-2xl border ${!mentorDone ? 'border-gray-100 bg-gray-50/50' : preVivaDone ? 'border-gray-200 opacity-80' : 'border-amber-300 shadow-md ring-4 ring-amber-50'} p-6 transition-all h-full`}>
                <SectionHeading num={3} title="Report & PPT Review" isLocked={!mentorDone} isCompleted={preVivaDone} />
                
                {!mentorDone ? (
                  <div className="flex flex-col items-center justify-center py-20 text-gray-400">
                    <Lock className="w-12 h-12 mb-4 text-gray-300" />
                    <p className="text-sm text-gray-500 font-bold">Assigned mentor is required to unlock Report submission.</p>
                  </div>
                ) : (
                  <form onSubmit={submitPreViva} className="space-y-6">
                    <div className={`rounded-xl border p-4 ${preVivaDone ? 'border-emerald-200 bg-emerald-50' : 'border-amber-200 bg-amber-50'}`}>
                      <p className="text-sm font-bold text-slate-800">Status: {submission?.capstone1Status?.replace('_', ' ') || 'NOT STARTED'}</p>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <label className="text-xs font-bold text-slate-500 uppercase">GitHub Link</label>
                        <input value={reportGithubLink} onChange={e => setReportGithubLink(e.target.value)} className="w-full mt-1 p-2 border rounded-lg text-sm" placeholder="https://github.com/..." />
                      </div>
                      <div>
                        <label className="text-xs font-bold text-slate-500 uppercase">Live Project Link</label>
                        <input value={reportLiveLink} onChange={e => setReportLiveLink(e.target.value)} className="w-full mt-1 p-2 border rounded-lg text-sm" placeholder="https://..." />
                      </div>
                      <div className="col-span-2 space-y-4">
                         <div>
                           <label className="text-xs font-bold text-slate-500 uppercase block mb-2">Upload Report Doc <span className="text-red-500">*</span></label>
                           <input type="file" accept=".doc,.docx,.pdf" onChange={e => setReportDoc(e.target.files?.[0] || null)} className="text-sm file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-amber-50 file:text-amber-700 hover:file:bg-amber-100" />
                         </div>
                         <div>
                           <label className="text-xs font-bold text-slate-500 uppercase block mb-2">Upload PPT <span className="text-red-500">*</span></label>
                           <input type="file" accept=".pdf,.ppt,.pptx" onChange={e => setReportPpt(e.target.files?.[0] || null)} className="text-sm file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-amber-50 file:text-amber-700 hover:file:bg-amber-100" />
                         </div>
                      </div>
                    </div>

                    <div className="flex justify-end pt-4">
                      <Button type="submit" isLoading={isSaving} className="bg-amber-600 hover:bg-amber-700 text-white">Submit Report & PPT</Button>
                    </div>
                  </form>
                )}
              </div>
            </div>

            {/* Slide 4: Viva */}
            <div className="w-full flex-shrink-0 p-1">
               <div className={`bg-white rounded-2xl border ${!preVivaDone ? 'border-gray-100 bg-gray-50/50' : vivaDone ? 'border-gray-200 opacity-80' : 'border-pink-300 shadow-md ring-4 ring-pink-50'} p-6 transition-all h-full`}>
                <SectionHeading num={4} title="Viva Session" isLocked={!preVivaDone} isCompleted={vivaDone} />
                
                {!preVivaDone ? (
                  <div className="flex flex-col items-center justify-center py-20 text-gray-400">
                    <Lock className="w-12 h-12 mb-4 text-gray-300" />
                    <p className="text-sm text-gray-500 font-bold">Your Report & PPT must be approved to schedule the Viva.</p>
                  </div>
                ) : !vivaDone ? (
                   <div className="flex flex-col items-center justify-center py-20 text-pink-500">
                    <p className="text-sm font-bold">Admin will schedule your Viva session soon.</p>
                  </div>
                ) : (
                  <div className="bg-pink-50 border border-pink-200 rounded-xl p-6">
                    <h3 className="text-xl font-bold text-slate-900 mb-4">Viva Scheduled!</h3>
                    <p className="text-sm font-bold text-slate-600 uppercase mb-1">Date & Time</p>
                    <p className="text-lg font-bold text-pink-600 mb-4">{new Date(submission?.viva?.scheduledAt || '').toLocaleString()}</p>
                    {submission?.viva?.notes && (
                      <>
                        <p className="text-xs font-bold text-slate-500 uppercase mb-1">Notes from Admin</p>
                        <p className="text-sm text-slate-700 bg-white p-3 rounded-lg border border-pink-100">{submission.viva.notes}</p>
                      </>
                    )}
                  </div>
                )}
              </div>
            </div>

            {/* Slide 5: Final Docs */}
            <div className="w-full flex-shrink-0 p-1">
              <div className={`bg-white rounded-2xl border ${!vivaDone ? 'border-gray-100 bg-gray-50/50' : finalDocsDone ? 'border-gray-200 opacity-80' : 'border-purple-300 shadow-md ring-4 ring-purple-50'} p-6 transition-all h-full`}>
                <SectionHeading num={5} title="Final Documents" isLocked={!vivaDone} isCompleted={finalDocsDone} />
                
                {!vivaDone ? (
                  <div className="flex flex-col items-center justify-center py-20 text-gray-400">
                    <Lock className="w-12 h-12 mb-4 text-gray-300" />
                    <p className="text-sm text-gray-500 font-bold">You must complete the Viva before submitting final documents.</p>
                  </div>
                ) : (
                  <form onSubmit={submitFinalDocs} className="space-y-6">
                    <div className={`rounded-xl border p-4 ${finalDocsDone ? 'border-emerald-200 bg-emerald-50' : 'border-purple-200 bg-purple-50'}`}>
                      <p className="text-sm font-bold text-slate-800">Status: {level === 1 ? submission?.capstone1Status : submission?.capstone2Status?.replace('_', ' ')}</p>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <label className="text-xs font-bold text-slate-500 uppercase">Final GitHub Link</label>
                        <input value={cap2GithubLink} onChange={e => setCap2GithubLink(e.target.value)} className="w-full mt-1 p-2 border rounded-lg text-sm" placeholder="https://github.com/..." />
                      </div>
                      <div>
                        <label className="text-xs font-bold text-slate-500 uppercase">Final Live Project Link</label>
                        <input value={cap2LiveLink} onChange={e => setCap2LiveLink(e.target.value)} className="w-full mt-1 p-2 border rounded-lg text-sm" placeholder="https://..." />
                      </div>
                      <div className="col-span-2 space-y-4">
                         <div>
                           <label className="text-xs font-bold text-slate-500 uppercase block mb-2">Final Report & Code Zip <span className="text-red-500">*</span></label>
                           <input type="file" accept=".doc,.docx,.pdf,.zip" onChange={e => setCap2Report(e.target.files?.[0] || null)} className="text-sm file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-purple-50 file:text-purple-700 hover:file:bg-purple-100" />
                         </div>
                         <div>
                           <label className="text-xs font-bold text-slate-500 uppercase block mb-2">Final PPT & Plagiarism Report <span className="text-red-500">*</span></label>
                           <input type="file" accept=".pdf,.ppt,.pptx" onChange={e => setCap2Ppt(e.target.files?.[0] || null)} className="text-sm file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-purple-50 file:text-purple-700 hover:file:bg-purple-100" />
                         </div>
                      </div>
                    </div>

                    <div className="flex justify-end pt-4">
                      <Button type="submit" isLoading={isSaving} className="bg-purple-600 hover:bg-purple-700 text-white">Submit Final Docs</Button>
                    </div>
                  </form>
                )}

                {/* Activity Log for Final Docs */}
                {submission && finalDocsDone && (
                  <div className="mt-8 pt-6 border-t border-gray-100">
                    <button
                      type="button"
                      onClick={() => setIsActivityOpen(!isActivityOpen)}
                      className="w-full flex items-center justify-between py-2 text-slate-600 hover:text-slate-900 transition-colors"
                    >
                      <div className="flex items-center gap-2">
                         <span className="text-sm font-bold">Activity & Comments History</span>
                      </div>
                      {isActivityOpen ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                    </button>
                    
                    <AnimatePresence>
                      {isActivityOpen && (
                        <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="overflow-hidden">
                           <div className="pt-4 space-y-3">
                              <p className="text-sm text-slate-400 bg-slate-50 p-4 rounded-lg text-center">No comments yet.</p>
                           </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                )}
              </div>
            </div>

          </motion.div>
        </div>
      </div>
      </>
      )}
    </div>
  )
}
