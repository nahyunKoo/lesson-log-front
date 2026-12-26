import { describe, expect, it } from 'vitest'
import type { Student } from '../types/group'
import type { JournalStudentEntry, StudentJournalEntryDraft } from '../types/journal'
import { formatJournal } from './formatJournal'

const MONDAY = new Date(2026, 11, 28)

const student: Student = {
  id: 'student-1',
  name: '김민준',
  schoolLevel: 'middle',
  grade: 2,
  semester: 'second',
  textbooks: ['쎈'],
}

function entryWith(draft: Partial<StudentJournalEntryDraft>): JournalStudentEntry {
  return {
    student,
    draft: {
      studentId: student.id,
      homeworkStatus: 'done',
      progressUnit: '',
      homeworkByBook: {},
      hasPrintHomework: false,
      ...draft,
    },
  }
}

function bodyOf(draft: Partial<StudentJournalEntryDraft>, note = ''): string {
  return formatJournal('중2', [entryWith(draft)], note, MONDAY).body
}

describe('formatJournal', () => {
  it('제목에 수업한 날과 반 이름을 넣는다', () => {
    expect(formatJournal(' 중2 ', [], '', MONDAY).title).toBe('12/28 (월) 중2 수업일지')
  })

  it('숙제 여부, 진도, 다음 숙제를 한 줄씩 적는다', () => {
    const body = bodyOf({
      progressUnit: '일차함수',
      homeworkByBook: { 쎈: { start: '80', end: '83' } },
    })

    expect(body).toBe('[김민준]\n숙제 O\n진도: 중2-2 일차함수\n숙제: 쎈 p.80~83')
  })

  it('결석한 학생은 진도와 숙제를 적지 않는다', () => {
    expect(bodyOf({ homeworkStatus: 'absent', progressUnit: '일차함수' })).toBe('[김민준]\n결석')
  })

  it('프린트 숙제는 쪽수가 없어도 적는다', () => {
    expect(bodyOf({ homeworkStatus: 'not-done', hasPrintHomework: true })).toBe(
      '[김민준]\n숙제 X\n숙제: 프린트',
    )
  })

  it('반 메모는 학생 내용보다 먼저 적는다', () => {
    expect(bodyOf({}, ' 다음 주 휴강 ')).toBe('다음 주 휴강\n\n[김민준]\n숙제 O')
  })
})
