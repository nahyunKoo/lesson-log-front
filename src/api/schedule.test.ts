import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { getStoredLessons } from '../storage/lessonStorage'
import { writeStoredList } from '../storage/storedList'
import { createGroup } from '../testFixtures'
import { createEntry } from '../utils/lessonEntry'
import {
  addExtraLesson,
  cancelLesson,
  completeLesson,
  fetchLesson,
  fetchLessons,
  fetchPastLessons,
  moveLesson,
  resumeLesson,
  saveLessonEntry,
} from './lessons'

const MONDAY = { groupId: 'group-1', classDate: '2026-12-28' }
const TUESDAY = { ...MONDAY, classDate: '2026-12-29' }
const THIS_WEEK = { from: MONDAY.classDate, to: '2026-12-31' }
const usual = { classDate: MONDAY.classDate, startTime: '19:00', endTime: '20:30' }
const moved = { classDate: TUESDAY.classDate, startTime: '15:00', endTime: '16:30' }

beforeEach(() => {
  vi.setSystemTime(new Date('2026-12-28T12:00:00+09:00'))
  const schedule = { days: ['mon' as const], startTime: '19:00', endTime: '20:30' }
  writeStoredList('lesson-log:groups', [createGroup({ schedule })])
})

afterEach(() => void vi.useRealTimers())

describe('수업 날짜와 시간 바꾸기', () => {
  it('쓰던 내용까지 옮기고, 원래 날에는 수업이 남지 않는다', async () => {
    await saveLessonEntry(MONDAY, createEntry('student-1', '일차함수'))
    await moveLesson(MONDAY, moved)

    expect(await fetchLessons(THIS_WEEK)).toMatchObject([
      { ...moved, isExtra: false, progress: '일차함수' },
    ])
    expect(await fetchLesson(TUESDAY)).toMatchObject(moved)
  })

  it('원래 자리로 다시 옮기면 바꾼 흔적이 남지 않는다', async () => {
    await moveLesson(MONDAY, moved)
    await moveLesson(TUESDAY, usual)

    expect(await fetchLessons(THIS_WEEK)).toMatchObject([usual])
    expect(getStoredLessons()).toEqual([])
  })

  it('날짜는 두고 시간만 바꿀 수 있다', async () => {
    const later = { ...usual, startTime: '20:00', endTime: '21:30' }
    await moveLesson(MONDAY, later)

    expect(await fetchLessons(THIS_WEEK)).toMatchObject([later])
  })

  it('보강을 옮기면 고른 학생과 함께 보강으로 남는다', async () => {
    const extra = { startTime: '10:00', endTime: '11:30', studentIds: ['student-1'] }
    await addExtraLesson(TUESDAY, extra)
    await moveLesson(TUESDAY, { ...moved, classDate: '2026-12-31' })

    const lessons = await fetchLessons(THIS_WEEK)

    expect(lessons).toHaveLength(2)
    expect(lessons[1]).toMatchObject({ classDate: '2026-12-31', startTime: '15:00', isExtra: true })
  })

  it('이미 수업이 있는 날로 옮기거나 마친 수업을 옮길 수 없다', async () => {
    await expect(moveLesson(MONDAY, { ...moved, classDate: '2027-01-04' })).rejects.toThrow()

    await saveLessonEntry(MONDAY, createEntry('student-1', '일차함수'))
    await completeLesson(MONDAY)
    await expect(moveLesson(MONDAY, moved)).rejects.toThrow()
  })
})

describe('휴강', () => {
  it('휴강을 취소하면 쓰던 내용이 그대로 돌아온다', async () => {
    await saveLessonEntry(MONDAY, createEntry('student-1', '일차함수'))
    await cancelLesson(MONDAY)
    expect(await fetchLessons(THIS_WEEK)).toMatchObject([{ isOff: true }])

    await resumeLesson(MONDAY)
    expect(await fetchLessons(THIS_WEEK)).toMatchObject([{ isOff: false, progress: '일차함수' }])
  })

  it('지난 일지에는 휴강한 수업이 나오지 않는다', async () => {
    const lastWeek = { ...MONDAY, classDate: '2026-12-21' }
    await saveLessonEntry(lastWeek, createEntry('student-1', '일차함수'))
    await cancelLesson(lastWeek)

    expect(await fetchPastLessons('group-1')).toEqual([])
  })

  it('마친 수업은 휴강으로 바꿀 수 없다', async () => {
    await saveLessonEntry(MONDAY, createEntry('student-1', '일차함수'))
    await completeLesson(MONDAY)

    await expect(cancelLesson(MONDAY)).rejects.toThrow()
  })
})
