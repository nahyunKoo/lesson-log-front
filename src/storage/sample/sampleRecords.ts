import type { Group, Student } from '../../types/group'
import type { Journal } from '../../types/journal'
import type { HomeworkResult, LessonEntry } from '../../types/lesson'
import { formatJournal } from '../../utils/formatJournal'
import { getWeekdayOf } from '../../utils/scheduleOptions'
import { findTextbook, findUnitAt } from '../../utils/textbookUnits'
import {
  addDays,
  combineDateAndTime,
  getDatesBetween,
  getDaysBetween,
  toDateParam,
} from '../../utils/weekRange'
import type { StoredLesson } from '../lessonStorage'
import { type SampleClass, sampleClasses } from './sampleClasses'
import { sampleTextbooks } from './sampleTextbooks'

const HISTORY_DAYS = 28
const FIRST_PAGE = 6
const PAGES_PER_LESSON = 4
const WRITTEN_SHARE = 0.6
const OVERDUE_CLASS_ID = 'class-2'

const PAST_NOTES = [
  '개념 설명하고 예제 풀이함.',
  '지난 숙제 오답 정리함.',
  '유형 문제 연습함.',
] as const

interface LatestMemo {
  note: string
  studentIndex: number
  memo: string
}

const LATEST_MEMOS: Partial<Record<string, LatestMemo>> = {
  'class-4': { note: '다음 주 단원평가 안내함.', studentIndex: 1, memo: '통분에서 자주 틀림' },
  'class-6': { note: '활용 문제까지 풀이함.', studentIndex: 4, memo: '질문 많이 함' },
  'class-10': {
    note: '기울기 개념 다시 설명함.',
    studentIndex: 2,
    memo: '86쪽 5번 다시 풀기로 함',
  },
}

interface SampleLesson {
  date: Date
  page: number
  daysAgo: number
  isFirst: boolean
}

export interface SampleData {
  groups: Group[]
  journals: Journal[]
  lessons: StoredLesson[]
}

function toGroup({ names, textbook, ...sample }: SampleClass): Group {
  const { id, name, place, schoolLevel, grade, days, startTime, endTime } = sample
  const students = names.map((studentName, index): Student => ({
    id: `${id}-student-${index + 1}`,
    name: studentName,
    schoolLevel,
    grade,
    semester: 'first',
    textbooks: [textbook],
  }))
  return { id, name, place, students, schedule: { days, startTime, endTime } }
}

function pickResult(order: number): HomeworkResult {
  if (order % 11 === 3) return 'absent'
  if (order % 11 === 7) return 'not-done'
  return order % 9 === 2 ? 'partial' : 'done'
}

function createEntries(sample: SampleClass, lesson: SampleLesson): LessonEntry[] {
  const { textbook: title, id } = sample
  const latest = lesson.daysAgo < 7 ? LATEST_MEMOS[id] : undefined
  const progress = findUnitAt(findTextbook(sampleTextbooks, title), lesson.page)?.name ?? ''

  return toGroup(sample).students.map(({ id: studentId }, index) => {
    const result = pickResult(lesson.daysAgo + index)
    const startPage = lesson.page + (index % 3) * 2
    const homework = {
      id: `${studentId}-${toDateParam(lesson.date)}`,
      kind: 'book' as const,
      title,
      startPage,
      endPage: startPage + PAGES_PER_LESSON - 1,
    }
    return {
      studentId,
      previousResult: lesson.isFirst && result !== 'absent' ? null : result,
      progress,
      homework: result === 'absent' ? [] : [homework],
      ...(latest?.studentIndex === index && { memo: latest.memo }),
    }
  })
}

function getNote({ id }: SampleClass, { daysAgo }: SampleLesson): string {
  const pastNote = PAST_NOTES[daysAgo % PAST_NOTES.length] ?? ''
  return (daysAgo < 7 && LATEST_MEMOS[id]?.note) || pastNote
}

function listLessons(sample: SampleClass, now: Date): SampleLesson[] {
  const today = toDateParam(now)
  const dates = getDatesBetween(toDateParam(addDays(now, -HISTORY_DAYS)), today).filter((date) =>
    sample.days.includes(getWeekdayOf(date)),
  )
  const past = dates.filter((date) => toDateParam(date) < today)
  const written = sample.id === OVERDUE_CLASS_ID ? past.slice(0, -1) : past
  const todays = dates.slice(past.length)

  return [...written, ...todays]
    .map((date, index) => ({
      date,
      page: sample.lastPage + (index - written.length + 1) * PAGES_PER_LESSON,
      daysAgo: getDaysBetween(toDateParam(date), now),
    }))
    .filter(({ page }) => page >= FIRST_PAGE)
    .map((lesson, index) => ({ ...lesson, isFirst: index === 0 }))
}

function toJournal(sample: SampleClass, lesson: SampleLesson): Journal {
  const group = toGroup(sample)
  const classDate = toDateParam(lesson.date)
  const entries = createEntries(sample, lesson)
  const note = getNote(sample, lesson)
  const { title, body } = formatJournal({ group, entries, note, classDate: lesson.date })
  const finishedAt = combineDateAndTime(lesson.date, sample.endTime).toISOString()

  return {
    id: `journal-${group.id}-${classDate}`,
    createdAt: finishedAt,
    updatedAt: finishedAt,
    groupId: group.id,
    groupName: group.name,
    title,
    content: body,
    entries,
    students: group.students,
    note,
    classDate,
  }
}

function toHalfWritten(sample: SampleClass, lesson: SampleLesson, now: Date): StoredLesson {
  const entries = createEntries(sample, lesson)
  return {
    groupId: sample.id,
    classDate: toDateParam(lesson.date),
    note: LATEST_MEMOS[sample.id]?.note ?? '',
    entries: entries.slice(0, Math.ceil(entries.length * WRITTEN_SHARE)),
    updatedAt: now.toISOString(),
  }
}

// 언제 처음 열어도 오늘 수업과 지난 기록이 보이도록 날짜를 오늘에 맞춰 만든다.
export function createSampleData(now: Date): SampleData {
  const records = sampleClasses.flatMap((sample) =>
    listLessons(sample, now).map((lesson) => ({
      sample,
      lesson,
      hasStarted: combineDateAndTime(lesson.date, sample.startTime) <= now,
      hasEnded: combineDateAndTime(lesson.date, sample.endTime) <= now,
    })),
  )

  return {
    groups: sampleClasses.map(toGroup),
    journals: records
      .filter(({ hasEnded }) => hasEnded)
      .map(({ sample, lesson }) => toJournal(sample, lesson)),
    lessons: records
      .filter(({ hasStarted, hasEnded }) => hasStarted && !hasEnded)
      .map(({ sample, lesson }) => toHalfWritten(sample, lesson, now)),
  }
}
