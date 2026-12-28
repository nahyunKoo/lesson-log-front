import type { Character } from '../types/character'
import type { LessonSummary } from '../types/lesson'
import { combineDateAndTime, getDaysBetween, parseDateParam, toDateParam } from './weekRange'

type LessonStatus =
  'off' | 'done' | 'editing' | 'late' | 'writing' | 'live' | 'upcoming' | 'waiting'

const STATUS_LABELS: Record<Exclude<LessonStatus, 'late'>, string> = {
  off: '휴강',
  done: '다 씀',
  editing: '수정 중',
  writing: '쓰는 중',
  live: '수업 중',
  upcoming: '수업 전',
  waiting: '안 씀',
}

export function getLessonKey({
  groupId,
  classDate,
}: Pick<LessonSummary, 'groupId' | 'classDate'>): string {
  return `${groupId}/${classDate}`
}

export function isOverdue({ classDate, journalId, isOff }: LessonSummary, now: Date): boolean {
  return !isOff && journalId === null && classDate < toDateParam(now)
}

function getTimeStatus({ classDate, startTime, endTime }: LessonSummary, now: Date): LessonStatus {
  const date = parseDateParam(classDate)
  if (!date) return 'waiting'
  if (startTime === null || endTime === null) {
    return classDate > toDateParam(now) ? 'upcoming' : 'waiting'
  }
  if (now < combineDateAndTime(date, startTime)) return 'upcoming'
  return now < combineDateAndTime(date, endTime) ? 'live' : 'waiting'
}

export function getLessonStatus(lesson: LessonSummary, now: Date): LessonStatus {
  if (lesson.isOff) return 'off'
  if (lesson.journalId !== null) return lesson.hasUnfinishedChanges ? 'editing' : 'done'
  if (isOverdue(lesson, now)) return 'late'
  if (lesson.students.some(({ isSaved }) => isSaved)) return 'writing'
  return getTimeStatus(lesson, now)
}

export function isLive(lesson: LessonSummary, now: Date): boolean {
  return lesson.journalId === null && getTimeStatus(lesson, now) === 'live'
}

export function getTimingLabel(lesson: LessonSummary, now: Date): string {
  if (lesson.journalId !== null) return '끝난 수업'
  if (isLive(lesson, now)) return '지금 수업'
  if (getTimeStatus(lesson, now) === 'upcoming') return '다음 수업'
  return lesson.students.some(({ isSaved }) => isSaved) ? '덜 쓴 수업' : '안 쓴 수업'
}

export function getStatusLabel(lesson: LessonSummary, now: Date): string {
  const status = getLessonStatus(lesson, now)
  return status === 'late'
    ? `${getDaysBetween(lesson.classDate, now)}일 밀림`
    : STATUS_LABELS[status]
}

export function pickCurrentLesson(lessons: LessonSummary[], now: Date): LessonSummary | undefined {
  const unwritten = lessons.filter(({ journalId }) => journalId === null)
  return (
    unwritten.find((lesson) => getTimeStatus(lesson, now) === 'live') ?? unwritten[0] ?? lessons[0]
  )
}

export function getPresentStudents({ students }: LessonSummary): Character[] {
  return students.filter(({ isSaved, result }) => isSaved && result !== 'absent')
}

export function formatLessonTime({ startTime, endTime }: LessonSummary): string {
  return startTime && endTime ? `${startTime}~${endTime}` : ''
}
