import type { Weekday } from '../types/group'

export const WEEKDAY_OPTIONS: { value: Weekday; label: string }[] = [
  { value: 'mon', label: '월' },
  { value: 'tue', label: '화' },
  { value: 'wed', label: '수' },
  { value: 'thu', label: '목' },
  { value: 'fri', label: '금' },
  { value: 'sat', label: '토' },
  { value: 'sun', label: '일' },
]

export const WEEKDAY_ORDER: Weekday[] = WEEKDAY_OPTIONS.map((option) => option.value)

export const WEEKDAY_LABEL_BY_VALUE: Record<Weekday, string> = Object.fromEntries(
  WEEKDAY_OPTIONS.map((option) => [option.value, option.label]),
) as Record<Weekday, string>

export const WEEKDAY_FULL_LABEL_BY_VALUE: Record<Weekday, string> = {
  mon: '월요일',
  tue: '화요일',
  wed: '수요일',
  thu: '목요일',
  fri: '금요일',
  sat: '토요일',
  sun: '일요일',
}

// JS Date#getDay() is 0=Sun..6=Sat; WEEKDAY_ORDER is mon..sun.
export function getWeekdayOf(date: Date): Weekday {
  const jsDay = date.getDay()
  return jsDay === 0 ? 'sun' : WEEKDAY_ORDER[jsDay - 1]
}

export function getTodayWeekday(): Weekday {
  return getWeekdayOf(new Date())
}

export function getDaysUntilWeekday(target: Weekday, from: Weekday): number {
  const fromIndex = WEEKDAY_ORDER.indexOf(from)
  const targetIndex = WEEKDAY_ORDER.indexOf(target)
  return (targetIndex - fromIndex + 7) % 7
}
