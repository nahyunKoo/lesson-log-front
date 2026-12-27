import { z } from 'zod'

import { type Textbook, textbookSchema } from '../types/textbook'
import { requestData } from './client'

export function fetchTextbooks(): Promise<Textbook[]> {
  return requestData(z.array(textbookSchema), { method: 'GET', path: '/api/textbooks' })
}
