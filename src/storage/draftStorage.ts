import type { WriteFormDraft } from '../types/journal'

const DRAFT_KEY_PREFIX = 'lesson-log-draft-'

function getDraftKey(groupId: string): string {
  return `${DRAFT_KEY_PREFIX}${groupId}`
}

export function getDraft(groupId: string): WriteFormDraft | null {
  const raw = localStorage.getItem(getDraftKey(groupId))
  if (!raw) return null

  try {
    return JSON.parse(raw) as WriteFormDraft
  } catch {
    return null
  }
}

export function saveDraft(draft: WriteFormDraft): void {
  localStorage.setItem(getDraftKey(draft.groupId), JSON.stringify(draft))
}

export function deleteDraft(groupId: string): void {
  localStorage.removeItem(getDraftKey(groupId))
}
