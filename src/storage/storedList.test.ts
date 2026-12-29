import { describe, expect, it } from 'vitest'

import { addGroup, getGroups } from './groupStorage'
import { addJournal, getJournals } from './journalStorage'
import { getStoredLesson } from './lessonStorage'
import { moveStoredDataAside, StoredDataError } from './storedList'

const GROUPS_KEY = 'lesson-log:groups'
const JOURNALS_KEY = 'lesson-log:journals'
const BACKUP_KEY = 'lesson-log:groups:backup'
const BROKEN = '[{"id":"g1","name":"중2"'

const group = { id: 'new', name: '새 반', teacherId: 'teacher-1', students: [], coinsPerWeek: 60 }
const journal = {
  id: 'j',
  createdAt: '2026-12-21T10:00:00.000Z',
  updatedAt: '2026-12-21T10:00:00.000Z',
  groupId: 'g1',
  groupName: '중2',
  title: '',
  content: '',
  entries: [],
  note: '',
  classDate: '2026-12-21',
}

describe('망가진 저장 데이터', () => {
  it('반 데이터를 읽지 못하면 예시 반으로 덮어쓰지 않고 오류로 알린다', () => {
    localStorage.setItem(GROUPS_KEY, BROKEN)

    expect(() => getGroups()).toThrow(StoredDataError)
    expect(localStorage.getItem(GROUPS_KEY)).toBe(BROKEN)
  })

  it('반 데이터가 망가졌으면 새 반을 더해도 원래 내용이 남는다', () => {
    localStorage.setItem(GROUPS_KEY, BROKEN)

    expect(() => addGroup(group)).toThrow(StoredDataError)
    expect(localStorage.getItem(GROUPS_KEY)).toBe(BROKEN)
  })

  it('일지 데이터가 망가졌으면 새 일지를 저장해도 원래 내용이 남는다', () => {
    localStorage.setItem(JOURNALS_KEY, BROKEN)

    expect(() => addJournal(journal)).toThrow(StoredDataError)
    expect(localStorage.getItem(JOURNALS_KEY)).toBe(BROKEN)
  })

  it('꼭 있어야 할 값이 빠진 데이터도 오류로 알린다', () => {
    localStorage.setItem(GROUPS_KEY, '[{"id":"g1","name":"중2"}]')
    localStorage.setItem(JOURNALS_KEY, '{"a":1}')
    localStorage.setItem('lesson-log:lessons', '[{"groupId":"g1"}]')

    expect(() => getGroups()).toThrow(StoredDataError)
    expect(() => getJournals()).toThrow(StoredDataError)
    expect(() => getStoredLesson('g1', '2026-12-21')).toThrow(StoredDataError)
  })

  it('새로 시작하면 원래 내용을 다른 이름으로 남기고 비운다', () => {
    localStorage.setItem(GROUPS_KEY, BROKEN)

    moveStoredDataAside(GROUPS_KEY)

    expect(localStorage.getItem(GROUPS_KEY)).toBeNull()
    expect(localStorage.getItem(BACKUP_KEY)).toBe(BROKEN)
  })

  it('두 번 새로 시작해도 먼저 남긴 내용을 덮어쓰지 않는다', () => {
    localStorage.setItem(GROUPS_KEY, BROKEN)
    moveStoredDataAside(GROUPS_KEY)
    localStorage.setItem(GROUPS_KEY, '다른 내용')
    moveStoredDataAside(GROUPS_KEY)

    expect(localStorage.getItem(BACKUP_KEY)).toBe(BROKEN)
    expect(localStorage.getItem(`${BACKUP_KEY}-2`)).toBe('다른 내용')
  })
})
