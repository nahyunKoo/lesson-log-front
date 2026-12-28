import { z } from 'zod'

import { extraLessonSchema, lessonMoveSchema } from '../types/lesson'

const keySchema = z.object({ groupId: z.string(), classDate: z.string() })

const undoSchema = z.discriminatedUnion('kind', [
  z.object({ kind: z.literal('remove-extra'), key: keySchema }),
  z.object({ kind: z.literal('add-extra'), key: keySchema, extra: extraLessonSchema }),
  z.object({ kind: z.literal('move-lesson'), key: keySchema, move: lessonMoveSchema }),
  z.object({ kind: z.literal('resume-lesson'), key: keySchema }),
  z.object({ kind: z.literal('cancel-coins'), ids: z.array(z.string()) }),
  z.object({ kind: z.literal('delete-group'), groupId: z.string() }),
])

const noticeSchema = z.object({
  message: z.string(),
  undo: undoSchema.optional(),
  // 홈에서 바로 골라서 보여줄 수업
  lesson: keySchema.optional(),
})

export type Undo = z.infer<typeof undoSchema>
export type Notice = z.infer<typeof noticeSchema>

export function readNotice(state: unknown): Notice | null {
  return z.object({ notice: noticeSchema }).safeParse(state).data?.notice ?? null
}
