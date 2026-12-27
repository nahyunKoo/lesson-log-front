import type { Group } from '../../types/group'
import type { ExtraLesson, LessonSummary } from '../../types/lesson'
import { getTimeOn } from '../../utils/formatSchedule'
import { getWeekdayOf } from '../../utils/scheduleOptions'

type LessonTimes = Pick<LessonSummary, 'startTime' | 'endTime' | 'isExtra'>

export function getLessonTimes(
  { schedule }: Group,
  date: Date,
  extra: ExtraLesson | undefined,
): LessonTimes {
  const scheduled = getTimeOn(schedule, getWeekdayOf(date))
  const { startTime = null, endTime = null } = extra ?? scheduled ?? {}
  const isUnscheduled = schedule !== undefined && scheduled === null
  return { startTime, endTime, isExtra: extra !== undefined || isUnscheduled }
}
