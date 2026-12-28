import { type Textbook, textbookSchema } from '../types/textbook'
import { sampleTextbooks } from './sample/sampleTextbooks'
import { readStoredList, writeStoredList } from './storedList'

const STORAGE_KEY = 'lesson-log:textbooks'

export function getTextbooks(): Textbook[] {
  return readStoredList(STORAGE_KEY, textbookSchema) ?? sampleTextbooks
}

export function saveTextbooks(textbooks: Textbook[]): void {
  writeStoredList(STORAGE_KEY, textbooks)
}
