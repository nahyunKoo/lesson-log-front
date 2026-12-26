import { describe, expect, it } from 'vitest'

import { getMonthGridDays, getWeekStart, parseDateParam, toDateParam } from './weekRange'

describe('toDateParam', () => {
  it('오전 9시 전에도 한국 날짜를 그대로 쓴다', () => {
    expect(toDateParam(new Date(2026, 11, 28, 0, 30))).toBe('2026-12-28')
  })
})

describe('parseDateParam', () => {
  it('날짜 형식이 아니면 null을 돌려준다', () => {
    expect(parseDateParam('2026-12')).toBeNull()
    expect(parseDateParam(null)).toBeNull()
  })

  it('toDateParam으로 만든 값을 같은 날로 되돌린다', () => {
    const parsed = parseDateParam('2027-01-04')

    expect(parsed && toDateParam(parsed)).toBe('2027-01-04')
  })
})

describe('getWeekStart', () => {
  it('일요일은 앞선 월요일이 시작인 주에 속한다', () => {
    expect(toDateParam(getWeekStart(new Date(2027, 0, 3)))).toBe('2026-12-28')
  })
})

describe('getMonthGridDays', () => {
  it('28일뿐인 달도 월요일부터 42일을 채운다', () => {
    const days = getMonthGridDays(2027, 1)

    expect(days).toHaveLength(42)
    expect(days[0]?.getDay()).toBe(1)
  })
})
