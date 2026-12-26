import type { Journal } from '../types/journal'
import type { LessonEntry } from '../types/lesson'
import { toDateParam } from '../utils/weekRange'
import { convertLegacyEntry, isLegacyEntry, type LegacyEntry } from './legacyEntry'
import { deleteStoredLesson } from './lessonStorage'

const STORAGE_KEY = 'lesson-log:journals'

interface StoredJournal {
  id: string
  createdAt: string
  updatedAt?: string
  groupId: string
  groupName: string
  title: string
  content: string
  entries?: (LegacyEntry | LessonEntry)[]
  note?: string
  classDate?: string
}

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
    note: journal.note ?? '',
    classDate: journal.classDate ?? toDateParam(new Date(journal.createdAt)),
  }
}

function readJournals(): Journal[] {
  const raw = localStorage.getItem(STORAGE_KEY)
  if (!raw) return []

  try {
    const parsed = JSON.parse(raw) as StoredJournal[]
    const hadMissingClassDate = parsed.some((journal) => !journal.classDate)
    const normalized = parsed.map(normalizeJournal)

    if (hadMissingClassDate) writeJournals(normalized)

    return normalized
  } catch {
    return []
  }
}

function writeJournals(journals: Journal[]): void {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(journals))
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
  deleteStoredLesson(groupId, classDate)
  writeJournals(readJournals().filter((journal) => journal.id !== id))
}
