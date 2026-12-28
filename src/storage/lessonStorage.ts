import { z } from 'zod'

import { timeRangeSchema } from '../types/group'
import { extraLessonSchema, lessonEntrySchema } from '../types/lesson'
import { addSampleList, readStoredList, writeStoredList } from './storedList'

export const LESSONS_KEY = 'lesson-log:lessons'

const storedLessonSchema = z.object({
  groupId: z.string(),
  classDate: z.string(),
  note: z.string(),
  entries: z.array(lessonEntrySchema),
  updatedAt: z.string(),
  extra: extraLessonSchema.optional(),
  movedTime: timeRangeSchema.optional(),
  // 휴강이면 off, 다른 날로 옮겨서 비었으면 moved
  status: z.enum(['off', 'moved']).optional(),
})

export type StoredLesson = z.infer<typeof storedLessonSchema>

export function getStoredLessons(): StoredLesson[] {
  return readStoredList(LESSONS_KEY, storedLessonSchema) ?? []
}

export function addSampleLessons(lessons: StoredLesson[]): void {
  addSampleList(LESSONS_KEY, lessons)
}

function withoutLesson(groupId: string, classDate: string): StoredLesson[] {
  return getStoredLessons().filter(
    (lesson) => lesson.groupId !== groupId || lesson.classDate !== classDate,
  )
}

export function getStoredLesson(groupId: string, classDate: string): StoredLesson | undefined {
  return getStoredLessons().find(
    (lesson) => lesson.groupId === groupId && lesson.classDate === classDate,
  )
}

export function storeLesson(lesson: StoredLesson): void {
  const others = withoutLesson(lesson.groupId, lesson.classDate)
  writeStoredList(LESSONS_KEY, [...others, lesson])
}

export function deleteStoredLesson(groupId: string, classDate: string): void {
  writeStoredList(LESSONS_KEY, withoutLesson(groupId, classDate))
}

// 옮긴 수업은 시간까지 지우면 달력에서 사라지므로 쓴 내용만 비운다.
export function clearStoredLesson(groupId: string, classDate: string): void {
  const lesson = getStoredLesson(groupId, classDate)
  if (lesson?.movedTime) storeLesson({ ...lesson, note: '', entries: [] })
  else deleteStoredLesson(groupId, classDate)
}
