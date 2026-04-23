'use client'

import { useEffect, useMemo, useState } from 'react'
import { CheckCircle2, MessageSquareWarning, XCircle } from 'lucide-react'
import { Card } from '@/components/ui/Card'
import { DataTable } from '@/components/ui/DataTable'
import { SearchInput } from '@/components/ui/SearchInput'
import Button from '@/components/ui/Button'
import { Modal } from '@/components/ui/Modal'
import { useToast } from '@/components/ui/Toast'

type ReviewStatus = 'PENDING' | 'APPROVED' | 'REJECTED' | 'CHANGES_REQUESTED'

type Milestone = {
  id: string
  title: string
  owner: 'STUDENT' | 'ADMIN'
  completed: boolean
}

type SubmissionRow = {
  id: number
  title: string
  abstract: string
  projectType: string
  raceProjectDomain: string | null
  reviewStatus: ReviewStatus
  updatedAt: string
  milestones: Milestone[]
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
  latestComment: {
    decision: string
    comment: string
    adminUsername: string
    createdAt: string
  } | null
}

const statusStyles: Record<ReviewStatus, string> = {
  PENDING: 'bg-yellow-50 text-yellow-700 border-yellow-200',
  APPROVED: 'bg-green-50 text-green-700 border-green-200',
  REJECTED: 'bg-red-50 text-red-700 border-red-200',
  CHANGES_REQUESTED: 'bg-blue-50 text-blue-700 border-blue-200',
}

export default function ReviewsPage() {
  const { addToast } = useToast()
  const [search, setSearch] = useState('')
  const [isLoading, setIsLoading] = useState(true)
  const [rows, setRows] = useState<SubmissionRow[]>([])
  const [active, setActive] = useState<SubmissionRow | null>(null)
  const [comment, setComment] = useState('')
  const [isDeciding, setIsDeciding] = useState(false)

  const fetchRows = async () => {
    setIsLoading(true)
    try {
      const params = new URLSearchParams()
      if (search) params.set('search', search)
      const response = await fetch(`/api/admin/capstone1/submissions?${params.toString()}`)
      const data = await response.json()

      if (!response.ok || !data.success) {
        throw new Error(data.error || 'Failed to load submissions')
      }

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

  const pendingCount = useMemo(() => rows.filter((row) => row.reviewStatus === 'PENDING').length, [rows])

  const decide = async (decision: ReviewStatus) => {
    if (!active) return

    if ((decision === 'REJECTED' || decision === 'CHANGES_REQUESTED') && !comment.trim()) {
      addToast('error', 'Comment is required for rejection or changes requested')
      return
    }

    setIsDeciding(true)
    try {
      const response = await fetch(`/api/admin/capstone1/submissions/${active.id}/decision`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ decision, comment: comment.trim() }),
      })
      const data = await response.json()

      if (!response.ok || !data.success) {
        throw new Error(data.error || 'Failed to update decision')
      }

      addToast('success', data.message || 'Decision updated')
      setActive(null)
      setComment('')
      fetchRows()
    } catch (error) {
      addToast('error', error instanceof Error ? error.message : 'Failed to update decision')
    } finally {
      setIsDeciding(false)
    }
  }

  const toggleAdminMilestone = async (submissionId: number, milestoneId: string, completed: boolean) => {
    try {
      const response = await fetch(`/api/admin/capstone1/submissions/${submissionId}/milestones`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ milestoneId, completed: !completed }),
      })
      const data = await response.json()

      if (!response.ok || !data.success) {
        throw new Error(data.error || 'Failed to update milestone')
      }

      setActive((prev) => {
        if (!prev || prev.id !== submissionId) return prev
        return {
          ...prev,
          milestones: data.data?.milestones || prev.milestones,
          milestoneProgress: {
            completed: (data.data?.milestones || prev.milestones).filter((m: Milestone) => m.completed).length,
            total: (data.data?.milestones || prev.milestones).length,
          },
        }
      })
      fetchRows()
      addToast('success', 'Milestone updated')
    } catch (error) {
      addToast('error', error instanceof Error ? error.message : 'Failed to update milestone')
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Capstone Reviews</h1>
          <p className="text-sm text-gray-500 mt-1">Review, approve, reject, and request changes with comments.</p>
        </div>
        <div className="rounded-lg border border-gray-200 bg-white px-4 py-2">
          <p className="text-xs text-gray-500">Pending Reviews</p>
          <p className="text-lg font-bold text-gray-900">{pendingCount}</p>
        </div>
      </div>

      <div className="flex gap-4">
        <SearchInput
          value={search}
          onChange={setSearch}
          placeholder="Search by student username or title..."
          className="max-w-xl"
        />
      </div>

      <Card>
        <DataTable
          columns={[
            {
              key: 'student',
              header: 'Student',
              render: (row: SubmissionRow) => (
                <div>
                  <p className="font-medium text-gray-900">{row.user.username}</p>
                  <p className="text-xs text-gray-500">{row.user.batchName || 'Unassigned batch'}</p>
                </div>
              ),
            },
            {
              key: 'title',
              header: 'Project',
              render: (row: SubmissionRow) => (
                <div>
                  <p className="font-medium text-gray-900">{row.title}</p>
                  <p className="text-xs text-gray-500">{row.projectType}{row.raceProjectDomain ? ` • ${row.raceProjectDomain}` : ''}</p>
                </div>
              ),
            },
            {
              key: 'progress',
              header: 'Milestones',
              render: (row: SubmissionRow) => (
                <span className="text-gray-700">{row.milestoneProgress.completed}/{row.milestoneProgress.total}</span>
              ),
            },
            {
              key: 'stage',
              header: 'Stage',
              render: (row: SubmissionRow) => (
                <div>
                  <p className="text-sm font-semibold text-gray-900">{row.pipeline?.currentStage || 'CAPSTONE 1 - Pending Review'}</p>
                  <p className="text-[11px] text-gray-500 mt-0.5">
                    CAP2: {row.pipeline?.capstone2 || 'LOCKED'} • PUB: {row.pipeline?.publication || 'LOCKED'}
                  </p>
                </div>
              ),
            },
            {
              key: 'status',
              header: 'Status',
              render: (row: SubmissionRow) => (
                <span className={`inline-flex px-2.5 py-1 rounded-full border text-xs font-medium ${statusStyles[row.reviewStatus]}`}>
                  {row.reviewStatus.replace('_', ' ')}
                </span>
              ),
            },
            {
              key: 'updated',
              header: 'Updated',
              render: (row: SubmissionRow) => (
                <span className="text-gray-500 text-sm">{new Date(row.updatedAt).toLocaleDateString()}</span>
              ),
            },
            {
              key: 'actions',
              header: 'Actions',
              render: (row: SubmissionRow) => (
                <Button type="button" size="sm" variant="secondary" onClick={() => setActive(row)}>
                  Review
                </Button>
              ),
            },
          ]}
          data={rows}
          keyExtractor={(row) => row.id}
          isLoading={isLoading}
          emptyMessage="No capstone submissions found."
        />
      </Card>

      <Modal
        isOpen={Boolean(active)}
        onClose={() => {
          setActive(null)
          setComment('')
        }}
        title="Review Submission"
        size="lg"
      >
        {active && (
          <div className="space-y-4">
            <div className="rounded-lg border border-gray-200 bg-gray-50 p-4">
              <p className="text-xs text-gray-500">Student</p>
              <p className="font-medium text-gray-900">{active.user.username}</p>
              <p className="text-xs text-gray-500 mt-2">Project</p>
              <p className="text-sm text-gray-900">{active.title}</p>
              <p className="text-xs text-gray-600 mt-2 leading-relaxed">{active.abstract}</p>
            </div>

            <div className="rounded-lg border border-gray-200 p-4">
              <p className="text-sm font-semibold text-gray-900 mb-2">Milestones / Stages</p>
              <div className="space-y-2">
                {active.milestones
                  .map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => toggleAdminMilestone(active.id, item.id, item.completed)}
                      className={`w-full rounded-lg border px-3 py-2 flex items-center justify-between ${
                        item.completed ? 'border-green-200 bg-green-50' : 'border-gray-200 bg-white hover:border-orange-300'
                      }`}
                    >
                      <div className="text-left">
                        <span className="text-sm text-gray-800">{item.title}</span>
                        <p className="text-[11px] text-gray-500 mt-0.5">
                          {item.owner === 'ADMIN' ? 'Admin-owned stage' : 'Student-owned stage'}
                        </p>
                      </div>
                      {item.completed ? <CheckCircle2 className="w-4 h-4 text-green-600" /> : <span className="text-xs text-gray-500">Mark done</span>}
                    </button>
                  ))}
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Comment for decision</label>
              <textarea
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                rows={4}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-orange-500"
                placeholder="Required for rejection or changes requested"
              />
            </div>

            <div className="flex flex-wrap items-center gap-2 justify-end">
              <Button type="button" variant="secondary" onClick={() => decide('APPROVED')} isLoading={isDeciding}>
                <CheckCircle2 className="w-4 h-4" /> Approve
              </Button>
              <Button type="button" variant="secondary" onClick={() => decide('CHANGES_REQUESTED')} isLoading={isDeciding}>
                <MessageSquareWarning className="w-4 h-4" /> Request Changes
              </Button>
              <Button type="button" variant="danger" onClick={() => decide('REJECTED')} isLoading={isDeciding}>
                <XCircle className="w-4 h-4" /> Reject
              </Button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  )
}
