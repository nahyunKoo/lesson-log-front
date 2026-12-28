import { describe, expect, it } from 'vitest'

import { createLessonStudent } from '../testFixtures'
import {
  findMainTextbook,
  findUnitAt,
  findUnitStartPage,
  getProgressOptions,
} from './textbookUnits'

const units = [
  { name: '연립방정식', startPage: 50 },
  { name: '일차함수의 그래프', startPage: 76 },
  { name: '일차함수와 일차방정식', startPage: 100 },
]
const grade = { schoolLevel: 'middle' as const, grade: 2 }
const textbook = { id: 'book', name: '쎈 중2-1', ...grade, units }

describe('교재 단원', () => {
  it('쪽 번호가 들어 있는 단원을 찾는다', () => {
    expect(findUnitAt(textbook, 99)?.name).toBe('일차함수의 그래프')
    expect(findUnitAt(textbook, 100)?.name).toBe('일차함수와 일차방정식')
    expect(findUnitAt(textbook, 10)).toBeUndefined()
  })

  it('책에 없는 진도면 첫 단원의 시작 쪽을 준다', () => {
    expect(findUnitStartPage(textbook, '일차함수의 그래프')).toBe(76)
    expect(findUnitStartPage(textbook, '도형')).toBe(50)
    expect(findUnitStartPage(undefined, '도형')).toBeNull()
  })

  it('목차가 있는 교재 중 가장 많은 학생이 쓰는 교재를 고른다', () => {
    const withoutUnits = { id: 'empty', name: '프린트 묶음', ...grade, units: [] }
    const students = [
      createLessonStudent({ textbooks: ['프린트 묶음', '쎈 중2-1'] }),
      createLessonStudent({ textbooks: ['프린트 묶음'] }),
    ]

    expect(findMainTextbook(students, [withoutUnits, textbook])).toBe(textbook)
  })
})

describe('getProgressOptions', () => {
  const labelUnits = (previousProgress: string, classProgress: string) =>
    getProgressOptions({ previousProgress, classProgress, units }).map(
      ({ label, unit }) => `${label} ${unit}`,
    )

  it('지난 진도와 그다음 단원을 보여준다', () => {
    expect(labelUnits('일차함수의 그래프', '일차함수와 일차방정식')).toEqual([
      '이어서 일차함수의 그래프',
      '다음 단원 일차함수와 일차방정식',
    ])
  })

  it('다른 단원을 고르면 고른 단원이 따로 보인다', () => {
    expect(labelUnits('일차함수와 일차방정식', '연립방정식')).toEqual([
      '이어서 일차함수와 일차방정식',
      '고른 단원 연립방정식',
    ])
  })

  it('처음 쓰는 반은 첫 단원부터 보여준다', () => {
    expect(labelUnits('', '')).toEqual(['첫 단원 연립방정식'])
  })
})
