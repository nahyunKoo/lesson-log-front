import type { HomeworkItem, HomeworkResult, LessonEntry } from '../types/lesson'

const PRINT_TITLE = '프린트'

export interface LegacyEntry {
  studentId: string
  homeworkStatus: Exclude<HomeworkResult, 'partial'>
  progressUnit: string
  homeworkByBook: Record<string, { start: string; end: string }>
  hasPrintHomework?: boolean
}

function toPage(value: string): number | null {
  const page = Number.parseInt(value, 10)
  return Number.isNaN(page) ? null : page
}

export function isLegacyEntry(entry: LegacyEntry | LessonEntry): entry is LegacyEntry {
  return 'homeworkByBook' in entry
}

export function convertLegacyEntry(entry: LegacyEntry): LessonEntry {
  const homework = Object.entries(entry.homeworkByBook).flatMap(
    ([title, { start, end }]): HomeworkItem[] => {
      const startPage = toPage(start)
      const endPage = toPage(end)
      const hasRange = startPage !== null && endPage !== null
      const isPrint = title === PRINT_TITLE
      if (!hasRange && !(isPrint && entry.hasPrintHomework)) return []

      return [
        {
          id: `${entry.studentId}-${title}`,
          kind: isPrint ? 'print' : 'book',
          title,
          startPage: hasRange ? startPage : null,
          endPage: hasRange ? endPage : null,
        },
      ]
    },
  )

  return {
    studentId: entry.studentId,
    previousResult: entry.homeworkStatus,
    progress: entry.progressUnit,
    homework,
  }
}
