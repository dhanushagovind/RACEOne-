'use client'

import Link from 'next/link'
import { useEffect, useMemo, useState } from 'react'
import {
  ArrowRight,
  CheckCircle2,
  Clock,
  FileText,
  MessageSquareWarning,
  RefreshCw,
  Users,
  XCircle,
  FileUp,
  GraduationCap
} from 'lucide-react'
import { SearchInput } from '@/components/ui/SearchInput'
import { useToast } from '@/components/ui/Toast'

type ReviewStatus = 'PENDING' | 'APPROVED' | 'REJECTED' | 'CHANGES_REQUESTED'

type SubmissionRow = {
  id: number
  capstoneLevel: number
  title: string
  abstract: string
  projectType: string
  raceProjectDomain: string | null
  reviewStatus: ReviewStatus
  updatedAt: string
  milestones: { id: string; completed: boolean }[]
  user: {
    id: number
    username: string
    batchName: string | null
  }
  milestoneProgress: {
    completed: number
    total: number
  }
  pipeline: {
    currentStage: string
    capstone1: string
    capstone2: string
    publication: string
  }
  capstone2Status: 'NOT_STARTED' | 'SUBMITTED' | 'CHANGES_REQUESTED' | 'APPROVED'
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
  latestComment: {
    decision: string
    comment: string
    adminUsername: string
    createdAt: string
  } | null
}

type PipelineGroup = 'ALL' | 'PROPOSAL' | 'MENTOR' | 'VIVA' | 'COMPLETED'

const TAB_CONFIG: { key: PipelineGroup; label: string; icon: React.ReactNode }[] = [
  { key: 'ALL', label: 'All', icon: <Users className="w-3.5 h-3.5" /> },
  { key: 'PROPOSAL', label: '1. Proposal', icon: <FileText className="w-3.5 h-3.5" /> },
  { key: 'MENTOR', label: '2. Mentor', icon: <Users className="w-3.5 h-3.5" /> },
  { key: 'VIVA', label: '3. Viva', icon: <Clock className="w-3.5 h-3.5" /> },
  { key: 'COMPLETED', label: 'Completed', icon: <GraduationCap className="w-3.5 h-3.5" /> },
]

function getPipelineGroup(row: SubmissionRow): PipelineGroup {
  if (row.pipeline.capstone1 !== 'APPROVED') return 'PROPOSAL';
  if (!row.mentor.name) return 'MENTOR';
  if (!row.viva.scheduledAt) return 'VIVA';
  return 'COMPLETED';
}

const PIPELINE_CONFIG: Record<string, { bg: string; text: string }> = {
  LOCKED: { bg: 'bg-gray-100', text: 'text-gray-500' },
  UNLOCKED: { bg: 'bg-emerald-100', text: 'text-emerald-700' },
  IN_PROGRESS: { bg: 'bg-amber-100', text: 'text-amber-700' },
}

function getPipelineStyle(val: string) {
  return PIPELINE_CONFIG[val] || PIPELINE_CONFIG['LOCKED']
}

function StageChip({ label, val }: { label: string; val: string }) {
  const style = getPipelineStyle(val)
  return (
    <span className={`inline-flex items-center gap-1 rounded-md px-1.5 py-0.5 text-[10px] font-semibold ${style.bg} ${style.text}`}>
      {label}: {val}
    </span>
  )
}

export default function ReviewsPage() {
  const { addToast } = useToast()
  const [search, setSearch] = useState('')
  const [isLoading, setIsLoading] = useState(true)
  const [rows, setRows] = useState<SubmissionRow[]>([])
  const [activeTab, setActiveTab] = useState<PipelineGroup>('ALL')
  const [projectFilter, setProjectFilter] = useState<'ALL' | 'CAP1' | 'CAP2' | 'PUB'>('ALL')

  const fetchRows = async () => {
    setIsLoading(true)
    try {
      const params = new URLSearchParams()
      if (search) params.set('search', search)
      const response = await fetch(`/api/admin/capstone1/submissions?${params.toString()}`)
      const data = await response.json()
      if (!response.ok || !data.success) throw new Error(data.error || 'Failed to load submissions')
      setRows(data.data || [])
    } catch (error) {
      addToast('error', error instanceof Error ? error.message : 'Failed to load submissions')
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    fetchRows()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [search])

  const counts = useMemo(() => {
    const c: Record<string, number> = { ALL: 0, PROPOSAL: 0, MENTOR: 0, VIVA: 0, COMPLETED: 0 }
    rows.forEach((r) => {
      if (projectFilter === 'CAP1' && r.capstoneLevel !== 1) return;
      if (projectFilter === 'CAP2' && r.capstoneLevel !== 2) return;
      // Publications might be level 3 or just handled differently later.

      c['ALL'] += 1;
      const group = getPipelineGroup(r);
      c[group] = (c[group] || 0) + 1;
    })
    return c
  }, [rows, projectFilter])

  const filtered = useMemo(() => {
    return rows.filter((r) => {
      if (projectFilter === 'CAP1' && r.capstoneLevel !== 1) return false;
      if (projectFilter === 'CAP2' && r.capstoneLevel !== 2) return false;
      
      if (activeTab === 'ALL') return true;
      return getPipelineGroup(r) === activeTab;
    })
  }, [rows, activeTab, projectFilter])

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-start justify-between gap-4 flex-wrap">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Capstone Tracker</h1>
          <p className="text-sm text-gray-500 mt-1">
            Track and manage student progress across the entire Capstone lifecycle.
          </p>
        </div>
        <button
          type="button"
          onClick={fetchRows}
          className="inline-flex items-center gap-1.5 text-sm text-gray-500 hover:text-gray-800 border border-gray-200 rounded-lg px-3 py-1.5 hover:bg-gray-50 transition"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${isLoading ? 'animate-spin' : ''}`} />
          Refresh
        </button>
      </div>

      {/* Toolbar */}
      <div className="flex items-center justify-between gap-3 flex-wrap">
        <SearchInput
          value={search}
          onChange={setSearch}
          placeholder="Search student or project title…"
          className="max-w-sm"
        />
        <div className="flex items-center gap-2">
          <span className="text-sm font-semibold text-gray-500">Project:</span>
          <select 
            className="border border-gray-200 rounded-lg px-3 py-1.5 text-sm bg-white text-gray-700 outline-none focus:ring-2 focus:ring-orange-500"
            value={projectFilter}
            onChange={(e) => setProjectFilter(e.target.value as any)}
          >
            <option value="ALL">All Projects</option>
            <option value="CAP1">Capstone 1</option>
            <option value="CAP2">Capstone 2</option>
            <option value="PUB">Publications</option>
          </select>
        </div>
      </div>

      {/* Filter tabs */}
      <div className="flex items-center gap-1 overflow-x-auto pb-1 border-b border-gray-100">
        {TAB_CONFIG.map((tab) => (
          <button
            key={tab.key}
            type="button"
            onClick={() => setActiveTab(tab.key)}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium whitespace-nowrap transition ${
              activeTab === tab.key
                ? 'bg-orange-500 text-white shadow-sm'
                : 'text-gray-600 hover:bg-gray-100'
            }`}
          >
            {tab.icon}
            {tab.label}
            <span
              className={`ml-1 rounded-full px-1.5 py-0.5 text-[11px] font-bold ${
                activeTab === tab.key ? 'bg-white/20 text-white' : 'bg-gray-100 text-gray-600'
              }`}
            >
              {counts[tab.key] ?? 0}
            </span>
          </button>
        ))}
      </div>

      {/* Cards grid */}
      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="rounded-2xl border border-gray-100 bg-white p-5 space-y-3 animate-pulse">
              <div className="flex items-center gap-3">
                <div className="h-10 w-10 rounded-full bg-gray-100" />
                <div className="space-y-1.5 flex-1">
                  <div className="h-3 bg-gray-100 rounded w-1/2" />
                  <div className="h-2.5 bg-gray-100 rounded w-1/3" />
                </div>
              </div>
              <div className="h-2 bg-gray-100 rounded w-full" />
              <div className="h-2 bg-gray-100 rounded w-3/4" />
            </div>
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20 text-gray-400 gap-3">
          <FileText className="w-10 h-10" />
          <p className="text-sm">No submissions found in {activeTab}.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {filtered.map((row) => {
            const group = getPipelineGroup(row);

            return (
              <div
                key={row.id}
                className="group relative rounded-2xl border border-gray-100 bg-white hover:border-orange-200 hover:shadow-md transition-all duration-200 flex flex-col overflow-hidden"
              >
                {/* Top strip based on group */}
                <div className={`h-1 w-full ${
                  group === 'PROPOSAL' ? 'bg-amber-400' :
                  group === 'MENTOR' ? 'bg-blue-400' :
                  group === 'VIVA' ? 'bg-indigo-400' :
                  'bg-emerald-500'
                }`} />

                <div className="p-5 flex flex-col gap-4 flex-1">
                  {/* Student row */}
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-3">
                      <div className="h-9 w-9 rounded-full bg-orange-100 text-orange-600 flex items-center justify-center font-bold text-sm flex-shrink-0">
                        {row.user.username.charAt(0).toUpperCase()}
                      </div>
                      <div>
                        <Link href={`/dashboard/students/${row.user.id}`} className="text-sm font-bold text-blue-600 hover:text-blue-800 hover:underline leading-tight block mb-0.5">
                          {row.user.username}
                        </Link>
                        <p className="text-xs text-gray-400">{row.user.batchName || 'No batch'}</p>
                      </div>
                    </div>
                  </div>

                  {/* Project info */}
                  <div>
                    <p className="text-sm font-semibold text-gray-900 line-clamp-1">{row.title}</p>
                    <p className="text-[11px] font-medium text-orange-600 uppercase tracking-wide mt-1">
                      {row.pipeline.currentStage}
                    </p>
                  </div>

                  {/* Pipeline stages */}
                  <div className="flex flex-wrap gap-1 mt-auto">
                    <StageChip label="CAP1" val={row.pipeline.capstone1} />
                    <StageChip label="CAP2" val={row.pipeline.capstone2} />
                    <StageChip label="PUB" val={row.pipeline.publication} />
                  </div>

                  {/* Footer */}
                  <div className="flex items-center justify-between pt-3 border-t border-gray-50 mt-1">
                    <p className="text-[11px] text-gray-400">
                      Updated {new Date(row.updatedAt).toLocaleDateString()}
                    </p>
                    <Link
                      href={`/dashboard/reviews/${row.id}`}
                      className="inline-flex items-center gap-1.5 rounded-lg bg-orange-50 hover:bg-orange-100 text-orange-700 text-xs font-semibold px-3 py-1.5 transition"
                    >
                      Track Progress
                      <ArrowRight className="w-3.5 h-3.5" />
                    </Link>
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
