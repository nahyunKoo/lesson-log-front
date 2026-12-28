import { describe, expect, it } from 'vitest'

import { getDaysLeftText } from './studentHomework'

describe('다음 수업까지 남은 날', () => {
  it('자정이 지나도 음수로 보이지 않는다', () => {
    const now = new Date('2026-12-29T00:10:00+09:00')

    expect(getDaysLeftText('2026-12-28', now)).toBe('지난 수업')
    expect(getDaysLeftText('2026-12-29', now)).toBe('오늘 수업')
    expect(getDaysLeftText('2026-12-30', now)).toBe('다음 수업까지 1일')
    expect(getDaysLeftText(null, now)).toBe('다음 수업이 아직 없어요')
  })
})
