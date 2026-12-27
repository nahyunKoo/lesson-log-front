import { deleteStoredLesson, getStoredLesson, storeLesson } from '../../storage/lessonStorage'
import type { ExtraLesson } from '../../types/lesson'
import type { LessonKey } from '../lessons'
import { listLessons } from './lessonList'

function findSummary({ groupId, classDate }: LessonKey) {
  return listLessons({ from: classDate, to: classDate }).find(
    (lesson) => lesson.groupId === groupId,
  )
}

export function addExtraLesson(key: LessonKey, extra: ExtraLesson): boolean {
  if (findSummary(key)) return false

  storeLesson({ ...key, note: '', entries: [], updatedAt: new Date().toISOString(), extra })
  return true
}

export function removeExtraLesson({ groupId, classDate }: LessonKey): boolean {
  const lesson = getStoredLesson(groupId, classDate)
  const isWritten = findSummary({ groupId, classDate })?.journalId !== null
  if (!lesson?.extra || lesson.entries.length > 0 || isWritten) return false

  deleteStoredLesson(groupId, classDate)
  return true
}
