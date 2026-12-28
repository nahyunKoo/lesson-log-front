import { getGroups, type GroupRecord } from '../../storage/groupStorage'
import { getJournals } from '../../storage/journalStorage'
import { getStoredLessons, type StoredLesson } from '../../storage/lessonStorage'
import type { Student } from '../../types/group'
import type { Journal } from '../../types/journal'
import type { LessonSummary } from '../../types/lesson'
import { findMostCommon } from '../../utils/findMostCommon'
import { getDatesBetween, toDateParam } from '../../utils/weekRange'
import type { DateRange, LessonKey } from '../lessons'
import { getRoster, isChangedAfter } from './lessonRoster'
import { getLessonTimes, getScheduledTime } from './lessonTimes'
import { getMe, listVisibleGroups } from './teacherService'

interface LessonRecord {
  groupId: string
  classDate: string
  note: string
  entries: Journal['entries']
}

function summarizeDeletedGroup(journal: Journal): LessonSummary {
  const { groupId, groupName, classDate, note, id } = journal
  return {
    groupId,
    groupName,
    place: 'meadow',
    classDate,
    startTime: null,
    endTime: null,
    isExtra: false,
    isOff: false,
    progress: '',
    note,
    students: [],
    journalId: id,
    hasUnfinishedChanges: false,
  }
}

interface GroupRecords {
  records: LessonRecord[]
  lessons: StoredLesson[]
  journals: Journal[]
}

function hasLesson(group: GroupRecord, date: Date, { records, lessons }: GroupRecords): boolean {
  const classDate = toDateParam(date)
  if (lessons.some((item) => item.classDate === classDate && item.status === 'moved')) return false
  if (records.some((record) => record.classDate === classDate)) return true
  if (!getScheduledTime(group, date)) return false

  // 반을 만들기 전 날짜까지 밀린 수업으로 나오지 않게, 처음 기록한 날부터 센다.
  return (
    classDate >= toDateParam(new Date()) || records.some((record) => record.classDate < classDate)
  )
}

function summarizeStudents(students: Student[], entries: LessonRecord['entries']) {
  return students.map(({ id, name, look }) => {
    const entry = entries.find(({ studentId }) => studentId === id)
    return { id, name, look, result: entry?.previousResult ?? null, isSaved: entry !== undefined }
  })
}

function summarizeLesson(group: GroupRecord, date: Date, saved: GroupRecords): LessonSummary {
  const classDate = toDateParam(date)
  const record = saved.records.find((item) => item.classDate === classDate)
  const isOnDate = (item: { classDate: string }) => item.classDate === classDate
  const journal = saved.journals.findLast(isOnDate)
  const lesson = saved.lessons.find(isOnDate)
  const entries = record?.entries ?? []

  return {
    groupId: group.id,
    groupName: group.name,
    place: group.place ?? 'meadow',
    classDate,
    ...getLessonTimes(group, date, lesson),
    isOff: lesson?.status === 'off',
    progress: findMostCommon(entries.map(({ progress }) => progress.trim())) ?? '',
    note: record?.note ?? '',
    students: summarizeStudents(getRoster(group, journal, lesson?.extra), entries),
    journalId: journal?.id ?? null,
    hasUnfinishedChanges: isChangedAfter(journal, lesson),
  }
}

function getStartOrder({ classDate, startTime }: LessonSummary): string {
  return `${classDate} ${startTime ?? '99'}`
}

export function listLessons({ from, to }: DateRange): LessonSummary[] {
  const groups = getGroups()
  const journals = getJournals()
  const lessons = getStoredLessons()

  const current = groups.flatMap((group) => {
    const isOfGroup = ({ groupId }: { groupId: string }) => groupId === group.id
    const groupJournals = journals.filter(isOfGroup)
    const groupLessons = lessons.filter(isOfGroup)
    const saved = {
      records: [...groupLessons.filter(({ status }) => status !== 'moved'), ...groupJournals],
      lessons: groupLessons,
      journals: groupJournals,
    }
    return getDatesBetween(from, to)
      .filter((date) => hasLesson(group, date, saved))
      .map((date) => summarizeLesson(group, date, saved))
  })
  const deleted = journals.filter(
    ({ groupId, classDate }) =>
      classDate >= from && classDate <= to && !groups.some(({ id }) => id === groupId),
  )

  return [...current, ...deleted.map(summarizeDeletedGroup)].sort((a, b) =>
    getStartOrder(a).localeCompare(getStartOrder(b)),
  )
}

// 지운 반의 일지는 맡은 선생님을 알 수 없어서 관리자에게만 보인다.
export function listMyLessons(range: DateRange): LessonSummary[] {
  if (getMe()?.role === 'admin') return listLessons(range)

  const groupIds = listVisibleGroups().map(({ id }) => id)
  return listLessons(range).filter(({ groupId }) => groupIds.includes(groupId))
}

export function findSummary({ groupId, classDate }: LessonKey): LessonSummary | undefined {
  return listLessons({ from: classDate, to: classDate }).find(
    (lesson) => lesson.groupId === groupId,
  )
}

export function listPastLessons(groupId: string): LessonSummary[] {
  const today = toDateParam(new Date())
  const dates = [...getJournals(), ...getStoredLessons()]
    .filter((record) => record.groupId === groupId)
    .map(({ classDate }) => classDate)
  const from = dates.sort()[0]
  if (!from) return []

  return listLessons({ from, to: today })
    .filter((lesson) => lesson.groupId === groupId && !lesson.isOff)
    .filter(({ journalId, classDate }) => journalId !== null || classDate < today)
    .reverse()
}
