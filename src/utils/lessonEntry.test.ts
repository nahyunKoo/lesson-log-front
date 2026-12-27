import { describe, expect, it } from 'vitest'

import { createLessonStudent } from '../testFixtures'
import {
  createEntry,
  findMissingPart,
  formatHomework,
  getClassProgress,
  isItemInvalid,
} from './lessonEntry'

const book = { id: 'b', kind: 'book' as const, title: '쎈', startPage: 80, endPage: 83 }
const print = { id: 'p', kind: 'print' as const, title: '프린트', startPage: null, endPage: null }

describe('findMissingPart', () => {
  const checked = { ...createEntry('a', '일차함수'), previousResult: 'done' as const }

  it('지난 숙제를 확인하지 않은 학생이 여럿이면 몇 명인지 알려 준다', () => {
    const students = [createLessonStudent(), createLessonStudent({ id: 'b', name: '이서연' })]

    expect(findMissingPart(students)).toEqual({
      step: 'previous',
      message: '김민준 외 1명 숙제 확인이 남았어요',
    })
  })

  it('지난 숙제가 없던 학생은 확인하지 않아도 된다', () => {
    expect(findMissingPart([createLessonStudent({ previous: null })])).toBeNull()
  })

  it('한 명만 진도가 비었으면 그 학생을 알려 준다', () => {
    const students = [
      createLessonStudent({ entry: checked }),
      createLessonStudent({ name: '이서연', entry: { ...checked, progress: ' ' } }),
    ]

    expect(findMissingPart(students)?.message).toBe('이서연 진도를 써 주세요')
  })

  it('결석한 학생은 진도와 숙제를 보지 않는다', () => {
    const entry = { ...createEntry('a'), previousResult: 'absent' as const }

    expect(findMissingPart([createLessonStudent({ entry })])).toBeNull()
  })

  it('끝 쪽이 시작 쪽보다 앞이면 쪽수를 다시 확인하게 한다', () => {
    const entry = { ...checked, homework: [{ ...book, startPage: 84, endPage: 8 }] }

    expect(findMissingPart([createLessonStudent({ entry })])?.step).toBe('today')
  })
})

describe('isItemInvalid', () => {
  it('프린트는 쪽수가 없어도 된다', () => {
    expect(isItemInvalid(print)).toBe(false)
    expect(isItemInvalid({ ...book, startPage: null, endPage: null })).toBe(true)
  })
})

describe('getClassProgress', () => {
  it('가장 많은 학생이 쓴 진도를 반 진도로 본다', () => {
    const students = ['일차함수', '이차함수', '일차함수'].map((progress) =>
      createLessonStudent({ entry: createEntry('a', progress) }),
    )

    expect(getClassProgress(students)).toBe('일차함수')
  })
})

describe('formatHomework', () => {
  it('쪽수가 없는 프린트는 이름만 적는다', () => {
    expect(formatHomework([book, print])).toBe('쎈 80~83쪽, 프린트')
  })
})
