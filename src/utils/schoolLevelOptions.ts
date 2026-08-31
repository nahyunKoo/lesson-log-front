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

// Single source of truth for which textbooks are selectable under each
// school level. TEXTBOOK_OPTIONS (the flat, all-levels list) is derived from
// this so existing consumers that just need "every known textbook, in a
// stable order" don't need to care about school level.
export const TEXTBOOK_OPTIONS_BY_SCHOOL_LEVEL: Record<
  SchoolLevel,
  { value: Textbook; label: string }[]
> = {
  elementary: [
    { value: '디딤돌 기본+응용', label: '디딤돌 기본+응용' },
    { value: '최상위', label: '최상위' },
    { value: '최상위S', label: '최상위S' },
  ],
  middle: [
    { value: '개념원리', label: '개념원리' },
    { value: 'RPM', label: 'RPM' },
    { value: '개념쎈', label: '개념쎈' },
    { value: '쎈', label: '쎈' },
  ],
  high: [{ value: '기타', label: '기타' }],
}

export const TEXTBOOK_OPTIONS: { value: Textbook; label: string }[] = [
  ...TEXTBOOK_OPTIONS_BY_SCHOOL_LEVEL.elementary,
  ...TEXTBOOK_OPTIONS_BY_SCHOOL_LEVEL.middle,
  ...TEXTBOOK_OPTIONS_BY_SCHOOL_LEVEL.high,
]
