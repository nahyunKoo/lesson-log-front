import { z } from 'zod'

export const connectionCodeSchema = z.object({ studentId: z.string(), code: z.string() })
export const codeRequestSchema = z.object({ studentIds: z.array(z.string()).min(1) })

export type ConnectionCode = z.infer<typeof connectionCodeSchema>
