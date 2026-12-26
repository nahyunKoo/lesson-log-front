import { describe, expect, it } from 'vitest'

import type { GroupSchedule } from '../types/group'
import { formatClassTimeStatus } from './classTimeStatus'

const MONDAY = new Date(2026, 11, 28)
const schedule: GroupSchedule = { days: ['mon'], startTime: '19:00', endTime: '20:30' }

describe('formatClassTimeStatus', () => {
  it.each([
    [16, 30, '2시간 30분 뒤 시작'],
    [17, 0, '2시간 뒤 시작'],
    [18, 50, '10분 뒤 시작'],
    [19, 0, '수업 중'],
    [20, 29, '수업 중'],
  ])('%i시 %i분에는 "%s"이다', (hours, minutes, expected) => {
    const now = new Date(2026, 11, 28, hours, minutes)

    expect(formatClassTimeStatus(now, MONDAY, schedule)).toBe(expected)
  })
})
