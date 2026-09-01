import type { SchoolLevel, Semester, Student } from '../types/group'
import type { FormattedJournal, HomeworkRangeDraft, JournalStudentEntry } from '../types/journal'
import { getHomeworkRowKeys, PRINT_HOMEWORK_KEY } from './journalOptions'

const WEEKDAY_LABELS = ['일', '월', '화', '수', '목', '금', '토']

const SCHOOL_LEVEL_ABBREVIATIONS: Record<SchoolLevel, string> = {
  elementary: '초',
  middle: '중',
  high: '고',
}

const SEMESTER_NUMBERS: Record<Semester, number> = {
  first: 1,
  second: 2,
}

export function formatDateWithWeekday(date: Date): string {
  const month = date.getMonth() + 1
  const day = date.getDate()
  const weekday = WEEKDAY_LABELS[date.getDay()]

  return `${month}/${day} (${weekday})`
}

export function formatUpdatedAt(date: Date): string {
  const month = date.getMonth() + 1
  const day = date.getDate()
  const hours = String(date.getHours()).padStart(2, '0')
  const minutes = String(date.getMinutes()).padStart(2, '0')

  return `${month}/${day} ${hours}:${minutes}`
}

function formatJournalTitle(groupName: string, date: Date): string {
  return `${formatDateWithWeekday(date)} ${groupName.trim()} 수업일지`
}

function formatProgressLine(student: Student, progressUnit: string): string | null {
  const unit = progressUnit.trim()

  if (!unit) return null

  const abbreviation = SCHOOL_LEVEL_ABBREVIATIONS[student.schoolLevel]
  const semesterNumber = SEMESTER_NUMBERS[student.semester]

  return `${abbreviation}${student.grade}-${semesterNumber} ${unit}`
}

function formatHomeworkLine(
  student: Student,
  homeworkByBook: Record<string, HomeworkRangeDraft>,
  hasPrintHomework: boolean,
): string {
  return getHomeworkRowKeys(student)
    .map((key) => {
      const entry = homeworkByBook[key]
      const start = entry?.start.trim()
      const end = entry?.end.trim()
      const range = start && end ? `${key} p.${start}~${end}` : null

      if (key === PRINT_HOMEWORK_KEY && hasPrintHomework) {
        return range ?? key
      }

      return range
    })
    .filter((segment): segment is string => Boolean(segment))
    .join(' / ')
}

function formatStudentBlock(entry: JournalStudentEntry): string {
  const { student, draft } = entry
  const name = student.name.trim()

  if (draft.homeworkStatus === 'absent') {
    return [`[${name}]`, '결석'].join('\n')
  }

  const statusLabel = draft.homeworkStatus === 'done' ? '숙제 O' : '숙제 X'
  const progressLine = formatProgressLine(student, draft.progressUnit)
  const homeworkLine = formatHomeworkLine(student, draft.homeworkByBook, draft.hasPrintHomework)

  return [
    `[${name}]`,
    statusLabel,
    progressLine ? `진도: ${progressLine}` : null,
    homeworkLine ? `숙제: ${homeworkLine}` : null,
  ]
    .filter((line): line is string => Boolean(line))
    .join('\n')
}

function formatJournalBody(entries: JournalStudentEntry[], note: string): string {
  const trimmedNote = note.trim()

  return [trimmedNote || null, ...entries.map(formatStudentBlock)]
    .filter((part): part is string => Boolean(part))
    .join('\n\n')
}

export function formatJournal(
  groupName: string,
  entries: JournalStudentEntry[],
  note: string,
  date: Date = new Date(),
): FormattedJournal {
  return {
    title: formatJournalTitle(groupName, date),
    body: formatJournalBody(entries, note),
  }
}
