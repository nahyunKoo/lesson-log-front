import { getGroup } from '../../storage/groupStorage'
import { deleteStoredLesson, type StoredLesson, storeLesson } from '../../storage/lessonStorage'
import type { TimeRange } from '../../types/group'
import type { LessonMove } from '../../types/lesson'
import { parseDateParam } from '../../utils/weekRange'
import type { LessonKey } from '../lessons'
import { findSummary } from './lessonList'
import { findLesson } from './lessonService'
import { getScheduledTime } from './lessonTimes'

function findScheduledTime({ groupId, classDate }: LessonKey): TimeRange | null {
  const group = getGroup(groupId)
  const date = parseDateParam(classDate)
  return group && date ? getScheduledTime(group, date) : null
}

function hasContent({ note, entries, extra, movedTime }: StoredLesson): boolean {
  return note !== '' || entries.length > 0 || extra !== undefined || movedTime !== undefined
}

function storeOrClear(lesson: StoredLesson): void {
  if (hasContent(lesson)) storeLesson({ ...lesson, updatedAt: new Date().toISOString() })
  else deleteStoredLesson(lesson.groupId, lesson.classDate)
}

function leaveEmpty(key: LessonKey): void {
  if (!findScheduledTime(key)) {
    deleteStoredLesson(key.groupId, key.classDate)
    return
  }
  const updatedAt = new Date().toISOString()
  storeLesson({ ...key, note: '', entries: [], updatedAt, status: 'moved' })
}

function canChange(key: LessonKey): boolean {
  const summary = findSummary(key)
  return summary !== undefined && summary.journalId === null && !summary.isOff
}

export function moveLesson(key: LessonKey, { classDate, startTime, endTime }: LessonMove): boolean {
  const target = { groupId: key.groupId, classDate }
  const isSameDay = classDate === key.classDate
  if (!canChange(key) || (!isSameDay && findSummary(target))) return false

  const { extra, ...lesson } = findLesson(key)
  const time = { startTime, endTime }
  const usual = findScheduledTime(target)
  const isUsual = usual?.startTime === startTime && usual.endTime === endTime
  if (!isSameDay) leaveEmpty(key)
  storeOrClear({
    ...lesson,
    classDate,
    movedTime: extra || isUsual ? undefined : time,
    ...(extra && { extra: { ...extra, ...time } }),
  })
  return true
}

export function cancelLesson(key: LessonKey): boolean {
  if (!canChange(key)) return false
  storeLesson({ ...findLesson(key), updatedAt: new Date().toISOString(), status: 'off' })
  return true
}

export function resumeLesson(key: LessonKey): boolean {
  if (!findSummary(key)?.isOff) return false
  storeOrClear({ ...findLesson(key), status: undefined })
  return true
}
