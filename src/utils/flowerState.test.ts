import { describe, expect, it } from 'vitest'

import type { Group } from '../types/group'
import type { Journal } from '../types/journal'
import { countRemainingJournals, getFlowerState } from './flowerState'

const MONDAY = new Date(2026, 11, 28)

const group: Group = {
  id: 'group-1',
  name: '중2',
  students: [],
  schedule: { days: ['mon'], startTime: '19:00', endTime: '20:30' },
}

function journalOn(classDate: string, createdAt: string): Journal {
  return {
    id: classDate,
    createdAt,
    updatedAt: createdAt,
    groupId: group.id,
    groupName: group.name,
    title: '',
    content: '',
    entries: [],
    note: '',
    classDate,
  }
}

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
    const writtenNextDay = journalOn('2026-12-28', '2026-12-29T10:00:00+09:00')

    expect(getFlowerState(group, MONDAY, new Date(2026, 11, 29, 11), [writtenNextDay])).toBe(
      'bloom',
    )
  })
})

describe('countRemainingJournals', () => {
  it('최근 3주 안에 끝난 수업 중 일지가 없는 날만 센다', () => {
    const written = journalOn('2026-12-21', '2026-12-21T21:00:00+09:00')

    expect(countRemainingJournals([group], [written], MONDAY, mondayAt(21))).toBe(3)
  })
})
