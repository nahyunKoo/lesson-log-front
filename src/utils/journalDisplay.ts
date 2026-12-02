import { getGroup } from '../storage/groupStorage'
import type { Journal } from '../types/journal'

// Prefers the group's own class time range; falls back to the journal's
// own timestamp (just a point in time) when the group can't be found.
export function getJournalTimeLabel(journal: Journal): string {
  const group = getGroup(journal.groupId)
  if (group?.schedule) return `${group.schedule.startTime} – ${group.schedule.endTime}`

  const date = new Date(journal.createdAt)
  if (Number.isNaN(date.getTime())) return ''

  const hours = String(date.getHours()).padStart(2, '0')
  const minutes = String(date.getMinutes()).padStart(2, '0')
  return `${hours}:${minutes}`
}

// Matches the journal's structured entries back to the group's roster;
// falls back to the whole roster for legacy journals with no entries.
export function getJournalStudentNames(journal: Journal): string {
  const group = getGroup(journal.groupId)
  if (!group) return ''

  const entryStudentIds = new Set(journal.entries.map((entry) => entry.studentId))
  const matched =
    entryStudentIds.size > 0
      ? group.students.filter((student) => entryStudentIds.has(student.id))
      : group.students

  return matched.map((student) => student.name).join(', ')
}

export function getJournalDisplayTitle(journal: Journal): string {
  const groupName = journal.groupName.trim()
  return groupName ? `${groupName} 수업일지` : journal.title.trim() || '제목 없음'
}

export function getJournalEyebrow(journal: Journal): string {
  const groupName = journal.groupName.trim()
  const timeLabel = getJournalTimeLabel(journal)
  if (groupName && timeLabel) return `${groupName} · ${timeLabel}`
  return groupName || timeLabel
}
