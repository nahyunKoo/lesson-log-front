import { getGroup, type GroupRecord, updateGroup } from '../../storage/groupStorage'
import { addJournal, getJournals, updateJournal } from '../../storage/journalStorage'
import { getStoredLesson, type StoredLesson, storeLesson } from '../../storage/lessonStorage'
import type { Student } from '../../types/group'
import type { Journal } from '../../types/journal'
import type { Lesson, LessonEntry, LessonStudent } from '../../types/lesson'
import { findMostCommon } from '../../utils/findMostCommon'
import { formatJournal } from '../../utils/formatJournal'
import { generateId } from '../../utils/generateId'
import { createEntry } from '../../utils/lessonEntry'
import { parseDateParam, toDateParam } from '../../utils/weekRange'
import type { LessonKey } from '../lessons'
import { getRoster, isChangedAfter } from './lessonRoster'
import { getLessonTimes } from './lessonTimes'

function findJournal({ groupId, classDate }: LessonKey): Journal | undefined {
  return getJournals().findLast(
    (journal) => journal.groupId === groupId && journal.classDate === classDate,
  )
}

export function findLesson(key: LessonKey): StoredLesson {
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

function findClassProgress({ entries }: Journal): string {
  const present = entries.filter(({ previousResult }) => previousResult !== 'absent')
  return findMostCommon(present.map(({ progress }) => progress)) ?? ''
}

// 반 진도를 따라가던 학생은 결석한 동안 나간 진도까지 이어받는다.
function suggestProgress(studentId: string, attended: Journal[], latest?: Journal): string {
  const classProgress = latest ? findClassProgress(latest) : ''
  const last = attended.at(-1)
  if (!last) return classProgress

  const own = last.entries.find((entry) => entry.studentId === studentId)?.progress ?? ''
  return own === findClassProgress(last) && classProgress ? classProgress : own
}

function toLessonStudent(
  student: Student,
  savedEntry: LessonEntry | undefined,
  earlierJournals: Journal[],
): LessonStudent {
  const attended = earlierJournals.flatMap((journal) => {
    const { classDate, entries } = journal
    const entry = entries.find(({ studentId }) => studentId === student.id)
    return entry && entry.previousResult !== 'absent' ? [{ classDate, entry, journal }] : []
  })
  const last = attended.at(-1)
  const nextPages = attended.flatMap(({ entry }) =>
    entry.homework.flatMap(({ kind, title, endPage }) =>
      kind === 'book' && endPage !== null ? [[title, endPage + 1] as const] : [],
    ),
  )

  const progress = suggestProgress(
    student.id,
    attended.map(({ journal }) => journal),
    earlierJournals.at(-1),
  )

  return {
    id: student.id,
    name: student.name,
    look: student.look,
    textbooks: student.textbooks,
    entry: savedEntry ?? createEntry(student.id, progress),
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
  const latest = earlierJournals.at(-1)

  return {
    ...key,
    groupName: group.name,
    place: group.place ?? 'meadow',
    ...getLessonTimes(group, parseDateParam(key.classDate) ?? new Date(), lesson),
    previousProgress: latest ? findClassProgress(latest) : '',
    note: lesson.note,
    students: getRoster(group, journal, lesson.extra).map((student) =>
      toLessonStudent(
        student,
        lesson.entries.find(({ studentId }) => studentId === student.id),
        earlierJournals,
      ),
    ),
    journalId: journal?.id ?? null,
    hasUnfinishedChanges: isChangedAfter(journal, lesson),
  }
}

export function saveEntry(key: LessonKey, entry: LessonEntry): void {
  const lesson = findLesson(key)
  const otherEntries = lesson.entries.filter(({ studentId }) => studentId !== entry.studentId)
  storeLesson({
    ...lesson,
    entries: [...otherEntries, entry],
    updatedAt: new Date().toISOString(),
    status: undefined,
  })
}

export function saveNote(key: LessonKey, note: string): void {
  const updatedAt = new Date().toISOString()
  storeLesson({ ...findLesson(key), note, updatedAt, status: undefined })
}

// 새로 등록한 학생도 다음 수업부터 쓰던 교재가 먼저 나온다.
function rememberTextbooks(group: GroupRecord, entries: LessonEntry[]): void {
  const students = group.students.map((student) => {
    const homework = entries.find(({ studentId }) => studentId === student.id)?.homework ?? []
    const given = homework.filter(({ kind, title }) => kind === 'book' && title !== '')
    const textbooks = [...new Set([...given.map(({ title }) => title), ...student.textbooks])]
    return { ...student, textbooks }
  })
  updateGroup({ ...group, students })
}

function getCreatedAt(classDate: string): string {
  const now = new Date()
  const isToday = classDate === toDateParam(now)
  return (isToday ? now : (parseDateParam(classDate) ?? now)).toISOString()
}

export function completeLesson(key: LessonKey): { journalId: string } {
  const group = getGroup(key.groupId)
  if (!group) throw new Error('반을 찾을 수 없습니다.')

  const { note, entries, extra } = findLesson(key)
  const classDate = parseDateParam(key.classDate) ?? new Date()
  const existing = findJournal(key)
  const students = getRoster(group, existing, extra).filter(({ id }) =>
    entries.some(({ studentId }) => studentId === id),
  )
  const { title, body } = formatJournal({ group: { ...group, students }, entries, note, classDate })
  rememberTextbooks(group, entries)
  const written = {
    updatedAt: new Date().toISOString(),
    groupName: group.name,
    title,
    content: body,
    entries,
    students,
    note,
  }

  if (existing) {
    updateJournal({ ...existing, ...written })
    return { journalId: existing.id }
  }

  const id = generateId()
  const { coinsPerWeek } = group
  addJournal({ id, ...key, createdAt: getCreatedAt(key.classDate), coinsPerWeek, ...written })
  return { journalId: id }
}
