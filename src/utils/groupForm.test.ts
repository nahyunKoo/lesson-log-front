import { describe, expect, it } from 'vitest'

import { createGroup } from '../testFixtures'
import {
  buildSchedule,
  createDraftFrom,
  createEmptyDraft,
  findMissingInfo,
  findScheduleClash,
  getDraftTime,
  isDraftChanged,
} from './groupForm'

const monday = new Date(2026, 11, 28)
const schedule = { days: ['mon' as const], startTime: '16:00', endTime: '17:30' }
const other = createGroup({ name: '초6 선행', schedule })

describe('신규 반', () => {
  it('고른 날의 요일과 비어 있는 시간으로 시작한다', () => {
    const draft = createEmptyDraft(1, monday, 'teacher-1')

    expect(draft).toMatchObject({ place: 'beach', days: ['mon'] })
    expect(getDraftTime(draft, [other])).toEqual({ start: 14 * 60 + 30, length: 90 })
    expect(getDraftTime(draft, [])).toEqual({ start: 16 * 60, length: 90 })
  })

  it('이름과 요일이 없거나 같은 이름의 반이 있으면 알려 준다', () => {
    const draft = createEmptyDraft(0, monday, 'teacher-1')

    expect(findMissingInfo(draft, [])).toBe('반 이름을 써 주세요')
    expect(findMissingInfo({ ...draft, name: ' 초6 선행 ' }, [other])).toBe(
      '같은 이름의 반이 있어요',
    )
    expect(findMissingInfo({ ...draft, name: '중1', days: [] }, [])).toBe('요일을 골라 주세요')
    expect(findMissingInfo({ ...draft, name: '중1' }, [other])).toBeNull()
  })

  it('다른 반과 겹치는 요일을 알려 준다', () => {
    const clashing = {
      days: ['tue' as const, 'mon' as const],
      startTime: '17:00',
      endTime: '18:00',
    }

    expect(findScheduleClash(clashing, [other])).toBe('월요일 초6 선행')
    expect(findScheduleClash({ ...clashing, days: ['tue'] }, [other])).toBeUndefined()
  })
})

describe('반 수정', () => {
  it('요일 순서만 달라진 것은 바꾼 것으로 보지 않는다', () => {
    const draft = createDraftFrom(createGroup())

    expect(isDraftChanged(draft, { ...draft, days: ['wed', 'mon'] })).toBe(false)
    expect(isDraftChanged(draft, { ...draft, place: 'night' })).toBe(true)
  })

  it('고른 시작 시간과 길이로 시간표를 만든다', () => {
    const { days } = createDraftFrom(createGroup())

    expect(buildSchedule(days, { start: 10 * 60, length: 120 })).toEqual({
      days: ['mon', 'wed'],
      startTime: '10:00',
      endTime: '12:00',
    })
  })
})
