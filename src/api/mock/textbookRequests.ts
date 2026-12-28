import { getTextbooks } from '../../storage/textbookStorage'
import { textbookFormSchema } from '../../types/textbook'
import type { ApiRequest } from '../client'
import { respond } from './respond'
import { changeTextbook, createTextbook, removeTextbook } from './textbookService'

const TEXTBOOK_PATH = /^\/api\/textbooks\/([^/]+)$/

export function handleTextbookRequest({ method, path, body }: ApiRequest): Response | null {
  if (path === '/api/textbooks' && method === 'GET') return respond(200, getTextbooks())
  if (path === '/api/textbooks' && method === 'POST') {
    return respond(createTextbook(textbookFormSchema.parse(body)) ? 204 : 409)
  }

  const [, encodedId] = TEXTBOOK_PATH.exec(path) ?? []
  if (!encodedId) return null

  const id = decodeURIComponent(encodedId)
  if (!getTextbooks().some((book) => book.id === id)) return respond(404)
  if (method === 'PUT') {
    return respond(changeTextbook(id, textbookFormSchema.parse(body)) ? 204 : 409)
  }
  removeTextbook(id)
  return respond(204)
}
