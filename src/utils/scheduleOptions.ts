import type { Weekday } from '../types/group'

export const WEEKDAY_ORDER: Weekday[] = ['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun']

export const WEEKDAY_LABEL_BY_VALUE: Record<Weekday, string> = {
  mon: '월',
  tue: '화',
  wed: '수',
  thu: '목',
  fri: '금',
  sat: '토',
  sun: '일',
}

export const WEEKDAY_OPTIONS = WEEKDAY_ORDER.map((value) => ({
  value,
  label: WEEKDAY_LABEL_BY_VALUE[value],
}))

export const WEEKDAY_FULL_LABEL_BY_VALUE: Record<Weekday, string> = {
  mon: '월요일',
  tue: '화요일',
  wed: '수요일',
  thu: '목요일',
  fri: '금요일',
  sat: '토요일',
  sun: '일요일',
}

export function getWeekdayOf(date: Date): Weekday {
  return WEEKDAY_ORDER[date.getDay() - 1] ?? 'sun'
}

export function getDaysUntilWeekday(target: Weekday, from: Weekday): number {
  const fromIndex = WEEKDAY_ORDER.indexOf(from)
  const targetIndex = WEEKDAY_ORDER.indexOf(target)
  return (targetIndex - fromIndex + 7) % 7
}
