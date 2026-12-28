import { describe, expect, it } from 'vitest'

import { getCalendar, HOME, readBack } from './backPath'

describe('readBack', () => {
  it('넘겨받은 화면으로 돌아가고, 없으면 기본 화면으로 간다', () => {
    const calendar = getCalendar('2026-12-28')

    expect(readBack({ back: calendar })).toEqual(calendar)
    expect(readBack(null)).toEqual(HOME)
    expect(readBack({ from: '/home' }, calendar)).toEqual(calendar)
  })
})
