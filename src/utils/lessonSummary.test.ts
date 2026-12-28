import { describe, expect, it } from 'vitest'

import { createLessonSummary } from '../testFixtures'
import { getLessonPath } from './lessonPath'
import { getStatusLabel, getTimingLabel, isOverdue, pickCurrentLesson } from './lessonSummary'

const at = (time: string) => new Date(`2026-12-28T${time}:00`)

describe('getStatusLabel', () => {
  it('시간에 따라 수업 전, 수업 중, 안 씀으로 바뀐다', () => {
    const lesson = createLessonSummary()

    expect(getStatusLabel(lesson, at('18:59'))).toBe('수업 전')
    expect(getStatusLabel(lesson, at('19:00'))).toBe('수업 중')
    expect(getStatusLabel(lesson, at('20:30'))).toBe('안 씀')
  })

  it('날짜가 지나도 안 썼으면 며칠 밀렸는지 알려 준다', () => {
    expect(getStatusLabel(createLessonSummary({ classDate: '2026-12-25' }), at('09:00'))).toBe(
      '3일 밀림',
    )
  })

  it('휴강한 수업은 날짜가 지나도 밀리지 않는다', () => {
    const lesson = createLessonSummary({ classDate: '2026-12-25', isOff: true })

    expect(getStatusLabel(lesson, at('09:00'))).toBe('휴강')
    expect(isOverdue(lesson, at('09:00'))).toBe(false)
  })

  it('일지가 있으면 날짜가 지나도 다 쓴 것이다', () => {
    const lesson = createLessonSummary({ classDate: '2026-12-25', journalId: 'journal-1' })

    expect(getStatusLabel(lesson, at('09:00'))).toBe('다 씀')
  })
})

describe('getTimingLabel', () => {
  it('수업 시간과 쓴 정도로 지금 볼 수업인지 알려 준다', () => {
    const lesson = createLessonSummary()
    const student = { id: 's', name: '김민준', result: null, isSaved: true }

    expect(getTimingLabel(lesson, at('18:59'))).toBe('다음 수업')
    expect(getTimingLabel(lesson, at('19:40'))).toBe('지금 수업')
    expect(getTimingLabel(lesson, at('20:30'))).toBe('안 쓴 수업')
    expect(getTimingLabel({ ...lesson, students: [student] }, at('20:30'))).toBe('덜 쓴 수업')
    expect(getTimingLabel({ ...lesson, journalId: 'j' }, at('19:40'))).toBe('끝난 수업')
  })
})

describe('getLessonPath', () => {
  it('수정하다 만 일지는 옛 일지가 아니라 쓰던 화면으로 간다', () => {
    const lesson = createLessonSummary({ journalId: 'journal-1' })
    const edited = { ...lesson, hasUnfinishedChanges: true }

    expect(getLessonPath(lesson)).toBe('/journal/journal-1')
    expect(getLessonPath(edited)).toBe('/write/group-1?date=2026-12-28')
    expect(getStatusLabel(edited, at('09:00'))).toBe('수정 중')
  })
})

describe('pickCurrentLesson', () => {
  const early = createLessonSummary({ groupId: 'early', startTime: '17:00', endTime: '18:30' })
  const late = createLessonSummary({ groupId: 'late' })

  it('앞 수업을 안 썼어도 지금 하는 수업을 먼저 고른다', () => {
    expect(pickCurrentLesson([early, late], at('19:10'))?.groupId).toBe('late')
  })

  it('수업 중이 아니면 아직 안 쓴 첫 수업을 고른다', () => {
    const written = { ...early, journalId: 'journal-1' }

    expect(pickCurrentLesson([written, late], at('18:50'))?.groupId).toBe('late')
  })
})
