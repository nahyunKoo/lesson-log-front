import { describe, expect, it } from 'vitest'

import type { GroupSchedule } from '../types/group'
import { formatSchedule, getTimeOn } from './formatSchedule'
import { buildSchedule } from './groupForm'

const saturday = { startTime: '10:00', endTime: '11:30' }
const schedule: GroupSchedule = {
  days: ['sat', 'tue'],
  startTime: '16:00',
  endTime: '17:30',
  timesByDay: { sat: saturday },
}

describe('요일마다 다른 수업 시간', () => {
  it('따로 정한 요일은 그 시간을, 나머지는 기본 시간을 쓴다', () => {
    expect(getTimeOn(schedule, 'sat')).toEqual(saturday)
    expect(getTimeOn(schedule, 'tue')).toEqual({ startTime: '16:00', endTime: '17:30' })
    expect(getTimeOn(schedule, 'mon')).toBeNull()
  })

  it('시간이 같은 요일끼리 묶어 보여준다', () => {
    expect(formatSchedule(schedule)).toBe('화 16:00, 토 10:00')
    expect(formatSchedule({ ...schedule, days: ['mon', 'wed'] })).toBe('월 수 16:00')
    expect(formatSchedule(undefined)).toBe('시간 미정')
  })

  it('반을 수정할 때 시간을 그대로 두면 요일별 시간도 남는다', () => {
    const { days } = schedule

    expect(buildSchedule(days, { startTime: '16:00', endTime: '17:30' }, schedule)).toEqual(
      schedule,
    )
    expect(buildSchedule(days, { startTime: '17:00', endTime: '18:30' }, schedule)).toEqual({
      days,
      startTime: '17:00',
      endTime: '18:30',
    })
  })
})
