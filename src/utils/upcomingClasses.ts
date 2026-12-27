import type { Group, GroupSchedule, Weekday } from '../types/group'
import { getDaysUntilWeekday, WEEKDAY_LABEL_BY_VALUE, WEEKDAY_ORDER } from './scheduleOptions'

interface UpcomingClass {
  group: Group
  daysUntil: number
  caption: string
}

function getUpcomingCaption(
  schedule: GroupSchedule,
  nextDay: Weekday | undefined,
  daysUntil: number,
): string {
  if (!nextDay) return `요일 미정 ${schedule.startTime}`

  const dayLabel = daysUntil === 1 ? '내일' : WEEKDAY_LABEL_BY_VALUE[nextDay]
  const nextClassLabel = `${dayLabel} ${schedule.startTime}`
  if (schedule.days.length <= 1) return nextClassLabel

  const allDaysLabel = WEEKDAY_ORDER.filter((day) => schedule.days.includes(day))
    .map((day) => WEEKDAY_LABEL_BY_VALUE[day])
    .join('·')
  return `${nextClassLabel} · ${allDaysLabel}`
}

export function getUpcomingClasses(groups: Group[], todayWeekday: Weekday): UpcomingClass[] {
  const daysUntil = (day: Weekday) => getDaysUntilWeekday(day, todayWeekday)

  return groups
    .flatMap((group) => {
      const { schedule } = group
      if (!schedule || schedule.days.includes(todayWeekday)) return []

      const [nextDay] = [...schedule.days].sort((a, b) => daysUntil(a) - daysUntil(b))
      const nextDaysUntil = Math.min(7, ...schedule.days.map(daysUntil))
      const caption = getUpcomingCaption(schedule, nextDay, nextDaysUntil)
      return [{ group, daysUntil: nextDaysUntil, caption }]
    })
    .sort((a, b) => a.daysUntil - b.daysUntil)
}
