import { DEFAULT_COINS_PER_WEEK, type Group, type Student } from '../../types/group'
import type { Journal } from '../../types/journal'
import type { HomeworkResult, LessonEntry } from '../../types/lesson'
import { formatJournal } from '../../utils/formatJournal'
import { getTimeOn } from '../../utils/formatSchedule'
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
import { getTeacherIdByIndex } from '../teacherStorage'
import { type SampleClass, sampleClasses } from './sampleClasses'
import { sampleLooks } from './sampleLooks'
import { sampleTextbooks } from './sampleTextbooks'

const HISTORY_DAYS = 28
const FIRST_PAGE = 6
const PAGES_PER_LESSON = 4
const WRITTEN_SHARE = 0.6
const OVERDUE_CLASS_ID = 'class-2'
const CLASS_WITH_ABSENCE_ID = 'class-10'

const PAST_NOTES = [
  '개념 설명하고 예제 풀이함.',
  '지난 숙제 오답 정리함.',
  '유형 문제 연습함.',
] as const

interface SampleLesson {
  date: Date
  page: number
  daysAgo: number
  startsAt: Date
  endsAt: Date
  isFirst: boolean
  // 시작한 수업 중 최근 것부터 0, 1, 2. 아직 시작하지 않은 수업은 음수다.
  recency: number
}

export interface SampleData {
  groups: Group[]
  journals: Journal[]
  lessons: StoredLesson[]
}

function toGroup(sample: SampleClass): Group {
  const { id, name, place, schoolLevel, grade, names, textbook, firstLook } = sample
  const { days, startTime, endTime, timesByDay } = sample
  const students = names.map((studentName, order): Student => ({
    id: `${id}-student-${order + 1}`,
    name: studentName,
    schoolLevel,
    grade,
    semester: 'first',
    textbooks: [textbook],
    look: sampleLooks[(firstLook + order) % sampleLooks.length],
  }))
  return {
    id,
    name,
    place,
    teacherId: getTeacherIdByIndex(sampleClasses.indexOf(sample)),
    coinsPerWeek: DEFAULT_COINS_PER_WEEK,
    students,
    schedule: { days, startTime, endTime, ...(timesByDay && { timesByDay }) },
  }
}

function pickResult({ id }: SampleClass, { recency }: SampleLesson, index: number): HomeworkResult {
  if (recency > 0) return index === 1 ? 'partial' : 'done'
  if (id === CLASS_WITH_ABSENCE_ID && index === 3) return 'absent'
  return index === 2 ? 'partial' : 'done'
}

function createEntries(sample: SampleClass, lesson: SampleLesson): LessonEntry[] {
  const { textbook: title, latestMemo } = sample
  const progress = findUnitAt(findTextbook(sampleTextbooks, title), lesson.page)?.name ?? ''

  return toGroup(sample).students.map(({ id: studentId }, index) => {
    const result = pickResult(sample, lesson, index)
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
      ...(lesson.recency === 0 && latestMemo?.studentIndex === index && { memo: latestMemo.memo }),
    }
  })
}

function getNote({ notes = [] }: SampleClass, { recency, daysAgo }: SampleLesson): string {
  return notes[recency] ?? PAST_NOTES[daysAgo % PAST_NOTES.length] ?? ''
}

function listLessons(sample: SampleClass, now: Date): SampleLesson[] {
  const today = toDateParam(now)
  const dates = getDatesBetween(toDateParam(addDays(now, -HISTORY_DAYS)), today).filter((date) =>
    sample.days.includes(getWeekdayOf(date)),
  )
  const past = dates.filter((date) => toDateParam(date) < today)
  const written = sample.id === OVERDUE_CLASS_ID ? past.slice(0, -1) : past
  const todays = dates.slice(past.length)

  const lessons = [...written, ...todays].flatMap((date, index) => {
    const time = getTimeOn(sample, getWeekdayOf(date))
    const page = sample.lastPage + (index - written.length + 1) * PAGES_PER_LESSON
    if (!time || page < FIRST_PAGE) return []
    return {
      date,
      page,
      daysAgo: getDaysBetween(toDateParam(date), now),
      startsAt: combineDateAndTime(date, time.startTime),
      endsAt: combineDateAndTime(date, time.endTime),
    }
  })
  const startedCount = lessons.filter(({ startsAt }) => startsAt <= now).length

  return lessons.map((lesson, index) => ({
    ...lesson,
    isFirst: index === 0,
    recency: startedCount - 1 - index,
  }))
}

function toJournal(sample: SampleClass, lesson: SampleLesson): Journal {
  const group = toGroup(sample)
  const classDate = toDateParam(lesson.date)
  const entries = createEntries(sample, lesson)
  const note = getNote(sample, lesson)
  const { title, body } = formatJournal({ group, entries, note, classDate: lesson.date })
  const finishedAt = lesson.endsAt.toISOString()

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
    note: getNote(sample, lesson),
    entries: entries.slice(0, Math.ceil(entries.length * WRITTEN_SHARE)),
    updatedAt: now.toISOString(),
  }
}

// 언제 처음 열어도 오늘 수업과 지난 기록이 보이도록 날짜를 오늘에 맞춰 만든다.
export function createSampleData(now: Date): SampleData {
  const records = sampleClasses.flatMap((sample) =>
    listLessons(sample, now).map((lesson) => ({ sample, lesson })),
  )

  return {
    groups: sampleClasses.map(toGroup),
    journals: records
      .filter(({ lesson }) => lesson.endsAt <= now)
      .map(({ sample, lesson }) => toJournal(sample, lesson)),
    lessons: records
      .filter(({ lesson }) => lesson.startsAt <= now && now < lesson.endsAt)
      .map(({ sample, lesson }) => toHalfWritten(sample, lesson, now)),
  }
}
