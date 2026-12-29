import {
  DEFAULT_COINS_PER_WEEK,
  type Group,
  type GroupForm,
  type GroupSchedule,
  type Place,
  type Weekday,
} from '../types/group'
import { findClash, suggestStart, toMinutes, toTime } from './extraLesson'
import { getTimeOn } from './formatSchedule'
import { getPlaceByIndex } from './place'
import { getWeekdayOf, WEEKDAY_FULL_LABEL_BY_VALUE } from './scheduleOptions'

export interface LessonTime {
  start: number
  length: number
}

export interface GroupDraft {
  name: string
  place: Place
  days: Weekday[]
  // 고르기 전에는 비어 있는 시간을 대신 보여준다.
  time: LessonTime | null
  coinsPerWeek: number
  teacherId: string
  studentIds: string[]
}

const DEFAULT_TIME: LessonTime = { start: 16 * 60, length: 90 }

export function createEmptyDraft(groupCount: number, date: Date, teacherId: string): GroupDraft {
  return {
    name: '',
    place: getPlaceByIndex(groupCount),
    days: [getWeekdayOf(date)],
    time: null,
    coinsPerWeek: DEFAULT_COINS_PER_WEEK,
    teacherId,
    studentIds: [],
  }
}

export function createDraftFrom({
  name,
  place = 'meadow',
  schedule,
  coinsPerWeek,
  teacherId,
  students,
}: Group): GroupDraft {
  const start = toMinutes(schedule?.startTime ?? '')
  return {
    name,
    place,
    days: schedule?.days ?? [],
    time: schedule ? { start, length: toMinutes(schedule.endTime) - start } : null,
    coinsPerWeek,
    teacherId,
    studentIds: students.map(({ id }) => id),
  }
}

function listLessonsOn(groups: Group[], day: Weekday) {
  return groups.flatMap(({ name, schedule }) => {
    const time = getTimeOn(schedule, day)
    return time ? [{ groupName: name, ...time }] : []
  })
}

export function getDraftTime({ days, time }: GroupDraft, otherGroups: Group[]): LessonTime {
  if (time) return time
  const lessons = days.flatMap((day) => listLessonsOn(otherGroups, day))
  const { start, length } = DEFAULT_TIME
  return { start: suggestStart(lessons, start, length), length }
}

// 시간을 그대로 두면 요일마다 따로 정한 시간도 남긴다.
export function buildSchedule(
  days: Weekday[],
  { start, length }: LessonTime,
  previous?: GroupSchedule,
): GroupSchedule {
  const [startTime, endTime] = [toTime(start), toTime(start + length)]
  const isSameTime = previous?.startTime === startTime && previous.endTime === endTime
  const timesByDay = isSameTime ? previous.timesByDay : undefined
  return { days, startTime, endTime, ...(timesByDay && { timesByDay }) }
}

export function findScheduleClash(
  schedule: GroupSchedule,
  otherGroups: Group[],
): string | undefined {
  return schedule.days
    .map((day) => {
      const time = getTimeOn(schedule, day)
      if (!time) return undefined
      const start = toMinutes(time.startTime)
      const length = toMinutes(time.endTime) - start
      const clash = findClash(listLessonsOn(otherGroups, day), { start, length })
      return clash && `${WEEKDAY_FULL_LABEL_BY_VALUE[day]} ${clash.groupName}`
    })
    .find(Boolean)
}

export function findMissingInfo(draft: GroupDraft, otherGroups: Group[]): string | null {
  const name = draft.name.trim()
  if (!name) return '반 이름을 써 주세요'
  if (otherGroups.some((group) => group.name === name)) return '같은 이름의 반이 있어요'
  return draft.days.length === 0 ? '요일을 골라 주세요' : null
}

export function isDraftChanged(before: GroupDraft, after: GroupDraft): boolean {
  const toKey = ({ days, studentIds, ...rest }: GroupDraft) =>
    JSON.stringify([rest, [...days].sort(), [...studentIds].sort()])
  return toKey(before) !== toKey(after)
}

export function toGroupForm(draft: GroupDraft, schedule: GroupSchedule): GroupForm {
  const { name, place, coinsPerWeek, teacherId, studentIds } = draft
  return { name: name.trim(), place, schedule, coinsPerWeek, teacherId, studentIds }
}
