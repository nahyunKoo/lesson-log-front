import type { GroupSchedule, TimeRange, Weekday } from '../types/group'
import {
  WEEKDAY_FULL_LABEL_BY_VALUE,
  WEEKDAY_LABEL_BY_VALUE,
  WEEKDAY_ORDER,
} from './scheduleOptions'

export function getTimeOn(schedule: GroupSchedule | undefined, day: Weekday): TimeRange | null {
  if (!schedule?.days.includes(day)) return null
  const { startTime, endTime } = schedule
  return schedule.timesByDay?.[day] ?? { startTime, endTime }
}

export function formatSchedule(schedule: GroupSchedule | undefined): string {
  const labelsByTime = new Map<string, string[]>()
  WEEKDAY_ORDER.forEach((day) => {
    const time = getTimeOn(schedule, day)
    if (!time) return
    const labels = labelsByTime.get(time.startTime) ?? []
    labelsByTime.set(time.startTime, [...labels, WEEKDAY_LABEL_BY_VALUE[day]])
  })

  const parts = [...labelsByTime].map(([startTime, labels]) => `${labels.join(' ')} ${startTime}`)
  return parts.join(', ') || '시간 미정'
}

export function formatOtherTimes(schedule: GroupSchedule): string {
  return WEEKDAY_ORDER.flatMap((day) => {
    const time = schedule.timesByDay?.[day]
    if (!time || !schedule.days.includes(day)) return []
    return `${WEEKDAY_FULL_LABEL_BY_VALUE[day]}은 ${time.startTime}`
  }).join(', ')
}
