import { describe, expect, it } from 'vitest'

import { createGroup, createStudent } from '../testFixtures'
import { formatGrade, getCommonGrade, parseGrade } from './studentGrade'
import { formatGroupNames, listStudentSections } from './studentList'

const older = createStudent({ id: 'older', name: '이서연', grade: 3 })
const younger = createStudent({ id: 'younger', name: '박도윤', schoolLevel: 'elementary' })
const member = createStudent({ id: 'member', name: '이하준', grade: 3 })
const students = [older, younger, member]

describe('listStudentSections', () => {
  it('이 반 학생을 맨 위에 두고, 나머지는 학년 순서로 묶는다', () => {
    const sections = listStudentSections(students, { query: '', grade: '', memberIds: ['member'] })

    expect(sections).toEqual([
      { title: '이 반 학생', students: [member] },
      { title: '초2', students: [younger] },
      { title: '중3', students: [older] },
    ])
  })

  it('이름과 학년으로 함께 거른다', () => {
    const filter = { query: '이', grade: '중3', memberIds: [] }

    expect(listStudentSections(students, filter)).toEqual([
      { title: '중3', students: [older, member] },
    ])
  })
})

describe('학생 정보 글', () => {
  it('학년은 짧게 쓰고, 고른 값으로 되돌릴 수 있다', () => {
    expect(formatGrade(older)).toBe('중3')
    expect(parseGrade('초2')).toEqual({ schoolLevel: 'elementary', grade: 2 })
    expect(getCommonGrade(students)).toBe('중3')
    expect(getCommonGrade([])).toBe('중1')
  })

  it('다니는 반을 모두 적고, 없으면 반 없음이라고 쓴다', () => {
    const groups = ['중2', '특강'].map((name) => createGroup({ id: name, name, students }))

    expect(formatGroupNames(groups, 'older')).toBe('중2, 특강')
    expect(formatGroupNames(groups, 'other')).toBe('반 없음')
  })
})
