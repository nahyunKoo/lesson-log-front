import { getGroups } from '../../storage/groupStorage'
import { getJournals } from '../../storage/journalStorage'
import { getStoredLessons, type StoredLesson } from '../../storage/lessonStorage'
import type { Group, GroupSchedule, Student } from '../../types/group'
import type { Journal } from '../../types/journal'
import type { LessonSummary } from '../../types/lesson'
import { findMostCommon } from '../../utils/findMostCommon'
import { getWeekdayOf } from '../../utils/scheduleOptions'
import { getDatesBetween, toDateParam } from '../../utils/weekRange'
import type { DateRange } from '../lessons'
import { getRoster, isChangedAfter } from './lessonRoster'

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

function getScheduleOn({ schedule }: Group, date: Date): GroupSchedule | null {
  return schedule?.days.includes(getWeekdayOf(date)) ? schedule : null
}

function hasLesson(group: Group, date: Date, records: LessonRecord[]): boolean {
  const classDate = toDateParam(date)
  if (records.some((record) => record.classDate === classDate)) return true
  if (!getScheduleOn(group, date)) return false

  // 반을 만들기 전 날짜까지 밀린 수업으로 나오지 않게, 처음 기록한 날부터 센다.
  return (
    classDate >= toDateParam(new Date()) || records.some((record) => record.classDate < classDate)
  )
}

function summarizeStudents(students: Student[], entries: LessonRecord['entries']) {
  return students.map(({ id, name }) => {
    const entry = entries.find(({ studentId }) => studentId === id)
    return { id, name, result: entry?.previousResult ?? null, isSaved: entry !== undefined }
  })
}

function summarizeLesson(group: Group, date: Date, saved: GroupRecords): LessonSummary {
  const classDate = toDateParam(date)
  const record = saved.records.find((item) => item.classDate === classDate)
  const isOnDate = (item: { classDate: string }) => item.classDate === classDate
  const journal = saved.journals.findLast(isOnDate)
  const schedule = getScheduleOn(group, date)
  const entries = record?.entries ?? []

  return {
    groupId: group.id,
    groupName: group.name,
    place: group.place ?? 'meadow',
    classDate,
    startTime: schedule?.startTime ?? null,
    endTime: schedule?.endTime ?? null,
    isExtra: group.schedule !== undefined && schedule === null,
    progress: findMostCommon(entries.map(({ progress }) => progress.trim())) ?? '',
    note: record?.note ?? '',
    students: summarizeStudents(getRoster(group, journal), entries),
    journalId: journal?.id ?? null,
    hasUnfinishedChanges: isChangedAfter(journal, saved.lessons.find(isOnDate)),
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
      records: [...groupLessons, ...groupJournals],
      lessons: groupLessons,
      journals: groupJournals,
    }
    return getDatesBetween(from, to)
      .filter((date) => hasLesson(group, date, saved.records))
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
