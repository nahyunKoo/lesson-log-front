import type { Group } from '../types/group'
import type { Journal } from '../types/journal'

export function getJournalStudentNames(journal: Journal, group: Group | undefined): string {
  if (!group) return ''

  // 학생별 입력을 저장하기 전에 쓴 일지는 entries가 비어 있어 반 전체로 보여준다.
  const entryStudentIds = new Set(journal.entries.map((entry) => entry.studentId))
  const students =
    entryStudentIds.size > 0
      ? group.students.filter((student) => entryStudentIds.has(student.id))
      : group.students

  return students.map((student) => student.name).join(', ')
}
