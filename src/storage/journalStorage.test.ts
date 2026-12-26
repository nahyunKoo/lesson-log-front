import { describe, expect, it } from 'vitest'

import { getJournals } from './journalStorage'

describe('journalStorage', () => {
  it('예전 방식으로 저장한 숙제 범위를 새 모양으로 읽는다', () => {
    const legacy = {
      id: 'j',
      createdAt: '2026-12-21T10:00:00.000Z',
      groupId: 'group-1',
      groupName: '고1',
      title: '',
      content: '',
      entries: [
        {
          studentId: 's',
          homeworkStatus: 'not-done',
          progressUnit: '일차함수',
          homeworkByBook: { 쎈: { start: '80', end: '83' }, 프린트: { start: '', end: '' } },
          hasPrintHomework: true,
        },
      ],
    }
    localStorage.setItem('lesson-log:journals', JSON.stringify([legacy]))

    expect(getJournals()[0]?.entries[0]).toMatchObject({
      previousResult: 'not-done',
      progress: '일차함수',
      homework: [
        { kind: 'book', title: '쎈', startPage: 80, endPage: 83 },
        { kind: 'print', title: '프린트', startPage: null, endPage: null },
      ],
    })
  })
})
