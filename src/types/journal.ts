import type { Student } from './group'

export type HomeworkStatus = 'done' | 'not-done' | 'absent'

export interface HomeworkRangeDraft {
  start: string
  end: string
}

export interface StudentJournalEntryDraft {
  studentId: string
  homeworkStatus: HomeworkStatus
  progressUnit: string
  homeworkByBook: Record<string, HomeworkRangeDraft>
  hasPrintHomework: boolean
}

export interface JournalStudentEntry {
  student: Student
  draft: StudentJournalEntryDraft
}

export interface FormattedJournal {
  title: string
  body: string
}

export interface WriteFormDraft {
  groupId: string
  entries: StudentJournalEntryDraft[]
  note: string
}

export interface Journal {
  id: string
  createdAt: string
  groupId: string
  groupName: string
  title: string
  content: string
}
