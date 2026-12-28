import { z } from 'zod'

import { type ConnectionCode, connectionCodeSchema } from '../types/connection'
import { requestData } from './client'

export function issueCodes(studentIds: string[]): Promise<ConnectionCode[]> {
  return requestData(z.array(connectionCodeSchema), {
    method: 'POST',
    path: '/api/student-codes',
    body: { studentIds },
  })
}

export function resetConnection(studentId: string): Promise<ConnectionCode> {
  const path = `/api/students/${encodeURIComponent(studentId)}/reset-connection`
  return requestData(connectionCodeSchema, { method: 'POST', path })
}
