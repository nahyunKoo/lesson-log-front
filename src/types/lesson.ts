import { z } from 'zod'

import { placeSchema } from './group'

export const homeworkResultSchema = z.enum(['done', 'partial', 'not-done', 'absent'])

const homeworkItemSchema = z.object({
  id: z.string(),
  kind: z.enum(['book', 'print']),
  title: z.string(),
  startPage: z.number().nullable(),
  endPage: z.number().nullable(),
})

export const lessonEntrySchema = z.object({
  studentId: z.string(),
  previousResult: homeworkResultSchema.nullable(),
  progress: z.string(),
  homework: z.array(homeworkItemSchema),
  memo: z.string().optional(),
})

const previousLessonSchema = z.object({
  classDate: z.string(),
  homework: z.array(homeworkItemSchema),
})

const lessonStudentSchema = z.object({
  id: z.string(),
  name: z.string(),
  textbooks: z.array(z.string()),
  entry: lessonEntrySchema,
  isSaved: z.boolean(),
  previous: previousLessonSchema.nullable(),
  nextPageByBook: z.record(z.string(), z.number()),
})

export const lessonSchema = z.object({
  groupId: z.string(),
  groupName: z.string(),
  place: placeSchema,
  classDate: z.string(),
  previousProgress: z.string(),
  note: z.string(),
  students: z.array(lessonStudentSchema),
  journalId: z.string().nullable(),
  hasUnfinishedChanges: z.boolean(),
})

export const lessonSummarySchema = z.object({
  groupId: z.string(),
  groupName: z.string(),
  place: placeSchema,
  classDate: z.string(),
  startTime: z.string().nullable(),
  endTime: z.string().nullable(),
  isExtra: z.boolean(),
  progress: z.string(),
  note: z.string(),
  students: z.array(
    z.object({
      id: z.string(),
      name: z.string(),
      result: homeworkResultSchema.nullable(),
      isSaved: z.boolean(),
    }),
  ),
  journalId: z.string().nullable(),
  hasUnfinishedChanges: z.boolean(),
})

export const lessonNoteSchema = z.object({ note: z.string() })
export const completedLessonSchema = z.object({ journalId: z.string() })

export type HomeworkResult = z.infer<typeof homeworkResultSchema>
export type HomeworkItem = z.infer<typeof homeworkItemSchema>
export type LessonEntry = z.infer<typeof lessonEntrySchema>
export type LessonStudent = z.infer<typeof lessonStudentSchema>
export type Lesson = z.infer<typeof lessonSchema>
export type LessonSummary = z.infer<typeof lessonSummarySchema>
