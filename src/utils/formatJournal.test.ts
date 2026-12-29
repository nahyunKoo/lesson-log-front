import { describe, expect, it } from 'vitest'

import type { Group } from '../types/group'
import type { LessonEntry } from '../types/lesson'
import { formatJournal } from './formatJournal'
import { createEntry } from './lessonEntry'

const group: Group = {
  id: 'group-1',
  name: ' 중2 ',
  teacherId: 'teacher-1',
  coinsPerWeek: 60,
  students: [
    {
      id: 'student-1',
      name: '김민준',
      schoolLevel: 'middle',
      grade: 2,
      semester: 'second',
      textbooks: ['쎈'],
    },
  ],
}

function format(entry: Partial<LessonEntry>, note = '') {
  const entries = [{ ...createEntry('student-1'), ...entry }]
  return formatJournal({ group, entries, note, classDate: new Date(2026, 11, 28) })
}

const print = { id: 'p', kind: 'print' as const, title: '프린트', startPage: null, endPage: null }
const book = { id: 'b', kind: 'book' as const, title: '쎈', startPage: 80, endPage: 83 }

describe('formatJournal', () => {
  it('제목에 수업한 날과 반 이름을 넣는다', () => {
    expect(format({}).title).toBe('12/28 (월) 중2 수업일지')
  })

  it('숙제 여부, 진도, 다음 숙제를 한 줄씩 적는다', () => {
    const { body } = format({
      previousResult: 'done',
      progress: '일차함수',
      homework: [book, print],
    })

    expect(body).toBe('[김민준]\n숙제 O\n진도: 중2-2 일차함수\n숙제: 쎈 p.80~83 / 프린트')
  })

  it('결석한 학생은 진도와 숙제를 적지 않는다', () => {
    const { body } = format({ previousResult: 'absent', progress: '일차함수', homework: [book] })

    expect(body).toBe('[김민준]\n결석')
  })

  it('결석한 학생에게 쓴 메모는 일지에 남긴다', () => {
    const { body } = format({ previousResult: 'absent', memo: '감기' })

    expect(body).toBe('[김민준]\n결석\n메모: 감기')
  })

  it('확인하지 않은 지난 숙제는 적지 않는다', () => {
    expect(format({ progress: '일차함수' }).body).toBe('[김민준]\n진도: 중2-2 일차함수')
  })

  it('학생 메모는 숙제 다음 줄에 적고, 비었으면 뺀다', () => {
    expect(format({ previousResult: 'done', memo: ' 오답 다시 ' }).body).toBe(
      '[김민준]\n숙제 O\n메모: 오답 다시',
    )
    expect(format({ previousResult: 'done', memo: ' ' }).body).toBe('[김민준]\n숙제 O')
  })

  it('반 메모는 학생 내용보다 먼저 적는다', () => {
    expect(format({ previousResult: 'partial' }, ' 다음 주 휴강 ').body).toBe(
      '다음 주 휴강\n\n[김민준]\n숙제 △',
    )
  })
})
