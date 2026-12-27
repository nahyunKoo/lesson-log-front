import { getGroup } from '../../storage/groupStorage'
import { deleteJournal, getJournal } from '../../storage/journalStorage'
import type { JournalDetail } from '../../types/journal'
import { formatStudentBlock } from '../../utils/formatJournal'
import { getRoster } from './lessonRoster'

export function readJournal(id: string): JournalDetail | null {
  const journal = getJournal(id)
  if (!journal) return null

  const group = getGroup(journal.groupId)
  const { groupId, groupName, classDate, updatedAt, title, content, entries } = journal

  return {
    id,
    groupId,
    groupName,
    place: group?.place ?? 'meadow',
    classDate,
    updatedAt,
    title,
    content,
    students: (group ? getRoster(group, journal) : []).flatMap((student) => {
      const entry = entries.find(({ studentId }) => studentId === student.id)
      if (!entry) return []
      const { previousResult: result } = entry
      return [
        {
          id: student.id,
          name: student.name,
          look: student.look,
          result,
          text: formatStudentBlock(student, entry),
        },
      ]
    }),
  }
}

export function removeJournal(id: string): boolean {
  const journal = getJournal(id)
  if (!journal) return false

  deleteJournal(journal)
  return true
}
