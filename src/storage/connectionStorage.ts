import { z } from 'zod'

import { readStoredList, writeStoredList } from './storedList'

const STORAGE_KEY = 'lesson-log:student-connections'

const connectionSchema = z.object({
  studentId: z.string(),
  number: z.string(),
  isConnected: z.boolean(),
  token: z.string().optional(),
  code: z.string().optional(),
  codeExpiresAt: z.number().optional(),
})

export type StudentConnection = z.infer<typeof connectionSchema>

export function getConnections(): StudentConnection[] | null {
  return readStoredList(STORAGE_KEY, connectionSchema)
}

export function saveConnections(connections: StudentConnection[]): void {
  writeStoredList(STORAGE_KEY, connections)
}
