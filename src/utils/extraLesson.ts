import type { LessonSummary } from '../types/lesson'

const DAY_START = 8 * 60
const LAST_START = 22 * 60
const DAY_END = 24 * 60
const STEP = 30
const LENGTHS = [60, 90, 120, 150, 180]

export function toMinutes(time: string): number {
  const [hours = 0, minutes = 0] = time.split(':').map(Number)
  return hours * 60 + minutes
}

export function toTime(minutes: number): string {
  const hours = Math.floor(minutes / 60)
  return `${String(hours).padStart(2, '0')}:${String(minutes % 60).padStart(2, '0')}`
}

export function formatLength(minutes: number): string {
  const [hours, rest] = [Math.floor(minutes / 60), minutes % 60]
  return [hours > 0 && `${hours}시간`, rest > 0 && `${rest}분`].filter(Boolean).join(' ')
}

export function getStartOptions(selected: number): number[] {
  const count = (LAST_START - DAY_START) / STEP + 1
  const times = Array.from({ length: count }, (_, index) => DAY_START + index * STEP)
  return [...new Set([...times, selected])].sort((a, b) => a - b)
}

// 자정을 넘기는 길이는 고를 수 없다.
export function getLengthOptions(start: number, selected: number): number[] {
  return [...new Set([...LENGTHS, selected])]
    .filter((length) => start + length < DAY_END)
    .sort((a, b) => a - b)
}

type TimedLesson = Pick<LessonSummary, 'groupName' | 'startTime' | 'endTime'>

export function findClash<T extends TimedLesson>(
  lessons: T[],
  { start, length }: { start: number; length: number },
): T | undefined {
  return lessons.find(
    ({ startTime, endTime }) =>
      startTime !== null &&
      endTime !== null &&
      start < toMinutes(endTime) &&
      toMinutes(startTime) < start + length,
  )
}

export function suggestStart(lessons: TimedLesson[], usual: number, length: number): number {
  if (!findClash(lessons, { start: usual, length })) return usual

  const free = getStartOptions(usual).filter(
    (start) => start + length < DAY_END && !findClash(lessons, { start, length }),
  )
  return free.sort((a, b) => Math.abs(a - usual) - Math.abs(b - usual))[0] ?? usual
}
