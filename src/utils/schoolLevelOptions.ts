import type { SchoolLevel, Semester, Textbook } from '../types/group'

export const SCHOOL_LEVEL_OPTIONS: { value: SchoolLevel; label: string }[] = [
  { value: 'elementary', label: '초등학교' },
  { value: 'middle', label: '중학교' },
  { value: 'high', label: '고등학교' },
]

export const GRADE_OPTIONS_BY_SCHOOL_LEVEL: Record<SchoolLevel, number[]> = {
  elementary: [1, 2, 3, 4, 5, 6],
  middle: [1, 2, 3],
  high: [1, 2, 3],
}

export const SEMESTER_OPTIONS: { value: Semester; label: string }[] = [
  { value: 'first', label: '1학기' },
  { value: 'second', label: '2학기' },
]

export const TEXTBOOK_OPTIONS: { value: Textbook; label: string }[] = [
  { value: '쎈', label: '쎈' },
  { value: '개념원리', label: '개념원리' },
  { value: 'RPM', label: 'RPM' },
  { value: '개념쎈', label: '개념쎈' },
  { value: '기타', label: '기타' },
]
