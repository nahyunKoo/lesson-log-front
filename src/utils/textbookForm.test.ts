import { describe, expect, it } from 'vitest'

import {
  createTextbookDraft,
  findTextbookProblem,
  formatPasteResult,
  isTextbookChanged,
  parseUnits,
  toTextbookForm,
} from './textbookForm'

const textbook = {
  id: 'book',
  name: '쎈 중2-1',
  schoolLevel: 'middle' as const,
  grade: 2,
  units: [
    { name: '유리수', startPage: 6 },
    { name: '식의 계산', startPage: 22 },
  ],
}

const findPages = (text: string) => parseUnits(text).map(({ name, startPage }) => [name, startPage])

describe('목차 붙여넣기', () => {
  it('줄마다 단원 이름과 끝에 있는 시작 쪽을 나눈다', () => {
    expect(findPages('유리수와 순환소수 6\n\n식의 계산 ····· 22쪽\n1. 일차부등식 p.36')).toEqual([
      ['유리수와 순환소수', 6],
      ['식의 계산', 22],
      ['1. 일차부등식', 36],
    ])
  })

  it('쪽이 없는 줄은 이름만 넣는다', () => {
    expect(findPages('도형의 성질')).toEqual([['도형의 성질', null]])
    expect(formatPasteResult(parseUnits('도형의 성질\n닮음 40'))).toBe(
      '단원 2개를 넣었어요. 1개는 쪽이 비었어요',
    )
  })
})

describe('교재 저장 전 확인', () => {
  const draft = createTextbookDraft(textbook)
  const withPages = (...pages: (number | null)[]) => ({
    ...draft,
    units: pages.map((startPage, index) => ({ id: `${index}`, name: `단원${index}`, startPage })),
  })

  it('고친 것이 없으면 그대로 저장할 수 있고, 바뀐 것으로 보지 않는다', () => {
    expect(findTextbookProblem(draft, [])).toBeNull()
    expect(toTextbookForm(draft)).toEqual({
      name: textbook.name,
      schoolLevel: 'middle',
      grade: 2,
      units: textbook.units,
    })
    expect(isTextbookChanged(textbook, draft)).toBe(false)
    expect(isTextbookChanged(textbook, { ...draft, grade: '중3' })).toBe(true)
  })

  it('이름이 비었거나 다른 교재와 같으면 알려 준다', () => {
    expect(findTextbookProblem({ ...draft, name: ' ' }, [])).toBe('교재 이름을 써 주세요')
    expect(findTextbookProblem(draft, [textbook])).toBe('같은 이름의 교재가 있어요')
  })

  it('시작 쪽이 비었거나 앞 단원보다 작으면 알려 준다', () => {
    expect(findTextbookProblem(withPages(6, null), [])).toBe('단원1 시작 쪽을 써 주세요')
    expect(findTextbookProblem(withPages(22, 6), [])).toBe('시작 쪽이 앞 단원보다 커야 해요')
  })

  it('아무것도 안 쓴 줄은 빼고 저장한다', () => {
    const units = [...draft.units, { id: 'blank', name: '', startPage: null }]

    expect(findTextbookProblem({ ...draft, units }, [])).toBeNull()
    expect(toTextbookForm({ ...draft, units }).units).toHaveLength(2)
  })
})
