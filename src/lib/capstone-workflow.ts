import { parseMilestones, type CapstoneMilestone } from './capstone-milestones'

export type CapstonePhase = 'CAPSTONE_1' | 'CAPSTONE_2' | 'PUBLICATION'
export type Capstone2Status = 'NOT_STARTED' | 'SUBMITTED' | 'CHANGES_REQUESTED' | 'APPROVED'

export type CapstoneAsset = {
  id: string
  phase: 'CAPSTONE_2'
  kind: 'DOC' | 'PPT' | 'VIDEO'
  name: string
  path: string
  size: number
  uploadedAt: string
}

const DOC_EXTENSIONS = new Set(['pdf', 'doc', 'docx', 'txt'])
const PPT_EXTENSIONS = new Set(['ppt', 'pptx'])
const VIDEO_EXTENSIONS = new Set(['mp4', 'mov', 'avi', 'mkv', 'webm'])

export const CAPSTONE_FILE_RULES = {
  docMaxBytes: 15 * 1024 * 1024,
  videoMaxBytes: 100 * 1024 * 1024,
}

export function parseCapstoneAssets(raw: string | null | undefined): CapstoneAsset[] {
  if (!raw) return []
  try {
    const parsed = JSON.parse(raw)
    if (!Array.isArray(parsed)) return []
    return parsed
      .map((item): CapstoneAsset => {
        const rawKind = String(item?.kind || '')
        const kind: CapstoneAsset['kind'] =
          rawKind === 'VIDEO' ? 'VIDEO' : rawKind === 'PPT' ? 'PPT' : 'DOC'
        return {
          id: String(item?.id || ''),
          phase: 'CAPSTONE_2',
          kind,
          name: String(item?.name || ''),
          path: String(item?.path || ''),
          size: Number(item?.size || 0),
          uploadedAt: String(item?.uploadedAt || ''),
        }
      })
      .filter((item) => item.id && item.name && item.path && item.size > 0)
  } catch {
    return []
  }
}

export function detectAssetKind(fileName: string): 'DOC' | 'PPT' | 'VIDEO' | null {
  const ext = fileName.split('.').pop()?.toLowerCase() || ''
  if (DOC_EXTENSIONS.has(ext)) return 'DOC'
  if (PPT_EXTENSIONS.has(ext)) return 'PPT'
  if (VIDEO_EXTENSIONS.has(ext)) return 'VIDEO'
  return null
}

export function validateAssetFile(file: File): { ok: true; kind: 'DOC' | 'PPT' | 'VIDEO' } | { ok: false; error: string } {
  const kind = detectAssetKind(file.name)
  if (!kind) {
    return { ok: false, error: 'Only PDF/DOC/DOCX/TXT/PPT/PPTX/MP4/MOV/AVI/MKV/WEBM are allowed.' }
  }

  const maxBytes = kind === 'VIDEO' ? CAPSTONE_FILE_RULES.videoMaxBytes : CAPSTONE_FILE_RULES.docMaxBytes
  if (file.size > maxBytes) {
    return {
      ok: false,
      error:
        kind === 'VIDEO'
          ? 'Video too large. Max size is 100MB.'
          : 'Document/PPT too large. Max size is 15MB.',
    }
  }

  return { ok: true, kind }
}

export function areMilestonesComplete(raw: string | null | undefined): boolean {
  const milestones: CapstoneMilestone[] = parseMilestones(raw)
  return milestones.length > 0 && milestones.every((item) => item.completed)
}
