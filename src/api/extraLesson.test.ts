import { beforeEach, describe, expect, it } from 'vitest'

import { getJournal } from '../storage/journalStorage'
import { writeStoredList } from '../storage/storedList'
import { createGroup, createStudent } from '../testFixtures'
import { createEntry } from '../utils/lessonEntry'
import {
  addExtraLesson,
  completeLesson,
  fetchLesson,
  fetchLessons,
  removeExtraLesson,
  saveLessonEntry,
} from './lessons'

describe('보강 API', () => {
  const SATURDAY = { groupId: 'group-1', classDate: '2026-12-26' }
  const extra = { startTime: '15:00', endTime: '16:30', studentIds: ['student-2'] }

  beforeEach(() => {
    const students = ['student-1', 'student-2'].map((id) => createStudent({ id }))
    const schedule = { days: ['mon' as const], startTime: '19:00', endTime: '20:30' }
    writeStoredList('lesson-log:groups', [createGroup({ students, schedule })])
  })

  it('고른 시간과 학생으로 추가하고, 지우면 목록에서도 사라진다', async () => {
    const day = { from: SATURDAY.classDate, to: SATURDAY.classDate }
    await addExtraLesson(SATURDAY, extra)

    const [summary] = await fetchLessons(day)
    const lesson = await fetchLesson(SATURDAY)
    expect(summary).toMatchObject({ isExtra: true, startTime: '15:00', endTime: '16:30' })
    expect(lesson.isExtra).toBe(true)
    expect(lesson.students.map(({ id }) => id)).toEqual(['student-2'])

    await removeExtraLesson(SATURDAY)
    expect(await fetchLessons(day)).toEqual([])
  })

  it('이미 수업이 있는 날에는 추가하지 않는다', async () => {
    await addExtraLesson(SATURDAY, extra)

    await expect(addExtraLesson(SATURDAY, extra)).rejects.toThrow()
  })

  it('쓰기 시작한 보강은 지우지 않고, 마친 일지에도 고른 학생만 남는다', async () => {
    await addExtraLesson(SATURDAY, extra)
    await saveLessonEntry(SATURDAY, createEntry('student-2', '일차함수'))
    await expect(removeExtraLesson(SATURDAY)).rejects.toThrow()

    const { journalId } = await completeLesson(SATURDAY)
    expect(getJournal(journalId)?.students?.map(({ id }) => id)).toEqual(['student-2'])
  })
})
