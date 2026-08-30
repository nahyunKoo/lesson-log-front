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
}
