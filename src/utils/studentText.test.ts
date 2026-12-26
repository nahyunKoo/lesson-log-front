import { describe, expect, it } from 'vitest'

import { createGroup, createJournal, createStudent } from '../testFixtures'
import { formatStudentNames } from './formatStudentNames'
import { formatStudentSummary } from './formatStudentSummary'
import { createDraftStudent } from './groupForm'
import { getJournalStudentNames } from './journalDisplay'
import { createEntry } from './lessonEntry'

const students = ['김민준', '이서연', '박도윤'].map((name) => createStudent({ id: name, name }))

describe('formatStudentNames', () => {
  it('두 명까지는 이름을 모두 보여준다', () => {
    expect(formatStudentNames(students.slice(0, 2))).toBe('김민준 · 이서연')
  })

  it('세 명부터는 나머지를 숫자로 줄인다', () => {
    expect(formatStudentNames(students)).toBe('김민준 · 이서연 외 1명')
  })
})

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

describe('getJournalStudentNames', () => {
  const group = createGroup({ students })

  it('일지에 적힌 학생만 보여준다', () => {
    const journal = createJournal({ entries: [createEntry('이서연')] })

    expect(getJournalStudentNames(journal, group)).toBe('이서연')
  })

  it('학생별 기록이 없는 예전 일지는 반 전체를 보여준다', () => {
    expect(getJournalStudentNames(createJournal(), group)).toBe('김민준, 이서연, 박도윤')
  })
})
