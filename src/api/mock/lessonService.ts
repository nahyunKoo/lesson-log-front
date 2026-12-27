import { getGroup } from '../../storage/groupStorage'
import { addJournal, getJournals, updateJournal } from '../../storage/journalStorage'
import { getStoredLesson, type StoredLesson, storeLesson } from '../../storage/lessonStorage'
import type { Student } from '../../types/group'
import type { Journal } from '../../types/journal'
import type { Lesson, LessonEntry, LessonStudent } from '../../types/lesson'
import { formatJournal } from '../../utils/formatJournal'
import { generateId } from '../../utils/generateId'
import { createEntry } from '../../utils/lessonEntry'
import { parseDateParam, toDateParam } from '../../utils/weekRange'
import type { LessonKey } from '../lessons'

function findJournal({ groupId, classDate }: LessonKey): Journal | undefined {
  return getJournals().findLast(
    (journal) => journal.groupId === groupId && journal.classDate === classDate,
  )
}

function findLesson(key: LessonKey): StoredLesson {
  const stored = getStoredLesson(key.groupId, key.classDate)
  if (stored) return stored

  const journal = findJournal(key)
  return {
    ...key,
    note: journal?.note ?? '',
    entries: journal?.entries ?? [],
    updatedAt: journal?.updatedAt ?? '',
  }
}

function getEarlierJournals({ groupId, classDate }: LessonKey): Journal[] {
  return getJournals()
    .filter((journal) => journal.groupId === groupId && journal.classDate < classDate)
    .sort((a, b) => a.classDate.localeCompare(b.classDate))
}

function toLessonStudent(
  student: Student,
  savedEntry: LessonEntry | undefined,
  earlierJournals: Journal[],
): LessonStudent {
  const attended = earlierJournals.flatMap(({ classDate, entries }) => {
    const entry = entries.find(({ studentId }) => studentId === student.id)
    return entry && entry.previousResult !== 'absent' ? [{ classDate, entry }] : []
  })
  const last = attended.at(-1)
  const nextPages = attended.flatMap(({ entry }) =>
    entry.homework.flatMap(({ kind, title, endPage }) =>
      kind === 'book' && endPage !== null ? [[title, endPage + 1] as const] : [],
    ),
  )

  return {
    id: student.id,
    name: student.name,
    textbooks: student.textbooks,
    entry: savedEntry ?? createEntry(student.id, last?.entry.progress),
    isSaved: savedEntry !== undefined,
    previous: last ? { classDate: last.classDate, homework: last.entry.homework } : null,
    nextPageByBook: Object.fromEntries(nextPages),
  }
}

export function readLesson(key: LessonKey): Lesson | null {
  const group = getGroup(key.groupId)
  if (!group) return null

  const lesson = findLesson(key)
  const journal = findJournal(key)
  const earlierJournals = getEarlierJournals(key)

  return {
    ...key,
    groupName: group.name,
    note: lesson.note,
    students: group.students.map((student) =>
      toLessonStudent(
        student,
        lesson.entries.find(({ studentId }) => studentId === student.id),
        earlierJournals,
      ),
    ),
    journalId: journal?.id ?? null,
    hasUnfinishedChanges: journal !== undefined && lesson.updatedAt > journal.updatedAt,
  }
}

export function saveEntry(key: LessonKey, entry: LessonEntry): void {
  const lesson = findLesson(key)
  const otherEntries = lesson.entries.filter(({ studentId }) => studentId !== entry.studentId)
  storeLesson({
    ...lesson,
    entries: [...otherEntries, entry],
    updatedAt: new Date().toISOString(),
  })
}

export function saveNote(key: LessonKey, note: string): void {
  storeLesson({ ...findLesson(key), note, updatedAt: new Date().toISOString() })
}

function getCreatedAt(classDate: string): string {
  const now = new Date()
  const isToday = classDate === toDateParam(now)
  return (isToday ? now : (parseDateParam(classDate) ?? now)).toISOString()
}

export function completeLesson(key: LessonKey): { journalId: string } {
  const group = getGroup(key.groupId)
  if (!group) throw new Error('반을 찾을 수 없습니다.')

  const { note, entries } = findLesson(key)
  const classDate = parseDateParam(key.classDate) ?? new Date()
  const { title, body } = formatJournal({ group, entries, note, classDate })
  const written = {
    updatedAt: new Date().toISOString(),
    groupName: group.name,
    title,
    content: body,
    entries,
    note,
  }

  const existing = findJournal(key)
  if (existing) {
    updateJournal({ ...existing, ...written })
    return { journalId: existing.id }
  }

  const id = generateId()
  addJournal({ id, ...key, createdAt: getCreatedAt(key.classDate), ...written })
  return { journalId: id }
}
