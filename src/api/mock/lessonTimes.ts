import type { GroupRecord } from '../../storage/groupStorage'
import type { StoredLesson } from '../../storage/lessonStorage'
import type { GroupSchedule, TimeRange } from '../../types/group'
import type { LessonSummary } from '../../types/lesson'
import { getTimeOn } from '../../utils/formatSchedule'
import { getWeekdayOf } from '../../utils/scheduleOptions'
import { toDateParam } from '../../utils/weekRange'

type LessonTimes = Pick<LessonSummary, 'startTime' | 'endTime' | 'isExtra'>

export function getScheduleOn(group: GroupRecord, date: Date): GroupSchedule | undefined {
  const past = group.pastSchedules?.find(({ until }) => toDateParam(date) <= until)
  return past ? past.schedule : group.schedule
}

export function getScheduledTime(group: GroupRecord, date: Date): TimeRange | null {
  return getTimeOn(getScheduleOn(group, date), getWeekdayOf(date))
}

export function getLessonTimes(
  group: GroupRecord,
  date: Date,
  lesson: Pick<StoredLesson, 'extra' | 'movedTime'> = {},
): LessonTimes {
  const { extra, movedTime } = lesson
  const scheduled = getScheduledTime(group, date)
  const { startTime = null, endTime = null } = extra ?? movedTime ?? scheduled ?? {}
  const isUnscheduled =
    getScheduleOn(group, date) !== undefined && scheduled === null && movedTime === undefined
  return { startTime, endTime, isExtra: extra !== undefined || isUnscheduled }
}
