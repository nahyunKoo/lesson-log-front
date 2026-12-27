export const WEEKDAY_LABELS = ['월', '화', '수', '목', '금', '토', '일']
const WEEKDAY_FULL_LABELS = ['월요일', '화요일', '수요일', '목요일', '금요일', '토요일', '일요일']

export function startOfDay(date: Date): Date {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate())
}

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

// 달마다 달력 높이가 바뀌지 않도록 항상 6주(42일)를 돌려준다.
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

export function formatMonthDay(date: Date): string {
  return `${date.getMonth() + 1}월 ${date.getDate()}일`
}

export function combineDateAndTime(date: Date, time: string): Date {
  const [hours, minutes] = time.split(':').map(Number)
  const result = new Date(date)
  result.setHours(hours, minutes, 0, 0)
  return result
}

export function formatFullDateWithWeekday(date: Date): string {
  return `${formatMonthDay(date)} ${WEEKDAY_FULL_LABELS[(date.getDay() + 6) % 7]}`
}

export function formatHistoryDateParts(date: Date): { date: string; weekday: string } {
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return { date: `${month}.${day}`, weekday: WEEKDAY_LABELS[(date.getDay() + 6) % 7] }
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
