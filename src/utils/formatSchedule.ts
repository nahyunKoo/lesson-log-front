import type { GroupSchedule } from '../types/group'
import { WEEKDAY_LABEL_BY_VALUE, WEEKDAY_ORDER } from './scheduleOptions'

export function formatSchedule(schedule: GroupSchedule | undefined): string {
  if (!schedule || schedule.days.length === 0) return '시간 미정'

  const days = WEEKDAY_ORDER.filter((day) => schedule.days.includes(day))
  return `${days.map((day) => WEEKDAY_LABEL_BY_VALUE[day]).join(' ')} ${schedule.startTime}`
}
