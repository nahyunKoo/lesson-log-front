import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { getJournals } from '../storage/journalStorage'
import { writeStoredList } from '../storage/storedList'
import { createGroup, createStudent } from '../testFixtures'
import type { HomeworkItem, HomeworkResult } from '../types/lesson'
import { cancelCoinGifts, giveCoins } from './coins'
import { issueCodes, resetConnection } from './connections'
import { completeLesson, saveLessonEntry } from './lessons'
import {
  buyItems,
  connectStudent,
  fetchStudentClasses,
  fetchStudentHistory,
  fetchStudentHome,
  fetchStudentShop,
  isStudentConnected,
  saveHomeworkCheck,
  saveStudentLook,
  startWithLook,
} from './studentApp'

const ME = 'student-1'
const FIRST_LOOK = { shape: 'cat', color: '#ffc02b', hat: 'beanie', place: 'meadow' } as const
const BOOK: HomeworkItem = { id: 'hw', kind: 'book', title: '쎈', startPage: 84, endPage: 87 }

async function connect() {
  const { code } = await resetConnection(ME)
  expect(await connectStudent(code)).toBe('connected')
  return code
}

async function finishLesson(classDate: string, previousResult: HomeworkResult, homework = [BOOK]) {
  const key = { groupId: 'group-1', classDate }
  await saveLessonEntry(key, {
    studentId: ME,
    previousResult,
    progress: '일차함수',
    homework,
    memo: '선생님만 보는 메모',
  })
  await completeLesson(key)
}

beforeEach(() => {
  vi.setSystemTime(new Date('2026-12-28T21:00:00+09:00'))
  writeStoredList('lesson-log:journals', [])
  const students = [createStudent(), createStudent({ id: 'student-2', name: '이서연' })]
  writeStoredList('lesson-log:groups', [createGroup({ students })])
})

afterEach(() => void vi.useRealTimers())

describe('학생 연결', () => {
  it('틀린 코드로는 들어올 수 없고, 맞는 코드도 한 번만 쓴다', async () => {
    expect(await connectStudent('000000')).toBe('wrong-code')
    const code = await connect()
    expect(await connectStudent(code)).toBe('wrong-code')
    expect(await issueCodes([ME])).toEqual([])
  })

  it('선생님이 코드를 재설정하면 예전 폰은 바로 막힌다', async () => {
    await connect()
    await fetchStudentHome()
    await resetConnection(ME)

    await expect(fetchStudentHome()).rejects.toThrow()
    expect(isStudentConnected()).toBe(false)
  })
})

describe('학생 숙제', () => {
  it('마지막으로 받은 숙제와 다음 수업을 보여 주고, 메모는 보내지 않는다', async () => {
    await finishLesson('2026-12-28', 'done')
    await connect()

    const home = await fetchStudentHome()
    expect(home.lessons[0]).toMatchObject({ nextClassDate: '2026-12-30', homework: [BOOK] })
    expect(home.look).toBeNull()
    const responses = [home, await fetchStudentHistory(), await fetchStudentClasses()]
    expect(JSON.stringify(responses)).not.toContain('메모')
  })

  it('체크한 뒤 범위가 바뀌면 체크를 풀고 알려 준다', async () => {
    await finishLesson('2026-12-28', 'done')
    await connect()
    await saveHomeworkCheck('hw', true)
    expect((await fetchStudentHome()).lessons[0]?.homework[0]?.isChecked).toBe(true)

    await finishLesson('2026-12-28', 'done', [{ ...BOOK, endPage: 90 }])
    expect((await fetchStudentHome()).lessons[0]?.homework[0]).toMatchObject({
      isChecked: false,
      isRangeChanged: true,
    })
  })

  it('결석은 0코인이 아니라 보류이고, 선생님이 준 코인도 내역에 나온다', async () => {
    await finishLesson('2026-12-23', 'absent')
    await finishLesson('2026-12-28', 'done')
    await giveCoins({ studentIds: [ME], amount: 15, reason: '발표를 잘했어요' })
    await connect()

    const { coins, gifts, homework } = await fetchStudentHistory()
    expect(homework.map((past) => [past.result, past.coins])).toEqual([
      ['done', 30],
      ['absent', null],
    ])
    expect(gifts).toMatchObject([{ reason: '발표를 잘했어요', coins: 15 }])
    expect(coins).toBe(45)
  })

  it('친구는 이름과 모습만 보인다', async () => {
    await connect()
    const [myClass] = await fetchStudentClasses()

    expect(myClass?.students).toEqual([
      { id: ME, name: '김민준', isMe: true },
      { id: 'student-2', name: '이서연', isMe: false },
    ])
  })
})

describe('상점', () => {
  beforeEach(async () => {
    await giveCoins({ studentIds: [ME], amount: 100, reason: '연습' })
    await connect()
    await startWithLook(FIRST_LOOK)
  })

  it('산 것은 바로 입고, 두 번 사도 코인은 한 번만 빠진다', async () => {
    const purchase = {
      itemIds: ['sunglasses'],
      look: { ...FIRST_LOOK, glasses: 'sunglasses' as const },
    }
    expect((await buyItems(purchase)).coins).toBe(40)
    expect((await buyItems(purchase)).coins).toBe(40)
    expect((await fetchStudentHome()).look).toEqual(purchase.look)
    expect((await fetchStudentClasses())[0]?.students[0]?.look?.glasses).toBe('sunglasses')
  })

  it('코인이 모자라면 아무것도 바뀌지 않는다', async () => {
    const look = { ...FIRST_LOOK, hat: 'crown' as const }
    await expect(buyItems({ itemIds: ['crown'], look })).rejects.toThrow()

    const shop = await fetchStudentShop()
    expect(shop.coins).toBe(100)
    expect(shop.look).toEqual(FIRST_LOOK)
  })

  it('사지 않은 것은 입을 수 없다', async () => {
    await saveStudentLook({ ...FIRST_LOOK, outfit: 'bee' })
    expect((await fetchStudentShop()).look).toEqual(FIRST_LOOK)
  })

  it('이미 쓴 코인은 선생님이 취소할 수 없다', async () => {
    const [giftId = ''] = await giveCoins({ studentIds: [ME], amount: 5, reason: '덤' })
    await buyItems({
      itemIds: ['sunglasses'],
      look: { ...FIRST_LOOK, glasses: 'sunglasses' },
    })
    await cancelCoinGifts([giftId])
    const { gifts } = await fetchStudentHistory()

    await expect(cancelCoinGifts(gifts.map(({ id }) => id))).rejects.toThrow()
    expect(getJournals()).toEqual([])
  })
})
