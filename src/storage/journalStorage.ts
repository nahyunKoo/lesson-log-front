import type { Journal, StudentJournalEntryDraft } from '../types/journal'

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
}

// Journals saved before updatedAt/entries/note existed are missing them —
// fall back gracefully instead of erroring or losing the record.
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
  }
}

function readJournals(): Journal[] {
  const raw = localStorage.getItem(STORAGE_KEY)
  if (!raw) return []

  try {
    const parsed = JSON.parse(raw) as StoredJournal[]
    return parsed.map(normalizeJournal)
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
