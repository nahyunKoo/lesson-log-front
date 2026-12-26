import { describe, expect, it } from 'vitest'

import { createGroup, createJournal } from '../testFixtures'
import {
  countJournalsInWeekOf,
  getJournalsOn,
  getRecentJournalItems,
  getUnwrittenGroupsOn,
} from './journalList'

const MONDAY = new Date(2026, 11, 28)
const TUESDAY = new Date(2026, 11, 29)
const group = createGroup()
const writtenNextDay = createJournal({ createdAt: '2026-12-29T10:00:00+09:00' })

describe('getJournalsOn', () => {
  it('다음 날 쓴 일지도 수업한 날에 나온다', () => {
    expect(getJournalsOn(MONDAY, [writtenNextDay])).toEqual([writtenNextDay])
    expect(getJournalsOn(TUESDAY, [writtenNextDay])).toEqual([])
  })
})

describe('getUnwrittenGroupsOn', () => {
  it('수업이 있는데 일지가 없는 반만 고른다', () => {
    const other = createGroup({ id: 'group-2' })
    const tuesdayGroup = createGroup({
      id: 'group-3',
      schedule: { days: ['tue'], startTime: '19:00', endTime: '20:30' },
    })

    expect(getUnwrittenGroupsOn(MONDAY, [group, other, tuesdayGroup], [writtenNextDay])).toEqual([
      other,
    ])
  })
})

describe('countJournalsInWeekOf', () => {
  it('일요일 수업을 다음 주에 써도 수업한 주로 센다', () => {
    const sunday = createJournal({
      classDate: '2026-12-27',
      createdAt: '2026-12-28T10:00:00+09:00',
    })

    expect(countJournalsInWeekOf(MONDAY, [sunday])).toBe(0)
    expect(countJournalsInWeekOf(new Date(2026, 11, 27), [sunday])).toBe(1)
  })
})

describe('getRecentJournalItems', () => {
  const lastMonday = createJournal({ id: 'last', classDate: '2026-12-21' })

  it('쓴 일지와 놓친 수업을 섞어 최근 것부터 세 개 보여준다', () => {
    const items = getRecentJournalItems([group], [lastMonday], MONDAY, MONDAY)

    expect(items.map(({ kind, date }) => [kind, date.getDate()])).toEqual([
      ['written', 21],
      ['missed', 14],
      ['missed', 7],
    ])
  })

  it('위에서 이미 보고 있는 날은 뺀다', () => {
    const items = getRecentJournalItems([group], [lastMonday], MONDAY, new Date(2026, 11, 21))

    expect(items.map(({ date }) => date.getDate())).toEqual([14, 7])
  })
})
