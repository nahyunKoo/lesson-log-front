import { describe, expect, it } from 'vitest'

import { createLessonSummary } from '../testFixtures'
import { findClash, formatLength, getLengthOptions, suggestStart, toTime } from './extraLesson'

const evening = createLessonSummary({ startTime: '19:00', endTime: '20:30' })

describe('보강 시간', () => {
  it('다른 수업과 겹치면 그 수업을 알려 주고, 딱 붙은 수업은 겹치지 않는다', () => {
    expect(findClash([evening], { start: 20 * 60, length: 60 })).toBe(evening)
    expect(findClash([evening], { start: 20 * 60 + 30, length: 60 })).toBeUndefined()
  })

  it('평소 시간이 겹치면 가장 가까운 빈 시간을 고른다', () => {
    expect(toTime(suggestStart([evening], 19 * 60 + 30, 90))).toBe('20:30')
    expect(toTime(suggestStart([], 19 * 60 + 30, 90))).toBe('19:30')
  })

  it('자정을 넘기는 길이는 고를 수 없다', () => {
    expect(getLengthOptions(22 * 60, 90)).toEqual([60, 90])
    expect(formatLength(90)).toBe('1시간 30분')
  })
})
