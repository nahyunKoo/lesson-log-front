import type { LessonSummary } from '../types/lesson'
import { combineDateAndTime, getDaysBetween, parseDateParam, toDateParam } from './weekRange'

type LessonStatus = 'done' | 'editing' | 'late' | 'writing' | 'live' | 'upcoming' | 'waiting'

const STATUS_LABELS: Record<Exclude<LessonStatus, 'late'>, string> = {
  done: '다 씀',
  editing: '수정 중',
  writing: '쓰는 중',
  live: '수업 중',
  upcoming: '수업 전',
  waiting: '안 씀',
}

export function getLessonKey({ groupId, classDate }: LessonSummary): string {
  return `${groupId}/${classDate}`
}

export function isOverdue({ classDate, journalId }: LessonSummary, now: Date): boolean {
  return journalId === null && classDate < toDateParam(now)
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
  if (lesson.journalId !== null) return lesson.hasUnfinishedChanges ? 'editing' : 'done'
  if (isOverdue(lesson, now)) return 'late'
  if (lesson.students.some(({ isSaved }) => isSaved)) return 'writing'
  return getTimeStatus(lesson, now)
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

export function getPresentStudentIds({ students }: LessonSummary): string[] {
  return students
    .filter(({ isSaved, result }) => isSaved && result !== 'absent')
    .map(({ id }) => id)
}

export function formatLessonTime({ startTime, endTime }: LessonSummary): string {
  return startTime && endTime ? `${startTime}~${endTime}` : ''
}
