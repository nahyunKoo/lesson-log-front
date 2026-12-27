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
export const placeSchema = z.enum(['meadow', 'beach', 'forest', 'snow', 'night'])
export const groupScheduleSchema = z.object({
  days: z.array(z.enum(['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun'])),
  startTime: z.string().min(1),
  endTime: z.string().min(1),
})

export const studentSchema = z.object({
  id: z.string(),
  name: z.string(),
  schoolLevel: schoolLevelSchema,
  grade: z.number(),
  semester: semesterSchema,
  textbooks: z.array(textbookSchema),
})

export const groupSchema = z.object({
  id: z.string(),
  name: z.string(),
  students: z.array(studentSchema),
  schedule: groupScheduleSchema.optional(),
  color: groupColorSchema.optional(),
  place: placeSchema.optional(),
})

export type SchoolLevel = z.infer<typeof schoolLevelSchema>
export type Semester = z.infer<typeof semesterSchema>
export type Textbook = z.infer<typeof textbookSchema>
export type GroupColor = z.infer<typeof groupColorSchema>
export type Place = z.infer<typeof placeSchema>
export type GroupSchedule = z.infer<typeof groupScheduleSchema>
export type Weekday = GroupSchedule['days'][number]
export type Student = z.infer<typeof studentSchema>
export type Group = z.infer<typeof groupSchema>

export interface DraftStudent {
  id: string
  name: string
  schoolLevel: SchoolLevel | null
  grade: number | null
  semester: Semester | null
  textbooks: Textbook[]
}
