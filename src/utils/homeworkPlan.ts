import type { HomeworkItem, Lesson, LessonEntry, LessonStudent } from '../types/lesson'
import { findMostCommon } from './findMostCommon'
import { generateId } from './generateId'
import { isPresent } from './lessonEntry'

const DEFAULT_PAGE_COUNT = 4
const PRINT_TITLE = '프린트'

function countPages({ startPage, endPage }: HomeworkItem): number | null {
  return startPage !== null && endPage !== null && endPage >= startPage
    ? endPage - startPage + 1
    : null
}

function findUsualPageCount(items: HomeworkItem[]): number | undefined {
  return findMostCommon(items.flatMap((item) => countPages(item) ?? []))
}

export function getPageCount(students: LessonStudent[]): number {
  const present = students.filter(isPresent)
  return (
    findUsualPageCount(present.flatMap(({ entry }) => entry.homework)) ??
    findUsualPageCount(present.flatMap(({ previous }) => previous?.homework ?? [])) ??
    DEFAULT_PAGE_COUNT
  )
}

export function createBookItem(
  title: string,
  startPage: number | null,
  pageCount: number,
): HomeworkItem {
  const endPage = startPage === null ? null : startPage + pageCount - 1
  return { id: generateId(), kind: 'book', title, startPage, endPage }
}

export function createPrintItem(): HomeworkItem {
  return { id: generateId(), kind: 'print', title: PRINT_TITLE, startPage: null, endPage: null }
}

export function suggestHomework(lesson: Lesson): Lesson {
  const pageCount = getPageCount(lesson.students)

  return {
    ...lesson,
    students: lesson.students.map((student) => {
      if (student.isSaved || !student.previous) return student

      const homework = student.previous.homework.flatMap(({ kind, title }) => {
        const nextPage = student.nextPageByBook[title]
        return kind === 'book' && nextPage ? [createBookItem(title, nextPage, pageCount)] : []
      })
      return { ...student, entry: { ...student.entry, homework } }
    }),
  }
}

export function isPageReversed({ startPage, endPage }: HomeworkItem): boolean {
  return startPage !== null && endPage !== null && endPage < startPage
}

export function changeStartPage(
  item: HomeworkItem,
  startPage: number | null,
  pageCount: number,
): HomeworkItem {
  if (startPage === null) return { ...item, startPage: null, endPage: null }
  return { ...item, startPage, endPage: startPage + (countPages(item) ?? pageCount) - 1 }
}

export function findItemIds(students: LessonStudent[], pageCount: number): string[] {
  return students.flatMap(({ entry }) =>
    entry.homework.filter((item) => countPages(item) === pageCount).map(({ id }) => id),
  )
}

interface PageCountChange {
  itemIds: string[]
  to: number
}

export function changePageCount(
  homework: HomeworkItem[],
  { itemIds, to }: PageCountChange,
): HomeworkItem[] {
  return homework.map((item) =>
    item.startPage !== null && itemIds.includes(item.id)
      ? { ...item, endPage: item.startPage + to - 1 }
      : item,
  )
}

export function getUsedBooks(students: LessonStudent[]): string[] {
  const titles = students.flatMap(({ textbooks, entry }) => [
    ...textbooks,
    ...entry.homework.filter(({ kind }) => kind === 'book').map(({ title }) => title),
  ])
  return [...new Set(titles)].filter(Boolean)
}

export function addToEveryone(students: LessonStudent[], item: HomeworkItem): LessonEntry[] {
  return students
    .filter(({ entry }) => !entry.homework.some(({ title }) => title === item.title.trim()))
    .map(({ entry }) => ({
      ...entry,
      homework: [...entry.homework, { ...item, id: generateId(), title: item.title.trim() }],
    }))
}
