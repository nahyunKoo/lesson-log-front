import { z } from 'zod'

import { coinsPerWeekSchema, studentSchema } from '../types/group'
import type { Journal } from '../types/journal'
import { lessonEntrySchema } from '../types/lesson'
import { toDateParam } from '../utils/weekRange'
import { convertLegacyEntry, isLegacyEntry, legacyEntrySchema } from './legacyEntry'
import { clearStoredLesson } from './lessonStorage'
import { addSampleList, readStoredList, writeStoredList } from './storedList'
import { storedLookSchema } from './storedLook'

export const JOURNALS_KEY = 'lesson-log:journals'

const storedJournalSchema = z.object({
  id: z.string(),
  createdAt: z.string(),
  updatedAt: z.string().optional(),
  groupId: z.string(),
  groupName: z.string(),
  title: z.string(),
  content: z.string(),
  entries: z.array(z.union([legacyEntrySchema, lessonEntrySchema])).optional(),
  students: z.array(studentSchema.extend({ look: storedLookSchema })).optional(),
  coinsPerWeek: coinsPerWeekSchema.optional(),
  note: z.string().optional(),
  classDate: z.string().optional(),
})

type StoredJournal = z.infer<typeof storedJournalSchema>

function normalizeJournal(journal: StoredJournal): Journal {
  return {
    id: journal.id,
    createdAt: journal.createdAt,
    updatedAt: journal.updatedAt ?? journal.createdAt,
    groupId: journal.groupId,
    groupName: journal.groupName,
    title: journal.title,
    content: journal.content,
    entries: (journal.entries ?? []).map((entry) =>
      isLegacyEntry(entry) ? convertLegacyEntry(entry) : entry,
    ),
    students: journal.students,
    coinsPerWeek: journal.coinsPerWeek,
    note: journal.note ?? '',
    classDate: journal.classDate ?? toDateParam(new Date(journal.createdAt)),
  }
}

function writeJournals(journals: Journal[]): void {
  writeStoredList(JOURNALS_KEY, journals)
}

function readJournals(): Journal[] {
  const stored = readStoredList(JOURNALS_KEY, storedJournalSchema) ?? []
  const journals = stored.map(normalizeJournal)

  if (stored.some((journal) => !journal.classDate)) writeJournals(journals)

  return journals
}

export function addSampleJournals(journals: Journal[]): void {
  addSampleList(JOURNALS_KEY, journals)
}

export function addJournal(journal: Journal): void {
  writeJournals([...readJournals(), journal])
}

export function getJournals(): Journal[] {
  return readJournals()
}

export function getJournal(id: string): Journal | undefined {
  return readJournals().find((journal) => journal.id === id)
}

export function updateJournal(journal: Journal): void {
  writeJournals(readJournals().map((existing) => (existing.id === journal.id ? journal : existing)))
}

export function deleteJournal({ id, groupId, classDate }: Journal): void {
  clearStoredLesson(groupId, classDate)
  writeJournals(readJournals().filter((journal) => journal.id !== id))
}
