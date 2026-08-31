import type { Journal } from '../types/journal'

const STORAGE_KEY = 'lesson-log:journals'

function readJournals(): Journal[] {
  const raw = localStorage.getItem(STORAGE_KEY)
  if (!raw) return []

  try {
    return JSON.parse(raw) as Journal[]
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

export function deleteJournal(id: string): void {
  writeJournals(readJournals().filter((journal) => journal.id !== id))
}
