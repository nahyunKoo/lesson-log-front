import type { Journal, StudentJournalEntryDraft } from '../types/journal'
import { toDateParam } from '../utils/weekRange'

const STORAGE_KEY = 'lesson-log:journals'

interface StoredJournal {
  id: string
  createdAt: string
  updatedAt?: string
  groupId: string
  groupName: string
  title: string
  content: string
  entries?: StudentJournalEntryDraft[]
  note?: string
  classDate?: string
}

// Journals saved before updatedAt/entries/note/classDate existed are missing
// them — fall back gracefully instead of erroring or losing the record.
// design-spec.md 4-2: a journal with no classDate yet gets createdAt's own
// date (the only date info recorded before classDate existed).
function normalizeJournal(journal: StoredJournal): Journal {
  return {
    id: journal.id,
    createdAt: journal.createdAt,
    updatedAt: journal.updatedAt ?? journal.createdAt,
    groupId: journal.groupId,
    groupName: journal.groupName,
    title: journal.title,
    content: journal.content,
    entries: journal.entries ?? [],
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

    // Persist the backfilled classDate so it stays stable on future reads,
    // mirroring groupStorage's auto-assigned-color persistence.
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

export function deleteJournal(id: string): void {
  writeJournals(readJournals().filter((journal) => journal.id !== id))
}
