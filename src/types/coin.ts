import { z } from 'zod'

export const coinRecordSchema = z.object({
  id: z.string(),
  date: z.string(),
  reason: z.string(),
  groupName: z.string().optional(),
  amount: z.number(),
  isGift: z.boolean(),
})

export const coinGiftSchema = z.object({
  studentIds: z.array(z.string()).min(1),
  amount: z.number().int().min(5).max(100),
  reason: z.string().min(1).max(30),
})

export const coinGiftIdsSchema = z.object({ ids: z.array(z.string()).min(1) })

export type CoinRecord = z.infer<typeof coinRecordSchema>
export type CoinGift = z.infer<typeof coinGiftSchema>
