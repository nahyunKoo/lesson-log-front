export type SchoolLevel = 'elementary' | 'middle' | 'high'

export type Semester = 'first' | 'second'

export type Textbook =
  | '디딤돌 기본+응용'
  | '최상위'
  | '최상위S'
  | '개념원리'
  | 'RPM'
  | '개념쎈'
  | '쎈'
  | '기타'

export interface Student {
  id: string
  name: string
  schoolLevel: SchoolLevel
  grade: number
  semester: Semester
  textbooks: Textbook[]
}

export type Weekday = 'mon' | 'tue' | 'wed' | 'thu' | 'fri' | 'sat' | 'sun'

export interface GroupSchedule {
  days: Weekday[]
  startTime: string
  endTime: string
}

export interface Group {
  id: string
  name: string
  students: Student[]
  schedule?: GroupSchedule
}
