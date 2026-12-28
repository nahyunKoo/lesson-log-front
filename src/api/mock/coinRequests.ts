import { coinGiftIdsSchema, coinGiftSchema } from '../../types/coin'
import type { ApiRequest } from '../client'
import { cancelCoinGifts, giveCoins } from './coinService'
import { respond } from './respond'

export function handleCoinRequest({ method, path, body }: ApiRequest): Response | null {
  if (method !== 'POST') return null
  if (path === '/api/coin-gifts') {
    return respond(200, { ids: giveCoins(coinGiftSchema.parse(body)) })
  }
  if (path === '/api/coin-gifts/cancel') {
    return respond(cancelCoinGifts(coinGiftIdsSchema.parse(body).ids) ? 204 : 409)
  }
  return null
}
