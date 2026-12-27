import { describe, expect, it } from 'vitest'

import { createStudent } from '../testFixtures'
import { formatStudentSummary } from './formatStudentSummary'
import { createDraftStudent } from './groupForm'

describe('formatStudentSummary', () => {
  it('학년, 학기, 교재를 한 줄로 보여준다', () => {
    expect(formatStudentSummary(createStudent({ textbooks: ['쎈', 'RPM'] }))).toBe(
      '중학교 2학년 · 2학기 · 쎈, RPM',
    )
  })

  it('아무것도 고르지 않았으면 입력이 필요하다고 알린다', () => {
    expect(formatStudentSummary(createDraftStudent())).toBe('정보 입력 필요')
  })
})
