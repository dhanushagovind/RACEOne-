import { useState, FormEvent } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { CheckCircle2, ChevronDown, ChevronUp, Lock, ExternalLink, User } from 'lucide-react'
import Button from '@/components/ui/Button'
import { RACE_DOMAINS, type RaceDomain } from '@/lib/curated-projects'

export function ProjectWorkspace({ projectLevel, project, onRefresh, raceProjects, fetchRaceProjects }: any) {
  const [isActivityOpen, setIsActivityOpen] = useState(false)
  const [isSaving, setIsSaving] = useState(false)

  // Form states
  const [projectType, setProjectType] = useState(project?.project_type || 'OTHERS')
  const [title, setTitle] = useState(project?.title || '')
  const [abstract, setAbstract] = useState(project?.abstract || '')
  const [raceDomain, setRaceDomain] = useState(project?.race_project_domain || 'Artificial Intelligence')
  const [raceTitle, setRaceTitle] = useState(project?.title || '')
  
  const [githubLink, setGithubLink] = useState(project?.report_github_link || '')
  const [liveLink, setLiveLink] = useState(project?.report_live_link || '')
  const [reportFiles, setReportFiles] = useState<File[]>([])

  const canEditProposal = !project || project.review_status === 'REJECTED' || project.review_status === 'CHANGES_REQUESTED'
  const proposalDone = project?.review_status === 'APPROVED'
  const mentorDone = Boolean(project?.mentor_name)
  const reportDone = Boolean(project?.report_status === 'SUBMITTED' || project?.report_status === 'CHANGES_REQUESTED' || project?.report_status === 'APPROVED')
  const vivaDone = Boolean(project?.viva_scheduled_at)

  const adminComments = project?.review_comments?.filter((c: any) => c.comment?.trim().length > 0) || []

  const submitProposal = async (e: FormEvent) => {
    e.preventDefault()
    setIsSaving(true)
    const formData = new FormData()
    formData.set('capstone_level', String(projectLevel))
    formData.set('projectType', projectType)
    if (projectType === 'RACE') {
      formData.set('raceProjectDomain', raceDomain)
      formData.set('raceProjectTitle', raceTitle)
    } else {
      formData.set('title', title)
      formData.set('abstract', abstract)
    }
    // file upload omitted for brevity
    
    try {
      const res = await fetch('/api/projects/submit', { method: 'POST', body: formData })
      if (res.ok) onRefresh()
    } finally {
      setIsSaving(false)
    }
  }

  const submitReport = async (e: FormEvent) => {
    e.preventDefault()
    setIsSaving(true)
    const formData = new FormData()
    formData.set('capstone_level', String(projectLevel))
    formData.set('phase', 'REPORT')
    formData.set('reportGithubLink', githubLink)
    formData.set('reportLiveLink', liveLink)
    try {
      const res = await fetch('/api/projects/submit', { method: 'POST', body: formData })
      if (res.ok) onRefresh()
    } finally {
      setIsSaving(false)
    }
  }

  return (
    <div className="space-y-8 p-4">
      <h2 className="text-xl font-bold text-slate-800">Capstone {projectLevel} Workspace</h2>
      
      {/* 1. Proposal */}
      <div className={`p-6 rounded-2xl border ${proposalDone ? 'bg-white border-slate-200' : 'bg-orange-50/30 border-orange-200 ring-2 ring-orange-100'}`}>
        <h3 className="text-lg font-bold text-slate-800 mb-4 flex items-center gap-2">
          1. Proposal
          {proposalDone && <CheckCircle2 className="w-5 h-5 text-emerald-500" />}
        </h3>
        
        {proposalDone ? (
          <div className="p-4 bg-emerald-50 border border-emerald-100 rounded-xl">
             <p className="text-sm font-bold text-emerald-800">Proposal Approved</p>
             <p className="text-sm text-emerald-700 mt-1">Title: {project?.title}</p>
          </div>
        ) : (
          <form onSubmit={submitProposal} className="space-y-4">
            <div>
              <label className="text-xs font-bold text-slate-500 uppercase mb-2 block">Project Type</label>
              <div className="flex gap-2">
                {['RACE', 'SPONSORED', 'OTHERS'].map(type => (
                  <button key={type} type="button" onClick={() => setProjectType(type)} className={`flex-1 py-2 rounded-lg text-xs font-bold border transition ${projectType === type ? 'bg-orange-100 border-orange-300 text-orange-700' : 'bg-white border-slate-200 text-slate-600'}`}>
                    {type}
                  </button>
                ))}
              </div>
            </div>
            {projectType === 'RACE' ? (
              <>
                <div>
                  <label className="text-xs font-bold text-slate-500 uppercase">Domain</label>
                  <select value={raceDomain} onChange={e => { setRaceDomain(e.target.value); fetchRaceProjects(e.target.value) }} className="w-full mt-1 p-2 border rounded-lg text-sm bg-white">
                    {RACE_DOMAINS.map(d => <option key={d} value={d}>{d}</option>)}
                  </select>
                </div>
                <div>
                  <label className="text-xs font-bold text-slate-500 uppercase">Project</label>
                  <select value={raceTitle} onChange={e => setRaceTitle(e.target.value)} className="w-full mt-1 p-2 border rounded-lg text-sm bg-white">
                    <option value="">Select a project...</option>
                    {raceProjects.map((p: any) => <option key={p.title} value={p.title}>{p.title}</option>)}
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
              </>
            )}
            {project?.review_status && project.review_status !== 'PENDING' && (
              <div className={`p-3 rounded-lg text-sm font-bold ${project.review_status === 'CHANGES_REQUESTED' ? 'bg-amber-100 text-amber-800' : 'bg-slate-100 text-slate-800'}`}>
                Status: {project.review_status.replace('_', ' ')}
              </div>
            )}
            <div className="flex justify-end pt-2">
              <Button type="submit" isLoading={isSaving} className="bg-orange-500 hover:bg-orange-600 text-white">Submit Proposal</Button>
            </div>
          </form>
        )}
      </div>

      {/* 2. Mentor */}
      <div className={`p-6 rounded-2xl border ${!proposalDone ? 'bg-slate-50/50 border-slate-100' : mentorDone ? 'bg-white border-slate-200' : 'bg-blue-50/30 border-blue-200 ring-2 ring-blue-100'}`}>
        <h3 className="text-lg font-bold text-slate-800 mb-4 flex items-center gap-2">
          2. Mentor
          {mentorDone && <CheckCircle2 className="w-5 h-5 text-emerald-500" />}
        </h3>
        {!proposalDone ? (
          <div className="text-slate-400 text-sm font-bold flex items-center gap-2"><Lock className="w-4 h-4"/> Proposal must be approved first.</div>
        ) : !mentorDone ? (
          <div className="text-blue-500 text-sm font-bold animate-pulse">Waiting for admin to assign a mentor...</div>
        ) : (
          <div className="flex items-center gap-4 bg-blue-50 p-4 rounded-xl border border-blue-100">
             <div className="w-12 h-12 rounded-full bg-blue-200 flex items-center justify-center text-blue-700 font-bold text-xl">{project.mentor_name.charAt(0)}</div>
             <div>
               <p className="font-bold text-slate-900">{project.mentor_name}</p>
               <p className="text-xs text-slate-500">{project.mentor_team}</p>
             </div>
          </div>
        )}
      </div>

      {/* 3. Report */}
      <div className={`p-6 rounded-2xl border ${!mentorDone ? 'bg-slate-50/50 border-slate-100' : project?.report_status === 'APPROVED' ? 'bg-white border-slate-200' : 'bg-purple-50/30 border-purple-200 ring-2 ring-purple-100'}`}>
        <h3 className="text-lg font-bold text-slate-800 mb-4 flex items-center gap-2">
          3. Final Report & PPT
          {project?.report_status === 'APPROVED' && <CheckCircle2 className="w-5 h-5 text-emerald-500" />}
        </h3>
        {!mentorDone ? (
          <div className="text-slate-400 text-sm font-bold flex items-center gap-2"><Lock className="w-4 h-4"/> Mentor must be assigned first.</div>
        ) : project?.report_status === 'APPROVED' ? (
           <div className="p-4 bg-emerald-50 border border-emerald-100 rounded-xl text-emerald-800 text-sm font-bold">Report Approved</div>
        ) : (
          <form onSubmit={submitReport} className="space-y-4">
             <div>
                <label className="text-xs font-bold text-slate-500 uppercase">GitHub Link</label>
                <input value={githubLink} onChange={e => setGithubLink(e.target.value)} className="w-full mt-1 p-2 border rounded-lg text-sm" placeholder="https://github.com/..." />
              </div>
              <div>
                <label className="text-xs font-bold text-slate-500 uppercase">Live Link</label>
                <input value={liveLink} onChange={e => setLiveLink(e.target.value)} className="w-full mt-1 p-2 border rounded-lg text-sm" placeholder="https://..." />
              </div>
              <div className="flex justify-end pt-2">
                <Button type="submit" isLoading={isSaving} className="bg-purple-600 hover:bg-purple-700 text-white">Submit Report</Button>
              </div>
          </form>
        )}
      </div>

      {/* 4. Viva */}
      <div className={`p-6 rounded-2xl border ${project?.report_status !== 'APPROVED' ? 'bg-slate-50/50 border-slate-100' : vivaDone ? 'bg-white border-slate-200' : 'bg-pink-50/30 border-pink-200 ring-2 ring-pink-100'}`}>
        <h3 className="text-lg font-bold text-slate-800 mb-4 flex items-center gap-2">
          4. Viva
          {vivaDone && <CheckCircle2 className="w-5 h-5 text-emerald-500" />}
        </h3>
        {project?.report_status !== 'APPROVED' ? (
          <div className="text-slate-400 text-sm font-bold flex items-center gap-2"><Lock className="w-4 h-4"/> Report must be approved first.</div>
        ) : !vivaDone ? (
          <div className="text-pink-500 text-sm font-bold animate-pulse">Waiting for Viva scheduling...</div>
        ) : (
          <div className="p-4 bg-pink-50 border border-pink-200 rounded-xl">
             <p className="text-sm font-bold text-pink-600">{new Date(project.viva_scheduled_at).toLocaleString()}</p>
             {project.viva_notes && <p className="text-xs text-slate-700 mt-2">{project.viva_notes}</p>}
          </div>
        )}
      </div>

      {/* Activity Log */}
      <div className="mt-8 pt-6 border-t border-gray-200">
        <button type="button" onClick={() => setIsActivityOpen(!isActivityOpen)} className="w-full flex items-center justify-between py-2 text-slate-600 hover:text-slate-900 transition-colors">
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
                  adminComments.map((item: any) => (
                    <div key={item.id} className="p-3 bg-slate-50 rounded-lg border border-slate-100">
                      <div className="flex items-center justify-between mb-1">
                        <span className="text-xs font-bold text-slate-700">{item.adminUsername || 'Admin'}</span>
                        <span className="text-[10px] text-slate-400">{new Date(item.created_at).toLocaleString()}</span>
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
    </div>
  )
}
