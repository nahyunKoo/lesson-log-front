import { describe, expect, it } from 'vitest'

import { createGroup, createJournal } from '../testFixtures'
import {
  countRemainingJournals,
  getClassesToday,
  getDayFlowerColors,
  getFlowerState,
  pickDefaultSelectedGroupId,
} from './flowerState'

const MONDAY = new Date(2026, 11, 28)

const group = createGroup()

function mondayAt(hours: number): Date {
  return new Date(2026, 11, 28, hours)
}

describe('getFlowerState', () => {
  it('수업이 끝나기 전에는 새싹이다', () => {
    expect(getFlowerState(group, MONDAY, mondayAt(20), [])).toBe('sprout')
  })

  it('수업이 끝났는데 일지가 없으면 봉오리다', () => {
    expect(getFlowerState(group, MONDAY, mondayAt(21), [])).toBe('bud')
  })

  it('다음 날 써도 수업한 날의 꽃이 핀다', () => {
    const writtenNextDay = createJournal({ createdAt: '2026-12-29T10:00:00+09:00' })

    expect(getFlowerState(group, MONDAY, new Date(2026, 11, 29, 11), [writtenNextDay])).toBe(
      'bloom',
    )
  })
})

describe('countRemainingJournals', () => {
  it('최근 3주 안에 끝난 수업 중 일지가 없는 날만 센다', () => {
    const written = createJournal({ classDate: '2026-12-21' })

    expect(countRemainingJournals([group], [written], MONDAY, mondayAt(21))).toBe(3)
  })
})

describe('getClassesToday', () => {
  it('오늘 수업만 시작 시간 순서로 보여준다', () => {
    const early = createGroup({
      id: 'early',
      schedule: { days: ['mon'], startTime: '17:00', endTime: '18:30' },
    })
    const tuesday = createGroup({
      id: 'tuesday',
      schedule: { days: ['tue'], startTime: '16:00', endTime: '17:00' },
    })
    const classes = getClassesToday([group, tuesday, early], [], mondayAt(19))

    expect(classes.map(({ group: { id }, state }) => [id, state])).toEqual([
      ['early', 'bud'],
      ['group-1', 'sprout'],
    ])
  })
})

describe('pickDefaultSelectedGroupId', () => {
  it('일지를 써야 하는 반을 먼저 고른다', () => {
    const waiting = createGroup({ id: 'waiting' })

    expect(
      pickDefaultSelectedGroupId([
        { group, state: 'sprout' },
        { group: waiting, state: 'bud' },
      ]),
    ).toBe('waiting')
  })
})

describe('getDayFlowerColors', () => {
  it('다음 날 쓴 일지의 꽃도 수업한 날에 핀다', () => {
    const writtenNextDay = createJournal({ createdAt: '2026-12-29T10:00:00+09:00' })
    const groups = [createGroup({ color: 'pink' })]

    expect(getDayFlowerColors(MONDAY, groups, [writtenNextDay])).toEqual(['pink'])
    expect(getDayFlowerColors(new Date(2026, 11, 29), groups, [writtenNextDay])).toEqual([])
  })
})
