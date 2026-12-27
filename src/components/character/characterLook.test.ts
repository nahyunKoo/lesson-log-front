import { describe, expect, it } from 'vitest'

import { getCharacterLook } from './characterLook'

describe('getCharacterLook', () => {
  const ids = Array.from({ length: 8 }, (_, index) => `student-${index + 1}`)

  it('같은 학생은 언제나 같은 모습이다', () => {
    expect(getCharacterLook({ id: 'student-1' })).toEqual(getCharacterLook({ id: 'student-1' }))
  })

  it('번호만 다른 한 반 학생들도 서로 다른 모습이다', () => {
    const looks = ids.map((id) => JSON.stringify(getCharacterLook({ id })))

    expect(new Set(looks).size).toBe(ids.length)
  })

  it('정해 둔 모습이 있으면 그 모습을 쓴다', () => {
    const look = { shape: 'bunny', color: '#ff74b1', accessory: 'crown' } as const

    expect(getCharacterLook({ id: 'student-1', look })).toEqual(look)
  })
})
