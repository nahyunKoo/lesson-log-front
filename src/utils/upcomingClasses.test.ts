import { describe, expect, it } from 'vitest'

import { createGroup } from '../testFixtures'
import type { Weekday } from '../types/group'
import { getUpcomingClasses } from './upcomingClasses'

function groupOn(...days: Weekday[]) {
  return createGroup({ id: days.join(), schedule: { days, startTime: '19:00', endTime: '20:30' } })
}

function getCaptions(today: Weekday, ...groups: ReturnType<typeof groupOn>[]) {
  return getUpcomingClasses(groups, today).map(({ caption }) => caption)
}

describe('getUpcomingClasses', () => {
  it('가까운 수업부터 보여준다', () => {
    expect(getCaptions('tue', groupOn('mon'), groupOn('fri'), groupOn('wed'))).toEqual([
      '내일 19:00',
      '금 19:00',
      '월 19:00',
    ])
  })

  it('수업이 여러 번이면 다음 수업과 전체 요일을 함께 보여준다', () => {
    expect(getCaptions('tue', groupOn('fri', 'mon'))).toEqual(['금 19:00 · 월·금'])
  })

  it('오늘 수업이 있거나 시간표가 없는 반은 뺀다', () => {
    expect(getCaptions('mon', groupOn('mon'), createGroup({ schedule: undefined }))).toEqual([])
  })

  it('시간만 있고 요일이 없으면 요일 미정으로 맨 뒤에 보여준다', () => {
    expect(getCaptions('tue', groupOn(), groupOn('mon'))).toEqual(['월 19:00', '요일 미정 19:00'])
  })
})
