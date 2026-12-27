import { z } from 'zod'

import type { HomeworkItem, LessonEntry } from '../types/lesson'

const PRINT_TITLE = '프린트'

export const legacyEntrySchema = z.object({
  studentId: z.string(),
  homeworkStatus: z.enum(['done', 'not-done', 'absent']),
  progressUnit: z.string(),
  homeworkByBook: z.record(z.string(), z.object({ start: z.string(), end: z.string() })),
  hasPrintHomework: z.boolean().optional(),
})

type LegacyEntry = z.infer<typeof legacyEntrySchema>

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
