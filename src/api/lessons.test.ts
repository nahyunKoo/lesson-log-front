import { describe, expect, it } from 'vitest'

import { deleteJournal, getJournal, getJournals } from '../storage/journalStorage'
import type { LessonEntry } from '../types/lesson'
import { createEntry } from '../utils/lessonEntry'
import { completeLesson, fetchLesson, saveLessonEntry } from './lessons'

const FIRST_DAY = { groupId: 'group-1', classDate: '2026-12-21' }
const NEXT_DAY = { groupId: 'group-1', classDate: '2026-12-28' }

const entry: LessonEntry = {
  ...createEntry('student-1', '일차함수'),
  homework: [{ id: 'b', kind: 'book', title: '쎈', startPage: 80, endPage: 83 }],
}

describe('수업 기록 API', () => {
  it('다음 수업에서 지난 숙제와 이어서 시작할 쪽을 알려준다', async () => {
    await saveLessonEntry(FIRST_DAY, entry)
    await completeLesson(FIRST_DAY)

    const [student] = (await fetchLesson(NEXT_DAY)).students

    expect(student?.previous).toEqual({ classDate: '2026-12-21', homework: entry.homework })
    expect(student?.nextPageByBook).toEqual({ 쎈: 84 })
    expect(student?.isSaved).toBe(false)
  })

  it('결석한 수업은 건너뛰고 그 전 숙제를 지난 숙제로 본다', async () => {
    await saveLessonEntry(FIRST_DAY, entry)
    await completeLesson(FIRST_DAY)
    const absentDay = { groupId: 'group-1', classDate: '2026-12-23' }
    await saveLessonEntry(absentDay, { ...createEntry('student-1'), previousResult: 'absent' })
    await completeLesson(absentDay)

    const [student] = (await fetchLesson(NEXT_DAY)).students

    expect(student?.previous?.classDate).toBe('2026-12-21')
  })

  it('같은 수업을 다시 마쳐도 일지는 하나다', async () => {
    await saveLessonEntry(FIRST_DAY, entry)
    const first = await completeLesson(FIRST_DAY)
    await saveLessonEntry(FIRST_DAY, { ...entry, progress: '이차함수' })
    const second = await completeLesson(FIRST_DAY)

    expect(second).toEqual(first)
    expect(getJournals()).toHaveLength(1)
    expect(getJournal(first.journalId)?.content).toContain('이차함수')
  })

  it('일지를 지우면 그날 쓰던 내용도 함께 지워진다', async () => {
    await saveLessonEntry(FIRST_DAY, entry)
    const { journalId } = await completeLesson(FIRST_DAY)
    const journal = getJournal(journalId)
    if (journal) deleteJournal(journal)

    const lesson = await fetchLesson(FIRST_DAY)

    expect(lesson.journalId).toBeNull()
    expect(lesson.students[0]?.isSaved).toBe(false)
  })

  it('없는 반은 실패로 알린다', async () => {
    await expect(fetchLesson({ ...FIRST_DAY, groupId: 'none' })).rejects.toThrow('404')
  })
})
