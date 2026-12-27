import type { StoredLesson } from '../../storage/lessonStorage'
import type { Group, Student } from '../../types/group'
import type { Journal } from '../../types/journal'
import type { ExtraLesson } from '../../types/lesson'
import { toDateParam } from '../../utils/weekRange'

// 지난 일지는 그날 있던 학생으로 연다. 그 뒤에 들어오거나 그만둔 학생 때문에 바뀌면 안 된다.
export function getRoster(
  group: Group,
  journal: Journal | undefined,
  extra?: ExtraLesson,
): Student[] {
  const expected = group.students.filter(({ id }) => !extra || extra.studentIds.includes(id))
  if (!journal || journal.entries.length === 0) return expected

  const isPast = journal.classDate < toDateParam(new Date())
  const writtenIds = new Set(journal.entries.map(({ studentId }) => studentId))
  const current = expected.filter(({ id }) => !isPast || writtenIds.has(id))
  const left = (journal.students ?? []).filter(
    ({ id }) => !group.students.some((student) => student.id === id),
  )
  return [...current, ...left]
}

export function isChangedAfter(
  journal: Journal | undefined,
  lesson: StoredLesson | undefined,
): boolean {
  return journal !== undefined && lesson !== undefined && lesson.updatedAt > journal.updatedAt
}
