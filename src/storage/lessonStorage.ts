import { z } from 'zod'

import { lessonEntrySchema } from '../types/lesson'
import { addSampleList, readStoredList, writeStoredList } from './storedList'

const STORAGE_KEY = 'lesson-log:lessons'

const storedLessonSchema = z.object({
  groupId: z.string(),
  classDate: z.string(),
  note: z.string(),
  entries: z.array(lessonEntrySchema),
  updatedAt: z.string(),
})

export type StoredLesson = z.infer<typeof storedLessonSchema>

export function getStoredLessons(): StoredLesson[] {
  return readStoredList(STORAGE_KEY, storedLessonSchema) ?? []
}

export function addSampleLessons(lessons: StoredLesson[]): void {
  addSampleList(STORAGE_KEY, lessons)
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
  writeStoredList(STORAGE_KEY, [...others, lesson])
}

export function deleteStoredLesson(groupId: string, classDate: string): void {
  writeStoredList(STORAGE_KEY, withoutLesson(groupId, classDate))
}
