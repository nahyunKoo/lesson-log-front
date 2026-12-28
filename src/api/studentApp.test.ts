import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { writeStoredList } from '../storage/storedList'
import { createGroup, createStudent } from '../testFixtures'
import type { HomeworkItem, HomeworkResult } from '../types/lesson'
import { giveCoins } from './coins'
import { issueCodes, resetConnection } from './connections'
import { completeLesson, saveLessonEntry } from './lessons'
import {
  connectStudent,
  fetchStudentClasses,
  fetchStudentHistory,
  fetchStudentHome,
  isStudentConnected,
  saveHomeworkCheck,
} from './studentApp'
import { updateTextbook } from './textbooks'

const ME = 'student-1'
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

  it('반을 옮겨도 전에 다닌 반의 기록이 남아 코인과 맞는다', async () => {
    await finishLesson('2026-12-28', 'done')
    await connect()
    writeStoredList('lesson-log:groups', [
      createGroup({ students: [] }),
      createGroup({ id: 'group-2', name: '중2 심화' }),
    ])

    const { coins, homework } = await fetchStudentHistory()
    expect(homework).toMatchObject([{ groupName: '중2', coins: 30 }])
    expect(coins).toBe(30)
    expect((await fetchStudentHome()).lessons.map(({ groupId }) => groupId)).toEqual(['group-2'])
  })

  it('선생님이 교재 이름만 고치면 체크가 그대로다', async () => {
    const book = { name: '쎈', schoolLevel: 'middle' as const, grade: 2, units: [] }
    writeStoredList('lesson-log:textbooks', [{ id: 'book-1', ...book }])
    await finishLesson('2026-12-28', 'done')
    await connect()
    await saveHomeworkCheck('hw', true)
    await updateTextbook('book-1', { ...book, name: '쎈 중2-1' })

    expect((await fetchStudentHome()).lessons[0]?.homework[0]).toMatchObject({
      title: '쎈 중2-1',
      isChecked: true,
      isRangeChanged: false,
    })
  })

  it('연결이 막힌 뒤의 체크는 버리지 않고 실패로 알린다', async () => {
    await finishLesson('2026-12-28', 'done')
    await connect()
    await resetConnection(ME)

    await expect(saveHomeworkCheck('hw', true)).rejects.toThrow()
    expect(isStudentConnected()).toBe(false)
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
