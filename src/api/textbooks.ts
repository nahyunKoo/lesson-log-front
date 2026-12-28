import { z } from 'zod'

import { type Textbook, type TextbookForm, textbookSchema } from '../types/textbook'
import { requestData, sendRequest } from './client'

function getTextbookPath(textbookId: string): string {
  return `/api/textbooks/${encodeURIComponent(textbookId)}`
}

export function fetchTextbooks(): Promise<Textbook[]> {
  return requestData(z.array(textbookSchema), { method: 'GET', path: '/api/textbooks' })
}

export async function createTextbook(form: TextbookForm): Promise<void> {
  await sendRequest({ method: 'POST', path: '/api/textbooks', body: form })
}

export async function updateTextbook(textbookId: string, form: TextbookForm): Promise<void> {
  await sendRequest({ method: 'PUT', path: getTextbookPath(textbookId), body: form })
}

export async function deleteTextbook(textbookId: string): Promise<void> {
  await sendRequest({ method: 'DELETE', path: getTextbookPath(textbookId) })
}
