export const WEEKDAY_LABELS = ['월', '화', '수', '목', '금', '토', '일']
const WEEKDAY_FULL_LABELS = ['월요일', '화요일', '수요일', '목요일', '금요일', '토요일', '일요일']

export function startOfDay(date: Date): Date {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate())
}

// Monday-start week boundaries, since the calendar UI shows 월~일.
export function getWeekStart(date: Date): Date {
  const start = startOfDay(date)
  const mondayOffset = (start.getDay() + 6) % 7
  start.setDate(start.getDate() - mondayOffset)
  return start
}

export function addDays(date: Date, amount: number): Date {
  const result = new Date(date)
  result.setDate(result.getDate() + amount)
  return result
}

export function getWeekDays(weekStart: Date): Date[] {
  return Array.from({ length: 7 }, (_, index) => addDays(weekStart, index))
}

// 6 full weeks (42 days, 월-start) covering the given month plus its
// leading/trailing days — a fixed grid size keeps the month popover's
// height stable as the user switches months.
export function getMonthGridDays(year: number, month: number): Date[] {
  const firstOfMonth = new Date(year, month, 1)
  const leadingDays = (firstOfMonth.getDay() + 6) % 7
  const gridStart = addDays(firstOfMonth, -leadingDays)
  return Array.from({ length: 42 }, (_, index) => addDays(gridStart, index))
}

export function isSameDay(a: Date, b: Date): boolean {
  return (
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate()
  )
}

// "11월 30일 월요일" — used for the section head and day-button aria-labels.
export function formatFullDateWithWeekday(date: Date): string {
  const month = date.getMonth() + 1
  const day = date.getDate()
  const weekday = WEEKDAY_FULL_LABELS[(date.getDay() + 6) % 7]
  return `${month}월 ${day}일 ${weekday}`
}

// "11.27" / "금" — the compact two-line date used in the 지난 기록 list.
export function formatHistoryDateParts(date: Date): { date: string; weekday: string } {
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return { date: `${month}.${day}`, weekday: WEEKDAY_LABELS[(date.getDay() + 6) % 7] }
}

// Local-date-only (YYYY-MM-DD) round trip for passing a calendar-selected
// date through a URL query param without UTC offset shifting the day.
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
