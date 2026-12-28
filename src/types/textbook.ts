import { z } from 'zod'

import { schoolLevelSchema } from './group'

export const textbookSchema = z.object({
  id: z.string(),
  name: z.string(),
  schoolLevel: schoolLevelSchema,
  grade: z.number(),
  units: z.array(z.object({ name: z.string(), startPage: z.number() })),
})

export const textbookFormSchema = textbookSchema.omit({ id: true })

export type Textbook = z.infer<typeof textbookSchema>
export type TextbookForm = z.infer<typeof textbookFormSchema>
