import { describe, expect, it } from 'vitest'

import {
  getDatesBetween,
  getDaysBetween,
  getMonthDays,
  parseDateParam,
  toDateParam,
} from './weekRange'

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

describe('getMonthDays', () => {
  it('윤년 2월은 29일까지 있다', () => {
    const days = getMonthDays(new Date(2028, 1, 10))

    expect(days).toHaveLength(29)
    expect(days[0] && toDateParam(days[0])).toBe('2028-02-01')
  })
})

describe('getDatesBetween', () => {
  it('해가 바뀌어도 첫날과 마지막 날을 모두 넣는다', () => {
    expect(getDatesBetween('2026-12-31', '2027-01-01').map(toDateParam)).toEqual([
      '2026-12-31',
      '2027-01-01',
    ])
  })
})

describe('getDaysBetween', () => {
  it('시각과 상관없이 날짜 차이만 센다', () => {
    expect(getDaysBetween('2026-12-25', new Date(2026, 11, 28, 23, 50))).toBe(3)
  })
})
