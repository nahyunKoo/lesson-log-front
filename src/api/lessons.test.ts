import { beforeEach, describe, expect, it } from 'vitest'

import { deleteGroup, getGroup, updateGroup } from '../storage/groupStorage'
import { getJournal, getJournals } from '../storage/journalStorage'
import { writeStoredList } from '../storage/storedList'
import { createGroup, createStudent } from '../testFixtures'
import type { LessonEntry } from '../types/lesson'
import { createEntry } from '../utils/lessonEntry'
import { deleteJournal, fetchJournal } from './journals'
import { completeLesson, fetchLesson, fetchLessons, saveLessonEntry } from './lessons'

const FIRST_DAY = { groupId: 'group-1', classDate: '2026-12-21' }
const NEXT_DAY = { groupId: 'group-1', classDate: '2026-12-28' }

const entry: LessonEntry = {
  ...createEntry('student-1', '일차함수'),
  homework: [{ id: 'b', kind: 'book', title: '쎈', startPage: 80, endPage: 83 }],
}

beforeEach(() => writeStoredList('lesson-log:groups', [createGroup()]))

describe('수업 기록 API', () => {
  it('다음 수업에서 지난 숙제와 이어서 시작할 쪽을 알려준다', async () => {
    await saveLessonEntry(FIRST_DAY, entry)
    await completeLesson(FIRST_DAY)

    const { students, previousProgress } = await fetchLesson(NEXT_DAY)
    const [student] = students

    expect(previousProgress).toBe('일차함수')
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
    await deleteJournal(journalId)

    const lesson = await fetchLesson(FIRST_DAY)

    expect(lesson.journalId).toBeNull()
    expect(lesson.students[0]?.isSaved).toBe(false)
  })

  it('지난 일지를 수정해도 그만둔 학생은 남고 나중에 온 학생은 들어가지 않는다', async () => {
    const pastDay = { groupId: 'group-1', classDate: '2020-01-06' }
    await saveLessonEntry(pastDay, entry)
    await completeLesson(pastDay)
    const group = getGroup('group-1')
    if (!group) throw new Error('반이 없습니다.')
    updateGroup({ ...group, students: [createStudent({ id: 'late', name: '한소율' })] })

    const lesson = await fetchLesson(pastDay)
    const { journalId } = await completeLesson(pastDay)

    expect(lesson.students.map(({ id }) => id)).toEqual(['student-1'])
    expect(getJournal(journalId)?.content).toContain('일차함수')
    expect((await fetchJournal(journalId)).students).toHaveLength(1)
  })

  it('반 진도를 따라가던 학생은 결석한 동안의 진도를 이어받는다', async () => {
    const group = getGroup('group-1')
    if (!group) throw new Error('반이 없습니다.')
    const ids = ['a', 'b', 'own']
    updateGroup({ ...group, students: ids.map((id) => createStudent({ id })) })
    const write = async (classDate: string, entries: LessonEntry[]) => {
      const key = { groupId: 'group-1', classDate }
      for (const item of entries) await saveLessonEntry(key, item)
      await completeLesson(key)
    }
    await write('2026-12-21', [
      createEntry('a', '일차함수'),
      createEntry('b', '일차함수'),
      createEntry('own', '도형'),
    ])
    await write('2026-12-23', [
      { ...createEntry('a'), previousResult: 'absent' },
      createEntry('b', '이차함수'),
      { ...createEntry('own'), previousResult: 'absent' },
    ])

    const { students } = await fetchLesson(NEXT_DAY)

    expect(students.map(({ entry: { progress } }) => progress)).toEqual([
      '이차함수',
      '이차함수',
      '도형',
    ])
  })

  it('없는 반은 실패로 알린다', async () => {
    await expect(fetchLesson({ ...FIRST_DAY, groupId: 'none' })).rejects.toThrow('404')
  })
})

describe('기간별 수업 API', () => {
  const summarize = async (from: string, to: string) =>
    (await fetchLessons({ from, to }))
      .filter(({ groupId }) => groupId === 'group-1')
      .map(({ classDate, isExtra, journalId }) => ({ classDate, isExtra, isDone: !!journalId }))

  it('한 번도 안 쓴 반은 지난 수업을 밀린 것으로 보지 않는다', async () => {
    expect(await summarize('2020-01-06', '2020-01-12')).toEqual([])
  })

  it('처음 쓴 날부터는 안 쓴 수업과 보강도 함께 보여준다', async () => {
    await saveLessonEntry({ groupId: 'group-1', classDate: '2020-01-06' }, entry)
    await completeLesson({ groupId: 'group-1', classDate: '2020-01-06' })
    await saveLessonEntry({ groupId: 'group-1', classDate: '2020-01-09' }, entry)

    expect(await summarize('2020-01-01', '2020-01-12')).toEqual([
      { classDate: '2020-01-06', isExtra: false, isDone: true },
      { classDate: '2020-01-08', isExtra: false, isDone: false },
      { classDate: '2020-01-09', isExtra: true, isDone: false },
    ])
  })

  it('반을 지워도 써 둔 일지는 달력에 남는다', async () => {
    await saveLessonEntry(FIRST_DAY, entry)
    await completeLesson(FIRST_DAY)
    deleteGroup('group-1')

    expect(await summarize('2026-12-21', '2026-12-21')).toHaveLength(1)
  })
})

describe('업무일지 API', () => {
  it('학생마다 복사할 글을 따로 준다', async () => {
    await saveLessonEntry(FIRST_DAY, { ...entry, previousResult: 'done' })
    const { journalId } = await completeLesson(FIRST_DAY)

    const { students } = await fetchJournal(journalId)

    expect(students).toHaveLength(1)
    expect(students[0]?.text).toContain('숙제: 쎈 p.80~83')
  })

  it('없는 일지는 실패로 알린다', async () => {
    await expect(fetchJournal('none')).rejects.toThrow('404')
    await expect(deleteJournal('none')).rejects.toThrow('404')
  })
})
