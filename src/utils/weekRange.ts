import {
  getWeekdayOf,
  WEEKDAY_FULL_LABEL_BY_VALUE,
  WEEKDAY_LABEL_BY_VALUE,
} from './scheduleOptions'

export function startOfDay(date: Date): Date {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate())
}

export function addDays(date: Date, amount: number): Date {
  const result = new Date(date)
  result.setDate(result.getDate() + amount)
  return result
}

export function getMonthDays(date: Date): Date[] {
  const first = new Date(date.getFullYear(), date.getMonth(), 1)
  const dayCount = new Date(date.getFullYear(), date.getMonth() + 1, 0).getDate()
  return Array.from({ length: dayCount }, (_, index) => addDays(first, index))
}

export function getDatesBetween(from: string, to: string): Date[] {
  const dates: Date[] = []
  let date = parseDateParam(from)
  while (date && toDateParam(date) <= to) {
    dates.push(date)
    date = addDays(date, 1)
  }
  return dates
}

export function isSameDay(a: Date, b: Date): boolean {
  return (
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate()
  )
}

export function formatMonthDay(date: Date): string {
  return `${date.getMonth() + 1}월 ${date.getDate()}일`
}

export function combineDateAndTime(date: Date, time: string): Date {
  const [hours = 0, minutes = 0] = time.split(':').map(Number)
  const result = new Date(date)
  result.setHours(hours, minutes, 0, 0)
  return result
}

export function formatShortDate(date: Date): string {
  const weekday = WEEKDAY_LABEL_BY_VALUE[getWeekdayOf(date)]
  return `${date.getMonth() + 1}/${date.getDate()} (${weekday})`
}

export function formatFullDateWithWeekday(date: Date): string {
  return `${formatMonthDay(date)} ${WEEKDAY_FULL_LABEL_BY_VALUE[getWeekdayOf(date)]}`
}

export function formatSlashDate(classDate: string): string {
  const date = parseDateParam(classDate)
  return date ? `${date.getMonth() + 1}/${date.getDate()}` : ''
}

// toISOString은 UTC 기준이라 한국 시간 오전 9시 전에는 하루 전 날짜가 된다.
export function toDateParam(date: Date): string {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

export function parseDateParam(value: string | null): Date | null {
  if (!value) return null

  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value)
  if (!match) return null

  const [, yearStr, monthStr, dayStr] = match
  const date = new Date(Number(yearStr), Number(monthStr) - 1, Number(dayStr))
  return Number.isNaN(date.getTime()) ? null : date
}

export function getDaysBetween(from: string, to: Date): number {
  const start = parseDateParam(from)
  return start ? Math.round((startOfDay(to).getTime() - start.getTime()) / 86_400_000) : 0
}
