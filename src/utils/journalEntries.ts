import type { Student } from '../types/group'
import type { StudentJournalEntryDraft } from '../types/journal'
import { createEmptyHomeworkEntries } from './journalOptions'

function createEmptyEntry(student: Student): StudentJournalEntryDraft {
  return {
    studentId: student.id,
    homeworkStatus: 'done',
    progressUnit: '',
    homeworkByBook: createEmptyHomeworkEntries(student),
    hasPrintHomework: false,
  }
}

export function restoreEntries(
  students: Student[],
  savedEntries: StudentJournalEntryDraft[] = [],
): StudentJournalEntryDraft[] {
  return students.map((student) => {
    const savedEntry = savedEntries.find((entry) => entry.studentId === student.id)
    if (!savedEntry) return createEmptyEntry(student)
    // 프린트 항목이 생기기 전에 저장한 값에는 hasPrintHomework가 없다.
    return { ...savedEntry, hasPrintHomework: savedEntry.hasPrintHomework ?? false }
  })
}

export function isEntryWritten(entry: StudentJournalEntryDraft): boolean {
  return entry.homeworkStatus === 'absent' || entry.progressUnit.trim() !== ''
}
