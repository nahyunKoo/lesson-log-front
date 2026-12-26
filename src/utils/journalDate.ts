import type { Journal } from '../types/journal'
import { parseDateParam } from './weekRange'

export function getJournalClassDate(journal: Journal): Date {
  return parseDateParam(journal.classDate) ?? new Date(journal.createdAt)
}
