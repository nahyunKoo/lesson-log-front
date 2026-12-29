import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { getGroup, getGroups } from '../storage/groupStorage'
import { writeStoredList } from '../storage/storedList'
import {
  createGroup as createSavedGroup,
  createStudent as createSavedStudent,
} from '../testFixtures'
import type { GroupForm } from '../types/group'
import { createEntry } from '../utils/lessonEntry'
import { createGroup, deleteGroup, fetchGroups, updateGroup } from './groups'
import { completeLesson, fetchLessons, fetchPastLessons, saveLessonEntry } from './lessons'
import {
  createStudent,
  deleteStudent,
  fetchStudentLessons,
  fetchStudents,
  updateStudent,
} from './students'
import { deleteTextbook, fetchTextbooks, updateTextbook } from './textbooks'

const MONDAY = { groupId: 'group-1', classDate: '2026-12-21' }
const DECEMBER = { from: '2026-12-01', to: '2026-12-31' }

const form: GroupForm = {
  name: '중2 심화반',
  place: 'night',
  teacherId: 'teacher-1',
  schedule: { days: ['mon'], startTime: '19:00', endTime: '20:30' },
  coinsPerWeek: 60,
  studentIds: ['student-1', 'student-2'],
}

const getDates = async () => (await fetchLessons(DECEMBER)).map(({ classDate }) => classDate)

beforeEach(() => {
  vi.setSystemTime(new Date('2026-12-28T12:00:00+09:00'))
  const students = ['student-1', 'student-2'].map((id) => createSavedStudent({ id }))
  const { schedule } = form
  writeStoredList('lesson-log:groups', [createSavedGroup({ students, schedule })])
})

afterEach(() => void vi.useRealTimers())

describe('반 API', () => {
  it('폰에 저장된 반과 학생을 그대로 돌려준다', async () => {
    expect(await fetchGroups()).toEqual(getGroups())
  })

  it('반을 만들고, 이름이 같은 반은 만들지 않는다', async () => {
    const created = await createGroup({ ...form, name: '중2 기본반' })

    expect(getGroup(created.id)).toMatchObject({ name: '중2 기본반', place: 'night' })
    expect(created.students.map(({ id }) => id)).toEqual(form.studentIds)
    await expect(createGroup({ ...form, name: '중2 기본반' })).rejects.toThrow()
  })

  it('반에서 빼거나 반을 지운 학생도 등록된 채로 남는다', async () => {
    await updateGroup('group-1', { ...form, studentIds: ['student-1'] })
    expect(getGroup('group-1')?.students).toHaveLength(1)
    expect(await fetchStudents()).toHaveLength(2)

    await deleteGroup('group-1')
    expect(getGroup('group-1')).toBeUndefined()
    expect(await fetchStudents()).toHaveLength(2)
  })

  it('요일을 바꿔도 지난 수업은 그대로이고, 새 요일이 밀린 수업으로 생기지 않는다', async () => {
    await saveLessonEntry(MONDAY, createEntry('student-1', '일차함수'))
    await completeLesson(MONDAY)

    await updateGroup('group-1', { ...form, schedule: { ...form.schedule, days: ['thu'] } })

    expect(await getDates()).toEqual(['2026-12-21', '2026-12-31'])
  })

  it('지난 일지는 최근 수업부터 주고, 앞으로 할 수업은 넣지 않는다', async () => {
    const earlier = { ...MONDAY, classDate: '2026-12-14' }
    await saveLessonEntry(earlier, createEntry('student-1', '일차함수'))
    await completeLesson(earlier)

    const lessons = await fetchPastLessons('group-1')

    expect(lessons.map(({ classDate }) => classDate)).toEqual(['2026-12-21', '2026-12-14'])
  })
})

describe('학생 API', () => {
  it('등록한 학생은 반이 없어도 목록에 나온다', async () => {
    const created = await createStudent({ name: '박도윤', schoolLevel: 'elementary', grade: 6 })

    expect(created).toMatchObject({ semester: 'second', textbooks: [] })
    expect(await fetchStudents()).toContainEqual(created)
  })

  it('학생 정보를 바꾸면 다니는 반에도 바뀐다', async () => {
    const info = { name: '김민재', schoolLevel: 'middle', grade: 3, semester: 'first' } as const
    await updateStudent('student-1', info)

    expect(getGroup('group-1')?.students[0]).toMatchObject(info)
  })

  it('수업을 마치면 그날 숙제로 낸 책이 학생의 교재에 들어간다', async () => {
    const homework = [
      { id: 'b', kind: 'book' as const, title: '블랙라벨', startPage: 4, endPage: 6 },
    ]
    await saveLessonEntry(MONDAY, { ...createEntry('student-1', '일차함수'), homework })
    await completeLesson(MONDAY)

    expect(getGroup('group-1')?.students[0]?.textbooks).toEqual(['블랙라벨', '쎈'])
  })

  it('수업 기록에는 마친 수업만 최근부터 나온다', async () => {
    const later = { ...MONDAY, classDate: '2026-12-28' }
    for (const key of [MONDAY, later]) {
      await saveLessonEntry(key, {
        ...createEntry('student-1', '일차함수'),
        previousResult: 'done',
      })
    }
    await completeLesson(MONDAY)
    expect(await fetchStudentLessons('student-1')).toHaveLength(1)

    await completeLesson(later)
    expect(await fetchStudentLessons('student-1')).toMatchObject([
      { classDate: '2026-12-28', groupName: '중2', result: 'done' },
      { classDate: '2026-12-21' },
    ])
  })

  it('학생을 지우면 반에서도 빠지고, 반에 혼자 남은 학생은 지우지 않는다', async () => {
    await deleteStudent('student-1')

    expect((await fetchStudents()).map(({ id }) => id)).toEqual(['student-2'])
    expect(getGroup('group-1')?.students).toHaveLength(1)
    await expect(deleteStudent('student-2')).rejects.toThrow()
  })
})

describe('교재 API', () => {
  const homework = [{ id: 'b', kind: 'book' as const, title: '쎈 중2-1', startPage: 4, endPage: 6 }]
  const findBook = async () => {
    const book = (await fetchTextbooks()).find(({ name }) => name === '쎈 중2-1')
    if (!book) throw new Error('샘플 교재가 없다')
    return book
  }

  beforeEach(async () => {
    await saveLessonEntry(MONDAY, { ...createEntry('student-1', '일차함수'), homework })
    await completeLesson(MONDAY)
  })

  it('이름을 바꾸면 이미 낸 숙제와 학생의 교재 이름도 바뀐다', async () => {
    const { id, ...book } = await findBook()
    await updateTextbook(id, { ...book, name: '쎈 개정판' })

    const [lesson] = await fetchStudentLessons('student-1')
    expect(lesson?.homework[0]?.title).toBe('쎈 개정판')
    expect(getGroup('group-1')?.students[0]?.textbooks).toContain('쎈 개정판')
  })

  it('다른 교재와 같은 이름으로는 바꾸지 않는다', async () => {
    const { id, ...book } = await findBook()

    await expect(updateTextbook(id, { ...book, name: '최상위 초6-1' })).rejects.toThrow()
  })

  it('지우면 학생의 교재에서 빠지고, 이미 낸 숙제는 남는다', async () => {
    await deleteTextbook((await findBook()).id)

    const [lesson] = await fetchStudentLessons('student-1')
    expect(lesson?.homework[0]?.title).toBe('쎈 중2-1')
    expect(getGroup('group-1')?.students[0]?.textbooks).not.toContain('쎈 중2-1')
  })
})
