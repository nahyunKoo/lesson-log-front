import { useState } from 'react'

import type { Lesson } from '../../types/lesson'
import { findClash, toMinutes, toTime } from '../../utils/extraLesson'
import { getMonthDays, parseDateParam, toDateParam } from '../../utils/weekRange'
import { useLessonList } from '../useLessonList'

const DEFAULT_TIME = { start: 16 * 60, length: 90 }

function getLessonTime({ startTime, endTime }: Lesson) {
  if (!startTime || !endTime) return DEFAULT_TIME
  const start = toMinutes(startTime)
  return { start, length: toMinutes(endTime) - start }
}

export function useMoveDraft(lesson: Lesson) {
  const [date, setDate] = useState(() => parseDateParam(lesson.classDate) ?? new Date())
  const [time, setTime] = useState(() => getLessonTime(lesson))
  const classDate = toDateParam(date)
  const days = getMonthDays(date)
  const { lessons = [] } = useLessonList({
    from: toDateParam(days[0] ?? date),
    to: toDateParam(days.at(-1) ?? date),
  })

  const isSameDate = classDate === lesson.classDate
  const move = {
    classDate,
    startTime: toTime(time.start),
    endTime: toTime(time.start + time.length),
  }
  const others = lessons.filter(
    (item) => item.classDate === classDate && !(isSameDate && item.groupId === lesson.groupId),
  )

  return {
    date,
    time,
    move,
    lessons,
    isUnchanged:
      isSameDate && move.startTime === lesson.startTime && move.endTime === lesson.endTime,
    ownLesson: others.find(({ groupId }) => groupId === lesson.groupId),
    clash: findClash(
      others.filter(({ isOff }) => !isOff),
      time,
    )?.groupName,
    setDate,
    setTime,
  }
}
