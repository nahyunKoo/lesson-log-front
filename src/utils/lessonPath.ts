import type { LessonSummary } from '../types/lesson'

export function getWritePath(groupId: string, classDate: string): string {
  return `/write/${encodeURIComponent(groupId)}?date=${classDate}`
}

export function getMovePath(groupId: string, classDate: string): string {
  return `/write/${encodeURIComponent(groupId)}/move?date=${classDate}`
}

export function getLessonPath({
  groupId,
  classDate,
  journalId,
  hasUnfinishedChanges,
}: LessonSummary): string {
  return journalId === null || hasUnfinishedChanges
    ? getWritePath(groupId, classDate)
    : `/journal/${journalId}`
}
