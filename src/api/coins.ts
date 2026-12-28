import { z } from 'zod'

import { type CoinGift, coinGiftIdsSchema, type CoinRecord, coinRecordSchema } from '../types/coin'
import { requestData, sendRequest } from './client'

export function fetchCoins(studentId: string): Promise<CoinRecord[]> {
  const path = `/api/students/${encodeURIComponent(studentId)}/coins`
  return requestData(z.array(coinRecordSchema), { method: 'GET', path })
}

export async function giveCoins(gift: CoinGift): Promise<string[]> {
  const request = { method: 'POST', path: '/api/coin-gifts', body: gift } as const
  return (await requestData(coinGiftIdsSchema, request)).ids
}

export async function cancelCoinGifts(ids: string[]): Promise<void> {
  await sendRequest({ method: 'POST', path: '/api/coin-gifts/cancel', body: { ids } })
}
