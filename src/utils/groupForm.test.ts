import { describe, expect, it } from 'vitest'

import { createStudent } from '../testFixtures'
import {
  buildSchedule,
  createDraftStudent,
  isCompleteStudent,
  isTimeRangeInvalid,
} from './groupForm'

describe('isCompleteStudent', () => {
  it('모두 채운 학생만 저장할 수 있다', () => {
    expect(isCompleteStudent(createStudent())).toBe(true)
    expect(isCompleteStudent(createDraftStudent())).toBe(false)
  })

  it.each([{ name: '  ' }, { textbooks: [] }])('빠진 것이 있으면 저장할 수 없다: %o', (missing) => {
    expect(isCompleteStudent(createStudent(missing))).toBe(false)
  })
})

describe('isTimeRangeInvalid', () => {
  it('끝나는 시간이 시작과 같거나 빠르면 잘못된 시간이다', () => {
    expect(isTimeRangeInvalid('19:00', '19:00')).toBe(true)
    expect(isTimeRangeInvalid('19:00', '18:00')).toBe(true)
    expect(isTimeRangeInvalid('19:00', '20:00')).toBe(false)
  })

  it('아직 다 고르지 않은 시간은 잘못으로 보지 않는다', () => {
    expect(isTimeRangeInvalid('19:00', '')).toBe(false)
  })
})

describe('buildSchedule', () => {
  it('시간을 다 고르지 않으면 시간표를 만들지 않는다', () => {
    expect(buildSchedule(['mon'], { startTime: '19:00', endTime: '' })).toBeUndefined()
  })
})
