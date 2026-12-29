import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { getCoinGifts } from '../storage/coinGiftStorage'
import { writeStoredList } from '../storage/storedList'
import {
  createGroup as createSavedGroup,
  createStudent as createSavedStudent,
} from '../testFixtures'
import type { GroupForm } from '../types/group'
import type { HomeworkResult } from '../types/lesson'
import { createEntry } from '../utils/lessonEntry'
import { cancelCoinGifts, fetchCoins, giveCoins } from './coins'
import { issueCodes, resetConnection } from './connections'
import { deleteGroup, fetchGroups, updateGroup } from './groups'
import { completeLesson, saveLessonEntry } from './lessons'
import { createStudent, deleteStudent, fetchStudents } from './students'

const MONDAY = { groupId: 'group-1', classDate: '2026-12-21' }
const NEW_STUDENT = { name: '박도윤', schoolLevel: 'middle', grade: 1 } as const

const FORM: GroupForm = {
  name: '중2',
  place: 'meadow',
  teacherId: 'teacher-1',
  schedule: { days: ['mon', 'wed'], startTime: '19:00', endTime: '20:30' },
  coinsPerWeek: 60,
  studentIds: ['student-1', 'student-2'],
}

const findStudent = async (id: string) => (await fetchStudents()).find((item) => item.id === id)

async function finishLesson(previousResult: HomeworkResult, key = MONDAY) {
  await saveLessonEntry(key, { ...createEntry('student-1', '일차함수'), previousResult })
  await completeLesson(key)
}

beforeEach(() => {
  vi.setSystemTime(new Date('2026-12-28T12:00:00+09:00'))
  const students = ['student-1', 'student-2'].map((id) => createSavedStudent({ id }))
  writeStoredList('lesson-log:groups', [createSavedGroup({ students })])
})

afterEach(() => void vi.useRealTimers())

describe('숙제 코인', () => {
  it('주 2회 반에서 다 하면 30개이고, 다시 마쳐도 한 번만 들어간다', async () => {
    await finishLesson('done')
    await completeLesson(MONDAY)

    expect(await fetchCoins('student-1')).toMatchObject([
      { date: '2026-12-21', reason: '숙제 다 함', groupName: '중2', amount: 30, isGift: false },
    ])
    expect((await findStudent('student-1'))?.coins).toBe(30)
  })

  it('안 했거나 결석이면 내역에 없다', async () => {
    await finishLesson('absent')

    expect(await fetchCoins('student-1')).toEqual([])
  })

  it('시간표를 바꿔도 이미 받은 코인은 그대로다', async () => {
    await finishLesson('done')
    const schedule = { days: ['thu' as const], startTime: '19:00', endTime: '20:30' }
    await updateGroup('group-1', { ...FORM, schedule })

    expect((await findStudent('student-1'))?.coins).toBe(30)
    await deleteGroup('group-1')
    expect(await fetchCoins('student-1')).toHaveLength(1)
  })
})

describe('반마다 정하는 일주일 코인', () => {
  const WEDNESDAY = { ...MONDAY, classDate: '2026-12-23' }
  const getAmounts = async () => (await fetchCoins('student-1')).map(({ amount }) => amount)

  it('바꾼 뒤에 마친 수업부터 바뀌고, 반을 지워도 받은 코인은 그대로다', async () => {
    await finishLesson('done')
    await updateGroup('group-1', { ...FORM, coinsPerWeek: 100 })
    await finishLesson('done', WEDNESDAY)
    expect(await getAmounts()).toEqual([50, 30])

    await completeLesson(MONDAY)
    await deleteGroup('group-1')
    expect(await getAmounts()).toEqual([50, 30])
  })

  it('예전에 저장한 반은 60개로 읽는다', async () => {
    const old = { id: 'group-1', name: '중2', teacherId: 'teacher-1', students: [] }
    writeStoredList('lesson-log:groups', [old])

    expect((await fetchGroups())[0]?.coinsPerWeek).toBe(60)
  })
})

describe('선생님이 주는 코인', () => {
  it('고른 학생에게만 들어가고, 취소하면 없어진다', async () => {
    const ids = await giveCoins({ studentIds: ['student-1'], amount: 15, reason: '발표' })
    expect((await findStudent('student-1'))?.coins).toBe(15)
    expect((await findStudent('student-2'))?.coins).toBe(0)

    await cancelCoinGifts(ids)
    expect(await fetchCoins('student-1')).toEqual([])
  })
})

describe('학생 연결', () => {
  it('등록한 순서대로 아이디를 주고, 새로 등록한 학생은 연결 전이다', async () => {
    const created = await createStudent(NEW_STUDENT)

    expect(created).toMatchObject({ number: '260003', isConnected: false, coins: 0 })
    expect(await findStudent('student-1')).toMatchObject({ number: '260001', isConnected: true })
  })

  it('연결 코드는 7일 동안 같고, 이미 연결한 학생의 코드는 주지 않는다', async () => {
    const { id } = await createStudent(NEW_STUDENT)
    const [first, ...others] = await issueCodes([id, 'student-1'])
    expect(first?.code).toMatch(/^\d{6}$/)
    expect(others).toEqual([])
    expect(await issueCodes([id])).toEqual([first])

    vi.setSystemTime(new Date('2027-01-05T12:00:00+09:00'))
    expect(await issueCodes([id])).not.toEqual([first])
  })

  it('재발급하면 연결이 끊기고, 아이디와 코인은 남는다', async () => {
    await giveCoins({ studentIds: ['student-1'], amount: 10, reason: '발표' })
    const { code } = await resetConnection('student-1')

    expect(code).toMatch(/^\d{6}$/)
    expect(await findStudent('student-1')).toMatchObject({
      number: '260001',
      isConnected: false,
      coins: 10,
    })
  })

  it('학생을 지우면 준 코인도 지운다', async () => {
    await giveCoins({ studentIds: ['student-1'], amount: 10, reason: '발표' })
    await deleteStudent('student-1')

    expect(getCoinGifts()).toEqual([])
  })
})
