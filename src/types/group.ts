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

export type GroupColor = 'lav' | 'pink' | 'sky' | 'peach'

export interface Group {
  id: string
  name: string
  students: Student[]
  schedule?: GroupSchedule
  // 색이 생기기 전에 저장된 반에는 없다. 읽을 때 groupStorage가 채운다.
  color?: GroupColor
}

export interface DraftStudent {
  id: string
  name: string
  schoolLevel: SchoolLevel | null
  grade: number | null
  semester: Semester | null
  textbooks: Textbook[]
}
