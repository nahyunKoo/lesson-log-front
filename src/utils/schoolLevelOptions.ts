import type { SchoolLevel, Semester } from '../types/group'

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

const toOptions = (names: string[]) => names.map((name) => ({ value: name, label: name }))

export const TEXTBOOK_OPTIONS_BY_SCHOOL_LEVEL: Record<
  SchoolLevel,
  { value: string; label: string }[]
> = {
  elementary: toOptions(['디딤돌 초5-1', '최상위 초6-1', '기타']),
  middle: toOptions(['개념원리 중1-1', '쎈 중2-1', 'RPM 중3-1', '쎈 중3-1', '기타']),
  high: toOptions(['기타']),
}
