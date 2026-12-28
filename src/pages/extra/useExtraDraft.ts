import { useState } from 'react'

import type { Group } from '../../types/group'
import { findClash, suggestStart, toMinutes, toTime } from '../../utils/extraLesson'
import { getTimeOn } from '../../utils/formatSchedule'
import { getWeekdayOf } from '../../utils/scheduleOptions'
import { getMonthDays, toDateParam } from '../../utils/weekRange'
import { useLessonList } from '../useLessonList'

const DEFAULT_TIME = { startTime: '16:00', endTime: '17:30' }

interface ExtraDraft {
  date: Date
  time: { start: number; length: number } | null
  // 학생을 고른 반이 바뀌면 고른 학생도 버린다.
  picked: { groupId: string; studentIds: string[] } | null
}

export function useExtraDraft(group: Group | undefined, firstDate: Date) {
  const [draft, setDraft] = useState<ExtraDraft>({ date: firstDate, time: null, picked: null })
  const { date } = draft
  const classDate = toDateParam(date)
  const days = getMonthDays(date)
  const { lessons = [] } = useLessonList({
    from: toDateParam(days[0] ?? date),
    to: toDateParam(days.at(-1) ?? date),
  })

  const dayLessons = lessons.filter((lesson) => lesson.classDate === classDate)
  const activeLessons = dayLessons.filter(({ isOff }) => !isOff)
  const usual = getTimeOn(group?.schedule, getWeekdayOf(date)) ?? group?.schedule ?? DEFAULT_TIME
  const usualStart = toMinutes(usual.startTime)
  const usualLength = toMinutes(usual.endTime) - usualStart
  const time = draft.time ?? {
    start: suggestStart(activeLessons, usualStart, usualLength),
    length: usualLength,
  }
  const studentIds =
    draft.picked && draft.picked.groupId === group?.id
      ? draft.picked.studentIds
      : (group?.students.map(({ id }) => id) ?? [])

  return {
    date,
    classDate,
    lessons,
    time,
    clash: findClash(activeLessons, time)?.groupName,
    studentIds,
    ownLesson: dayLessons.find(({ groupId }) => groupId === group?.id),
    extra: {
      startTime: toTime(time.start),
      endTime: toTime(time.start + time.length),
      studentIds,
    },
    resetTime: () => setDraft((previous) => ({ ...previous, time: null })),
    changeDate: (nextDate: Date) => setDraft((previous) => ({ ...previous, date: nextDate })),
    changeTime: (nextTime: { start: number; length: number }) =>
      setDraft((previous) => ({ ...previous, time: nextTime })),
    changeStudents: (nextIds: string[]) =>
      setDraft((previous) => ({
        ...previous,
        picked: group ? { groupId: group.id, studentIds: nextIds } : null,
      })),
  }
}
