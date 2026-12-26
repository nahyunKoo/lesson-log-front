import type { HomeworkItem, HomeworkResult, LessonEntry, LessonStudent } from '../types/lesson'
import { generateId } from './generateId'

const PRINT_TITLE = '프린트'

type MissingField = 'previousResult' | 'progress' | 'homework'
type EntryStatus = 'empty' | 'writing' | 'written' | 'absent'

export interface HomeworkRow {
  kind: HomeworkItem['kind']
  title: string
  startPage: number | null
  endPage: number | null
}

export function createEntry(studentId: string, progress = ''): LessonEntry {
  return { studentId, previousResult: null, progress, homework: [] }
}

export function isRangeInvalid({ kind, startPage, endPage }: HomeworkRow): boolean {
  if (startPage === null && endPage === null) return kind === 'book'
  return startPage === null || endPage === null || endPage < startPage
}

export function getHomeworkRows({
  textbooks,
  entry,
  nextPageByBook,
}: LessonStudent): HomeworkRow[] {
  const bookTitles = new Set([
    ...textbooks,
    ...entry.homework.filter(({ kind }) => kind === 'book').map(({ title }) => title),
  ])
  const bookRows = [...bookTitles].map(
    (title): HomeworkRow =>
      entry.homework.find((item) => item.title === title) ?? {
        kind: 'book',
        title,
        startPage: nextPageByBook[title] ?? null,
        endPage: null,
      },
  )
  return [...bookRows, ...entry.homework.filter(({ kind }) => kind === 'print')]
}

export function changeHomework(student: LessonStudent, row: HomeworkRow): LessonEntry {
  const { entry, nextPageByBook } = student
  const existing = entry.homework.find(({ title }) => title === row.title)
  const others = entry.homework.filter(({ title }) => title !== row.title)
  const suggestedStart = nextPageByBook[row.title] ?? null
  const isUntouched =
    row.kind === 'book' &&
    row.endPage === null &&
    (row.startPage === null || row.startPage === suggestedStart)

  if (isUntouched) return { ...entry, homework: others }

  const changed = { ...row, id: existing?.id ?? generateId() }
  return {
    ...entry,
    homework: existing
      ? entry.homework.map((item) => (item.title === row.title ? changed : item))
      : [...others, changed],
  }
}

export function togglePrint(entry: LessonEntry): LessonEntry {
  const books = entry.homework.filter(({ kind }) => kind === 'book')
  if (books.length < entry.homework.length) return { ...entry, homework: books }

  const print: HomeworkItem = {
    id: generateId(),
    kind: 'print',
    title: PRINT_TITLE,
    startPage: null,
    endPage: null,
  }
  return { ...entry, homework: [...books, print] }
}

export function toggleAbsent(entry: LessonEntry): LessonEntry {
  return { ...entry, previousResult: entry.previousResult === 'absent' ? null : 'absent' }
}

export function copyContent(source: LessonEntry, target: LessonEntry): LessonEntry {
  return {
    ...target,
    progress: source.progress,
    homework: source.homework.map((item) => ({ ...item, id: generateId() })),
  }
}

export function getMissingField({ entry, previous }: LessonStudent): MissingField | null {
  if (entry.previousResult === 'absent') return null
  if (previous && previous.homework.length > 0 && !entry.previousResult) return 'previousResult'
  if (entry.progress.trim() === '') return 'progress'
  if (entry.homework.some(isRangeInvalid)) return 'homework'
  return null
}

export function getEntryStatus(student: LessonStudent): EntryStatus {
  if (!student.isSaved) return 'empty'
  if (student.entry.previousResult === 'absent') return 'absent'
  return getMissingField(student) ? 'writing' : 'written'
}

export function isFinished(student: LessonStudent): boolean {
  const status = getEntryStatus(student)
  return status === 'written' || status === 'absent'
}

export function findNextUnfinished(
  students: LessonStudent[],
  currentId?: string,
): LessonStudent | undefined {
  const currentIndex = students.findIndex(({ id }) => id === currentId)
  const inOrder = [...students.slice(currentIndex + 1), ...students.slice(0, currentIndex + 1)]
  return inOrder.find((student) => student.id !== currentId && !isFinished(student))
}

export function formatHomework(homework: HomeworkItem[]): string {
  return homework
    .map(({ title, startPage, endPage }) =>
      startPage === null || endPage === null ? title : `${title} ${startPage}~${endPage}쪽`,
    )
    .join(', ')
}

export const HOMEWORK_RESULT_OPTIONS: { value: HomeworkResult; label: string }[] = [
  { value: 'done', label: '다 함' },
  { value: 'partial', label: '일부' },
  { value: 'not-done', label: '안 함' },
]
