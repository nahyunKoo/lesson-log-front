function startOfDay(date: Date): Date {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate())
}

// Monday-start week boundaries, since the calendar UI shows 월~일.
function getWeekStart(date: Date): Date {
  const start = startOfDay(date)
  const mondayOffset = (start.getDay() + 6) % 7
  start.setDate(start.getDate() - mondayOffset)
  return start
}

function addDays(date: Date, amount: number): Date {
  const result = new Date(date)
  result.setDate(result.getDate() + amount)
  return result
}

function getWeekDays(weekStart: Date): Date[] {
  return Array.from({ length: 7 }, (_, index) => addDays(weekStart, index))
}

function isSameDay(a: Date, b: Date): boolean {
  return (
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate()
  )
}

function formatWeekRangeLabel(weekStart: Date): string {
  const weekEnd = addDays(weekStart, 6)
  const format = (date: Date) => `${date.getMonth() + 1}월 ${date.getDate()}일`
  return `${format(weekStart)} ~ ${format(weekEnd)}`
}

// Local-date-only (YYYY-MM-DD) round trip for passing a calendar-selected
// date through a URL query param without UTC offset shifting the day.
function toDateParam(date: Date): string {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

function parseDateParam(value: string | null): Date | null {
  if (!value) return null

  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value)
  if (!match) return null

  const [, yearStr, monthStr, dayStr] = match
  const date = new Date(Number(yearStr), Number(monthStr) - 1, Number(dayStr))
  return Number.isNaN(date.getTime()) ? null : date
}

export {
  addDays,
  formatWeekRangeLabel,
  getWeekDays,
  getWeekStart,
  isSameDay,
  parseDateParam,
  startOfDay,
  toDateParam,
}
