import type { Group, SchoolLevel, Semester, Student } from '../types/group'
import type { HomeworkItem, HomeworkResult, LessonEntry } from '../types/lesson'
import { getWeekdayOf, WEEKDAY_LABEL_BY_VALUE } from './scheduleOptions'

const SCHOOL_LEVEL_ABBREVIATIONS: Record<SchoolLevel, string> = {
  elementary: '초',
  middle: '중',
  high: '고',
}

const SEMESTER_NUMBERS: Record<Semester, number> = {
  first: 1,
  second: 2,
}

const RESULT_LABELS: Record<Exclude<HomeworkResult, 'absent'>, string> = {
  done: '숙제 O',
  partial: '숙제 △',
  'not-done': '숙제 X',
}

interface FormattedJournal {
  title: string
  body: string
}

function formatDateWithWeekday(date: Date): string {
  const month = date.getMonth() + 1
  const day = date.getDate()
  const weekday = WEEKDAY_LABEL_BY_VALUE[getWeekdayOf(date)]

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

function formatHomeworkLine(homework: HomeworkItem[]): string {
  return homework
    .map(({ title, startPage, endPage }) =>
      startPage === null || endPage === null ? title : `${title} p.${startPage}~${endPage}`,
    )
    .join(' / ')
}

export function formatStudentBlock(student: Student, entry: LessonEntry): string {
  const name = `[${student.name.trim()}]`
  if (entry.previousResult === 'absent') return `${name}\n결석`

  const progressLine = formatProgressLine(student, entry.progress)
  const homeworkLine = formatHomeworkLine(entry.homework)
  const memo = entry.memo?.trim()

  return [
    name,
    entry.previousResult && RESULT_LABELS[entry.previousResult],
    progressLine && `진도: ${progressLine}`,
    homeworkLine && `숙제: ${homeworkLine}`,
    memo && `메모: ${memo}`,
  ]
    .filter(Boolean)
    .join('\n')
}

interface JournalSource {
  group: Group
  entries: LessonEntry[]
  note: string
  classDate: Date
}

export function formatJournal({
  group,
  entries,
  note,
  classDate,
}: JournalSource): FormattedJournal {
  const studentBlocks = group.students.flatMap((student) => {
    const entry = entries.find(({ studentId }) => studentId === student.id)
    return entry ? [formatStudentBlock(student, entry)] : []
  })

  return {
    title: formatJournalTitle(group.name, classDate),
    body: [note.trim(), ...studentBlocks].filter(Boolean).join('\n\n'),
  }
}
