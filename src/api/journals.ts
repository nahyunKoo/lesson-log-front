import { type JournalDetail, journalDetailSchema } from '../types/journal'
import { requestData, sendRequest } from './client'

function getJournalPath(journalId: string): string {
  return `/api/journals/${encodeURIComponent(journalId)}`
}

export function fetchJournal(journalId: string): Promise<JournalDetail> {
  return requestData(journalDetailSchema, { method: 'GET', path: getJournalPath(journalId) })
}

export async function deleteJournal(journalId: string): Promise<void> {
  await sendRequest({ method: 'DELETE', path: getJournalPath(journalId) })
}
