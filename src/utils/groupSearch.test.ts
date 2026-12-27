import { describe, expect, it } from 'vitest'

import { createGroup, createStudent } from '../testFixtures'
import { formatMembers, searchGroups } from './groupSearch'

const group = createGroup({
  name: '중2 심화',
  students: ['김민준', '이서연', '박도윤'].map((name) => createStudent({ id: name, name })),
})

describe('반 찾기', () => {
  it('반 이름은 띄어쓰기 없이도, 학생은 이름 일부로도 찾는다', () => {
    const groups = [group, createGroup({ name: '초5 기본', students: [] })]

    expect(searchGroups(groups, '중2심화')).toEqual([group])
    expect(searchGroups(groups, '서연')).toEqual([group])
    expect(searchGroups(groups, '')).toEqual(groups)
  })

  it('찾은 학생의 이름을 앞에 보여준다', () => {
    expect(formatMembers(group, '')).toBe('김민준 외 2명')
    expect(formatMembers(group, '서연')).toBe('이서연 외 2명')
  })
})
