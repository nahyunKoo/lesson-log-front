import { z } from 'zod'

import { characterLookSchema } from './character'
import { placeSchema, type Student } from './group'
import { homeworkResultSchema, type LessonEntry } from './lesson'

export const journalDetailSchema = z.object({
  id: z.string(),
  groupId: z.string(),
  groupName: z.string(),
  place: placeSchema,
  classDate: z.string(),
  updatedAt: z.string(),
  title: z.string(),
  content: z.string(),
  students: z.array(
    z.object({
      id: z.string(),
      name: z.string(),
      look: characterLookSchema.optional(),
      result: homeworkResultSchema.nullable(),
      text: z.string(),
    }),
  ),
})

export type JournalDetail = z.infer<typeof journalDetailSchema>

export interface Journal {
  id: string
  createdAt: string
  updatedAt: string
  groupId: string
  groupName: string
  title: string
  content: string
  entries: LessonEntry[]
  // 마칠 때의 학생. 예전 일지에는 없다.
  students?: Student[] | undefined
  note: string
  // 수업한 날(YYYY-MM-DD). 다음 날 몰아 쓸 수 있어 createdAt과 다르다.
  classDate: string
}
