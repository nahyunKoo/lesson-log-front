import { describe, expect, it } from 'vitest'

import { storedLookSchema } from './storedLook'

describe('저장된 모습', () => {
  it('장식이 한 칸이던 예전 모습을 모자와 안경으로 나눠 읽는다', () => {
    const look = { shape: 'cat', color: '#ffc02b' }

    expect(storedLookSchema.parse({ ...look, accessory: 'crown' })).toEqual({
      ...look,
      hat: 'crown',
    })
    expect(storedLookSchema.parse({ ...look, accessory: 'glasses' })).toEqual({
      ...look,
      glasses: 'glasses',
    })
    expect(storedLookSchema.parse({ ...look, accessory: null })).toEqual(look)
  })

  it('읽을 수 없는 모습은 비워서, 학생 기록까지 잃지 않는다', () => {
    expect(storedLookSchema.parse({ shape: 'unicorn' })).toBeUndefined()
  })
})
