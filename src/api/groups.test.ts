import { describe, expect, it } from 'vitest'

import { getGroups } from '../storage/groupStorage'
import { fetchGroups } from './groups'

describe('반 목록 API', () => {
  it('폰에 저장된 반과 학생을 그대로 돌려준다', async () => {
    expect(await fetchGroups()).toEqual(getGroups())
  })
})
