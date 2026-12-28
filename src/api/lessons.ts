import { z } from 'zod'

import {
  completedLessonSchema,
  type ExtraLesson,
  type Lesson,
  type LessonEntry,
  type LessonMove,
  lessonSchema,
  type LessonSummary,
  lessonSummarySchema,
} from '../types/lesson'
import { requestData, sendRequest } from './client'

export interface LessonKey {
  groupId: string
  classDate: string
}

export interface DateRange {
  from: string
  to: string
}

function getLessonPath({ groupId, classDate }: LessonKey): string {
  return `/api/groups/${encodeURIComponent(groupId)}/lessons/${classDate}`
}

export function fetchLessons({ from, to }: DateRange): Promise<LessonSummary[]> {
  const path = `/api/lessons?from=${from}&to=${to}`
  return requestData(z.array(lessonSummarySchema), { method: 'GET', path })
}

export function fetchPastLessons(groupId: string): Promise<LessonSummary[]> {
  const path = `/api/groups/${encodeURIComponent(groupId)}/lessons`
  return requestData(z.array(lessonSummarySchema), { method: 'GET', path })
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

export async function addExtraLesson(key: LessonKey, extra: ExtraLesson): Promise<void> {
  await sendRequest({ method: 'POST', path: `${getLessonPath(key)}/extra`, body: extra })
}

export async function removeExtraLesson(key: LessonKey): Promise<void> {
  await sendRequest({ method: 'DELETE', path: `${getLessonPath(key)}/extra` })
}

export async function moveLesson(key: LessonKey, move: LessonMove): Promise<void> {
  await sendRequest({ method: 'POST', path: `${getLessonPath(key)}/move`, body: move })
}

export async function cancelLesson(key: LessonKey): Promise<void> {
  await sendRequest({ method: 'POST', path: `${getLessonPath(key)}/off` })
}

export async function resumeLesson(key: LessonKey): Promise<void> {
  await sendRequest({ method: 'DELETE', path: `${getLessonPath(key)}/off` })
}

export function completeLesson(key: LessonKey): Promise<{ journalId: string }> {
  return requestData(completedLessonSchema, {
    method: 'POST',
    path: `${getLessonPath(key)}/complete`,
  })
}
