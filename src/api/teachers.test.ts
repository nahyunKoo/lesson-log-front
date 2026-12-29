import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { getGroup } from '../storage/groupStorage'
import { writeStoredList } from '../storage/storedList'
import { createGroup, createStudent } from '../testFixtures'
import { fetchGroups, updateGroup } from './groups'
import { fetchLessons } from './lessons'
import { fetchMe, findCodeOwner, logIn, logOut, startAccount } from './session'
import { fetchStudents } from './students'
import { fetchTeachers, inviteTeacher, issueTeacherCode, removeTeacher } from './teachers'

const ACCOUNT = { loginId: 'minji', password: 'password' }

const invite = async () => {
  const teacher = await inviteTeacher({ name: '강민지', role: 'member' })
  return { ...teacher, code: await issueTeacherCode(teacher.id) }
}

beforeEach(() => {
  vi.setSystemTime(new Date('2026-12-28T12:00:00+09:00'))
  writeStoredList('lesson-log:groups', [
    createGroup({ id: 'mine', teacherId: 'teacher-1' }),
    createGroup({
      id: 'hers',
      name: '중3',
      teacherId: 'teacher-2',
      students: [createStudent({ id: 'student-2', name: '이서연' })],
    }),
  ])
})

afterEach(() => void vi.useRealTimers())

describe('로그인', () => {
  it('로그아웃하면 다시 로그인할 때까지 반을 볼 수 없다', async () => {
    await logOut()

    expect(await fetchMe()).toBeNull()
    await expect(fetchGroups()).rejects.toThrow()
    expect(await logIn({ loginId: 'nobody', password: 'password' })).toBe(false)
    expect(await logIn({ loginId: 'jiwoo', password: 'password' })).toBe(true)
    expect(await fetchMe()).toMatchObject({ name: '한지우', role: 'admin' })
  })

  it('맡은 반만 보는 선생님에게는 자기 반의 수업과 학생만 준다', async () => {
    await logIn({ loginId: 'seoyeon', password: 'password' })

    expect((await fetchGroups()).map(({ id }) => id)).toEqual(['hers'])
    expect((await fetchStudents()).map(({ id }) => id)).toEqual(['student-2'])
    expect((await fetchTeachers()).map(({ name }) => name)).toEqual(['문서연'])
    const lessons = await fetchLessons({ from: '2026-12-28', to: '2027-01-03' })
    expect(new Set(lessons.map(({ groupId }) => groupId))).toEqual(new Set(['hers']))
    await expect(inviteTeacher({ name: '강민지', role: 'admin' })).rejects.toThrow()
  })
})

describe('선생님 초대', () => {
  it('코드를 넣고 아이디를 정하면 로그인되고, 코드는 다시 쓸 수 없다', async () => {
    const { code } = await invite()
    expect(code).toMatch(/^[A-HJ-NP-Z2-9]{6}$/)
    expect(await findCodeOwner(code)).toBe('강민지')

    expect(await startAccount({ ...ACCOUNT, code, loginId: 'jiwoo' })).toBe(false)
    expect(await startAccount({ ...ACCOUNT, code })).toBe(true)
    expect(await fetchMe()).toMatchObject({ name: '강민지', role: 'member' })
    expect(await findCodeOwner(code)).toBeNull()
  })

  it('쓰지 않은 코드는 그대로 다시 보여 주고, 7일이 지나면 새로 만든다', async () => {
    const { id, code } = await invite()
    expect(await issueTeacherCode(id)).toBe(code)

    vi.setSystemTime(new Date('2027-01-05T12:00:00+09:00'))
    expect(await findCodeOwner(code)).toBeNull()
    expect(await issueTeacherCode(id)).not.toBe(code)
  })

  it('비밀번호 재설정 코드를 만들어도 새로 정하기 전에는 예전처럼 로그인된다', async () => {
    const code = await issueTeacherCode('teacher-2')
    expect(await logIn({ loginId: 'seoyeon', password: 'password' })).toBe(true)

    expect(await startAccount({ ...ACCOUNT, code, loginId: 'seoyeon' })).toBe(true)
  })

  it('맡은 반이 있으면 내보내지 못하고, 담당을 바꾸면 내보낼 수 있다', async () => {
    await expect(removeTeacher('teacher-2')).rejects.toThrow()

    const schedule = { days: ['mon' as const], startTime: '19:00', endTime: '20:30' }
    const studentIds = ['student-2']
    await updateGroup('hers', {
      name: '중3',
      place: 'night',
      teacherId: 'teacher-1',
      schedule,
      coinsPerWeek: 60,
      studentIds,
    })
    await removeTeacher('teacher-2')

    expect(getGroup('hers')?.teacherId).toBe('teacher-1')
    expect((await fetchTeachers()).map(({ id }) => id)).not.toContain('teacher-2')
  })
})
