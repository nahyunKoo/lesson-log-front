import type { Student } from '../types/group'
import type { HomeworkRangeDraft, HomeworkStatus } from '../types/journal'
import { TEXTBOOK_OPTIONS } from './schoolLevelOptions'

export const HOMEWORK_STATUS_OPTIONS: { value: HomeworkStatus; label: string }[] = [
  { value: 'done', label: '숙제 O' },
  { value: 'not-done', label: '숙제 X' },
  { value: 'absent', label: '결석' },
]

export const PRINT_HOMEWORK_KEY = '프린트'

export function getHomeworkRowKeys(student: Student): string[] {
  const textbookKeys = TEXTBOOK_OPTIONS.filter((option) =>
    student.textbooks.includes(option.value),
  ).map((option) => option.value)

  return [...textbookKeys, PRINT_HOMEWORK_KEY]
}

export function createEmptyHomeworkEntries(student: Student): Record<string, HomeworkRangeDraft> {
  return Object.fromEntries(getHomeworkRowKeys(student).map((key) => [key, { start: '', end: '' }]))
}
