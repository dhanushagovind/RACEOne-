export interface CapstoneMilestone {
  id: string
  title: string
  owner: 'STUDENT' | 'ADMIN'
  completed: boolean
}

export const DEFAULT_CAPSTONE_1_MILESTONES: CapstoneMilestone[] = [
  { id: 'proposal-submitted', title: 'Proposal Submitted', owner: 'STUDENT', completed: false },
  { id: 'proposal-approved', title: 'Proposal Approved', owner: 'ADMIN', completed: false },
  { id: 'mid-review-submitted', title: 'Mid Review Submitted', owner: 'STUDENT', completed: false },
  { id: 'final-signoff', title: 'Final Sign-off', owner: 'ADMIN', completed: false },
]

export function parseMilestones(raw: string | null | undefined): CapstoneMilestone[] {
  if (!raw) return DEFAULT_CAPSTONE_1_MILESTONES

  try {
    const parsed = JSON.parse(raw)
    if (!Array.isArray(parsed)) return DEFAULT_CAPSTONE_1_MILESTONES

    const normalized = parsed
      .map((item) => ({
        id: String(item?.id || ''),
        title: String(item?.title || ''),
        owner: (item?.owner === 'ADMIN' ? 'ADMIN' : 'STUDENT') as 'ADMIN' | 'STUDENT',
        completed: Boolean(item?.completed),
      }))
      .filter((item) => item.id && item.title)

    if (normalized.length === 0) return DEFAULT_CAPSTONE_1_MILESTONES
    return normalized
  } catch {
    return DEFAULT_CAPSTONE_1_MILESTONES
  }
}
