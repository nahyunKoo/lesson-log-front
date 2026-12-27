import { describe, expect, it } from 'vitest'

import type { LessonStudent } from '../types/lesson'
import {
  changeHomework,
  copyContent,
  createEntry,
  findNextUnfinished,
  formatHomework,
  getEntryStatus,
  getHomeworkRows,
  getMissingField,
  toggleAbsent,
  togglePrint,
} from './lessonEntry'

const book = { id: 'b', kind: 'book' as const, title: '쎈', startPage: 80, endPage: 83 }

function studentWith(changes: Partial<LessonStudent> = {}): LessonStudent {
  return {
    id: 'a',
    name: '김민준',
    textbooks: ['쎈'],
    entry: createEntry('a', '일차함수'),
    isSaved: true,
    previous: { classDate: '2026-12-21', homework: [book] },
    nextPageByBook: { 쎈: 84 },
    ...changes,
  }
}

describe('getHomeworkRows', () => {
  it('지난 숙제가 83쪽에서 끝났으면 84쪽부터 시작한다', () => {
    expect(getHomeworkRows(studentWith())[0]).toMatchObject({ startPage: 84, endPage: null })
  })
})

describe('changeHomework', () => {
  const row = { kind: 'book' as const, title: '쎈', startPage: 84, endPage: 88 }

  it('끝 쪽만 적어도 제안한 시작 쪽과 함께 저장한다', () => {
    expect(changeHomework(studentWith(), row).homework).toMatchObject([row])
  })

  it('끝 쪽을 지우면 숙제가 없던 상태로 돌아간다', () => {
    const entry = changeHomework(studentWith(), row)

    expect(changeHomework(studentWith({ entry }), { ...row, endPage: null }).homework).toEqual([])
  })
})

describe('getMissingField', () => {
  it('지난 숙제가 있는데 결과를 안 고르면 다 쓴 것이 아니다', () => {
    expect(getMissingField(studentWith())).toBe('previousResult')
  })

  it('끝 쪽이 시작 쪽보다 앞이면 쪽수를 다시 확인하게 한다', () => {
    const entry = changeHomework(
      studentWith({ entry: { ...createEntry('a', '일차함수'), previousResult: 'done' } }),
      { kind: 'book', title: '쎈', startPage: 84, endPage: 8 },
    )

    expect(getMissingField(studentWith({ entry }))).toBe('homework')
  })
})

describe('getEntryStatus', () => {
  it('지난 진도가 미리 채워져 있어도 열어 보지 않은 학생은 안 쓴 것이다', () => {
    expect(getEntryStatus(studentWith({ previous: null, isSaved: false }))).toBe('empty')
  })
})

describe('findNextUnfinished', () => {
  const finished = studentWith({ id: 'b', previous: null })
  const students = [studentWith({ id: 'a' }), finished, studentWith({ id: 'c' })]

  it('다 쓴 학생은 건너뛴다', () => {
    expect(findNextUnfinished(students, 'a')?.id).toBe('c')
  })

  it('마지막 학생 다음은 앞에서 빠뜨린 학생이다', () => {
    expect(findNextUnfinished(students, 'c')?.id).toBe('a')
  })
})

describe('togglePrint', () => {
  const withBook = { ...createEntry('a'), homework: [book] }

  it('두 번 누르면 교재 숙제만 남은 처음으로 돌아간다', () => {
    const withPrint = togglePrint(withBook)

    expect(withPrint.homework.map(({ kind }) => kind)).toEqual(['book', 'print'])
    expect(togglePrint(withPrint)).toEqual(withBook)
  })
})

describe('toggleAbsent', () => {
  it('결석을 다시 누르면 결과를 고르지 않은 상태가 된다', () => {
    const absent = toggleAbsent(createEntry('a'))

    expect(absent.previousResult).toBe('absent')
    expect(toggleAbsent(absent).previousResult).toBeNull()
  })
})

describe('copyContent', () => {
  it('진도와 숙제만 옮기고 숙제 확인 결과는 그 학생 것을 지킨다', () => {
    const source = { ...createEntry('a', '일차함수'), homework: [book] }
    const target = { ...createEntry('b'), previousResult: 'not-done' as const }

    expect(copyContent(source, target)).toMatchObject({
      studentId: 'b',
      previousResult: 'not-done',
      progress: '일차함수',
      homework: [{ title: '쎈', startPage: 80, endPage: 83 }],
    })
  })
})

describe('formatHomework', () => {
  it('쪽수가 없는 프린트는 이름만 적는다', () => {
    const { homework } = togglePrint({ ...createEntry('a'), homework: [book] })

    expect(formatHomework(homework)).toBe('쎈 80~83쪽, 프린트')
  })
})
