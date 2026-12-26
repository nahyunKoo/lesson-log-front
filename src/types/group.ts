import { z } from 'zod'

export const schoolLevelSchema = z.enum(['elementary', 'middle', 'high'])
export const semesterSchema = z.enum(['first', 'second'])
export const textbookSchema = z.enum([
  '디딤돌 기본+응용',
  '최상위',
  '최상위S',
  '개념원리',
  'RPM',
  '개념쎈',
  '쎈',
  '기타',
])
export const groupColorSchema = z.enum(['lav', 'pink', 'sky', 'peach'])
export const groupScheduleSchema = z.object({
  days: z.array(z.enum(['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun'])),
  startTime: z.string().min(1),
  endTime: z.string().min(1),
})

export type SchoolLevel = z.infer<typeof schoolLevelSchema>
export type Semester = z.infer<typeof semesterSchema>
export type Textbook = z.infer<typeof textbookSchema>
export type GroupColor = z.infer<typeof groupColorSchema>
export type GroupSchedule = z.infer<typeof groupScheduleSchema>
export type Weekday = GroupSchedule['days'][number]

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
