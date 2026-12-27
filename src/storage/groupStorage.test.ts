import { describe, expect, it } from 'vitest'

import { deleteGroup, getGroup, getGroups } from './groupStorage'
import { getJournals } from './journalStorage'

const STORAGE_KEY = 'lesson-log:groups'

describe('groupStorage', () => {
  it('색 없이 저장된 반은 앞 반을 지워도 처음 정해진 색을 유지한다', () => {
    const groups = ['a', 'b'].map((id) => ({ id, name: id, students: [] }))
    localStorage.setItem(STORAGE_KEY, JSON.stringify(groups))
    const colorBefore = getGroup('b')?.color

    deleteGroup('a')

    expect(colorBefore).toBeDefined()
    expect(getGroup('b')?.color).toBe(colorBefore)
  })

  it('배경 없이 저장된 반은 앞 반을 지워도 처음 정해진 배경을 유지한다', () => {
    const groups = ['a', 'b'].map((id) => ({ id, name: id, students: [] }))
    localStorage.setItem(STORAGE_KEY, JSON.stringify(groups))
    const placeBefore = getGroup('b')?.place

    deleteGroup('a')

    expect(placeBefore).toBe('beach')
    expect(getGroup('b')?.place).toBe('beach')
  })

  it('교재가 하나뿐이던 예전 학생 데이터를 목록으로 읽는다', () => {
    const students = [{ id: 's', name: '김민준', textbook: '쎈' }]
    localStorage.setItem(STORAGE_KEY, JSON.stringify([{ id: 'a', name: '중2', students }]))

    expect(getGroup('a')?.students[0]?.textbooks).toEqual(['쎈'])
  })

  it('처음 열면 예시 반과 지난 일지를 함께 넣는다', () => {
    expect(getGroups()).toHaveLength(13)
    expect(getJournals().length).toBeGreaterThan(0)
  })

  it('이미 쓰던 반이 있으면 예시 일지를 넣지 않는다', () => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify([{ id: 'a', name: '중2', students: [] }]))

    expect(getGroups()).toHaveLength(1)
    expect(getJournals()).toEqual([])
  })
})
