import type { Student } from '../types/group'
import type { HomeworkRangeDraft, HomeworkStatus } from '../types/journal'
import { TEXTBOOK_OPTIONS } from './schoolLevelOptions'

// design-spec.md 5-8: 선택형 묶음 라벨 — 저장되는 formatJournal 출력(formatJournal.ts의
// "숙제 O"/"숙제 X")과는 별개로, 화면에 보이는 문구만 이걸 쓴다.
export const HOMEWORK_STATUS_OPTIONS: { value: HomeworkStatus; label: string }[] = [
  { value: 'done', label: '했어요' },
  { value: 'not-done', label: '안 했어요' },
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
