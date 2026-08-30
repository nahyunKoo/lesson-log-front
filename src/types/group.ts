export type SchoolLevel = 'elementary' | 'middle' | 'high'

export type Semester = 'first' | 'second'

export type Textbook = '쎈' | '개념원리' | 'RPM' | '개념쎈' | '기타'

export interface Student {
  id: string
  name: string
  schoolLevel: SchoolLevel
  grade: number
  semester: Semester
  textbooks: Textbook[]
}

export interface Group {
  id: string
  name: string
  students: Student[]
}
