import { describe, expect, it } from 'vitest'

import { createGroup, createStudent } from '../testFixtures'
import { formatGroupsUsing, listTextbookSections } from './textbookList'

const createTextbook = (name: string, grade: number) => ({
  id: name,
  name,
  schoolLevel: 'middle' as const,
  grade,
  units: [],
})
const textbooks = [
  createTextbook('쎈 중2-1', 2),
  createTextbook('개념원리 중1-1', 1),
  createTextbook('RPM 중2-1', 2),
]

describe('교재 목록', () => {
  it('학년으로 묶고, 띄어쓰기를 빼고 써도 찾는다', () => {
    const getNames = (query: string) =>
      listTextbookSections(textbooks, query).map(({ title, textbooks: books }) => [
        title,
        ...books.map(({ name }) => name),
      ])

    expect(getNames('중2')).toHaveLength(1)
    expect(getNames('')).toHaveLength(2)
    expect(getNames('쎈중2')).toEqual([['중2', '쎈 중2-1']])
  })

  it('그 책을 쓰는 학생이 있는 반을 알려 준다', () => {
    const groups = [createGroup({ name: '중2 심화반', students: [createStudent()] })]

    expect(formatGroupsUsing(groups, '쎈')).toBe('중2 심화반')
    expect(formatGroupsUsing(groups, 'RPM')).toBe('쓰는 반 없음')
  })
})
