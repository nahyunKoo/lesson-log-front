import type { HomeworkItem, HomeworkResult, LessonEntry, LessonStudent } from '../types/lesson'
import { findMostCommon } from './findMostCommon'

export type LessonStep = 'previous' | 'today' | 'memo'

interface MissingPart {
  step: LessonStep
  message: string
}

export const HOMEWORK_RESULT_LABELS: Record<HomeworkResult, string> = {
  done: '다 함',
  partial: '일부',
  'not-done': '안 함',
  absent: '결석',
}

export function createEntry(studentId: string, progress = ''): LessonEntry {
  return { studentId, previousResult: null, progress, homework: [] }
}

export function isPresent({ entry }: LessonStudent): boolean {
  return entry.previousResult !== 'absent'
}

export function hasPreviousHomework({ previous }: LessonStudent): boolean {
  return previous !== null && previous.homework.length > 0
}

export function needsCheck(student: LessonStudent): boolean {
  return hasPreviousHomework(student) && student.entry.previousResult === null
}

export function isItemInvalid({ kind, title, startPage, endPage }: HomeworkItem): boolean {
  if (title.trim() === '') return true
  if (startPage === null && endPage === null) return kind === 'book'
  return startPage === null || endPage === null || endPage < startPage
}

export function getClassProgress(students: LessonStudent[]): string {
  return findMostCommon(students.filter(isPresent).map(({ entry }) => entry.progress)) ?? ''
}

export function findMissingPart(students: LessonStudent[]): MissingPart | null {
  const [unchecked, ...others] = students.filter(needsCheck)
  if (unchecked) {
    const count = others.length > 0 ? ` 외 ${others.length}명` : ''
    return { step: 'previous', message: `${unchecked.name}${count} 숙제 확인이 남았어요` }
  }

  const present = students.filter(isPresent)
  const withoutProgress = present.find(({ entry }) => entry.progress.trim() === '')
  if (withoutProgress) {
    const isEveryone = present.every(({ entry }) => entry.progress.trim() === '')
    const target = isEveryone ? '오늘' : withoutProgress.name
    return { step: 'today', message: `${target} 진도를 써 주세요` }
  }

  const invalid = present.find(({ entry }) => entry.homework.some(isItemInvalid))
  return invalid ? { step: 'today', message: `${invalid.name} 숙제 쪽을 확인해 주세요` } : null
}

export function formatHomework(homework: HomeworkItem[]): string {
  return homework
    .map(({ title, startPage, endPage }) =>
      startPage === null || endPage === null ? title : `${title} ${startPage}~${endPage}쪽`,
    )
    .join(', ')
}
