import type { LessonEntry } from '../types/lesson'

const STORAGE_KEY = 'lesson-log:lessons'

export interface StoredLesson {
  groupId: string
  classDate: string
  note: string
  entries: LessonEntry[]
  updatedAt: string
}

function readLessons(): StoredLesson[] {
  const raw = localStorage.getItem(STORAGE_KEY)
  return raw ? (JSON.parse(raw) as StoredLesson[]) : []
}

function withoutLesson(groupId: string, classDate: string): StoredLesson[] {
  return readLessons().filter(
    (lesson) => lesson.groupId !== groupId || lesson.classDate !== classDate,
  )
}

export function getStoredLesson(groupId: string, classDate: string): StoredLesson | undefined {
  return readLessons().find(
    (lesson) => lesson.groupId === groupId && lesson.classDate === classDate,
  )
}

export function storeLesson(lesson: StoredLesson): void {
  const others = withoutLesson(lesson.groupId, lesson.classDate)
  localStorage.setItem(STORAGE_KEY, JSON.stringify([...others, lesson]))
}

export function deleteStoredLesson(groupId: string, classDate: string): void {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(withoutLesson(groupId, classDate)))
}
