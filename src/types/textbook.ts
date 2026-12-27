import { z } from 'zod'

export const textbookSchema = z.object({
  id: z.string(),
  name: z.string(),
  units: z.array(z.object({ name: z.string(), startPage: z.number() })),
})

export type Textbook = z.infer<typeof textbookSchema>
