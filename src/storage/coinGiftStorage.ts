import { z } from 'zod'

import { readStoredList, writeStoredList } from './storedList'

const STORAGE_KEY = 'lesson-log:coin-gifts'

const storedGiftSchema = z.object({
  id: z.string(),
  studentId: z.string(),
  date: z.string(),
  amount: z.number(),
  reason: z.string(),
})

export type StoredGift = z.infer<typeof storedGiftSchema>

export function getCoinGifts(): StoredGift[] {
  return readStoredList(STORAGE_KEY, storedGiftSchema) ?? []
}

export function saveCoinGifts(gifts: StoredGift[]): void {
  writeStoredList(STORAGE_KEY, gifts)
}
