import { completedLessonSchema, type Lesson, type LessonEntry, lessonSchema } from '../types/lesson'
import { requestData, sendRequest } from './client'

export interface LessonKey {
  groupId: string
  classDate: string
}

function getLessonPath({ groupId, classDate }: LessonKey): string {
  return `/api/groups/${encodeURIComponent(groupId)}/lessons/${classDate}`
}

export function fetchLesson(key: LessonKey): Promise<Lesson> {
  return requestData(lessonSchema, { method: 'GET', path: getLessonPath(key) })
}

export async function saveLessonEntry(key: LessonKey, entry: LessonEntry): Promise<void> {
  const path = `${getLessonPath(key)}/students/${encodeURIComponent(entry.studentId)}`
  await sendRequest({ method: 'PUT', path, body: entry })
}

export async function saveLessonNote(key: LessonKey, note: string): Promise<void> {
  await sendRequest({ method: 'PUT', path: `${getLessonPath(key)}/note`, body: { note } })
}

export function completeLesson(key: LessonKey): Promise<{ journalId: string }> {
  return requestData(completedLessonSchema, {
    method: 'POST',
    path: `${getLessonPath(key)}/complete`,
  })
}
