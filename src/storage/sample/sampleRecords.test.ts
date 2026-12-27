import { describe, expect, it } from 'vitest'

import { createSampleData } from './sampleRecords'

describe('createSampleData', () => {
  const { groups, journals, lessons } = createSampleData(new Date(2026, 11, 28, 19, 40))

  it('끝난 수업은 일지로, 하는 중인 수업은 쓰다 만 기록으로 만든다', () => {
    const today = journals.filter(({ classDate }) => classDate === '2026-12-28')

    expect(groups).toHaveLength(13)
    expect(today.map(({ groupName }) => groupName)).toEqual(['초6 선행', '중1 기본'])
    expect(lessons.map(({ groupId, entries }) => [groupId, entries.length])).toEqual([
      ['class-10', 5],
    ])
  })

  it('초5 사고력의 가장 최근 수업만 밀린 일지로 남긴다', () => {
    const dates = journals
      .filter(({ groupName }) => groupName === '초5 사고력')
      .map(({ classDate }) => classDate)

    expect(dates.at(-1)).toBe('2026-12-22')
  })

  it('숙제는 지난 수업에서 끝난 쪽부터 이어진다', () => {
    const pages = journals
      .filter(({ groupId }) => groupId === 'class-10')
      .map(({ entries }) => entries[0]?.homework[0]?.startPage)

    expect(pages.slice(-2)).toEqual([76, 80])
    expect(lessons[0]?.entries[0]?.homework[0]?.startPage).toBe(84)
  })
})
