import { beforeEach, describe, expect, it } from 'vitest'

import { writeStoredList } from '../storage/storedList'
import { createGroup } from '../testFixtures'
import { cancelCoinGifts, giveCoins } from './coins'
import { resetConnection } from './connections'
import {
  buyItems,
  connectStudent,
  fetchStudentClasses,
  fetchStudentHistory,
  fetchStudentHome,
  fetchStudentShop,
  saveStudentLook,
  startWithLook,
} from './studentApp'

const ME = 'student-1'
const FIRST_LOOK = { shape: 'cat', color: '#ffc02b', hat: 'beanie', place: 'meadow' } as const

describe('상점', () => {
  beforeEach(async () => {
    writeStoredList('lesson-log:journals', [])
    writeStoredList('lesson-log:groups', [createGroup()])
    await giveCoins({ studentIds: [ME], amount: 100, reason: '연습' })
    const { code } = await resetConnection(ME)
    await connectStudent(code)
    await startWithLook(FIRST_LOOK)
  })

  it('산 것은 바로 입고, 두 번 사도 코인은 한 번만 빠진다', async () => {
    const purchase = {
      itemIds: ['sunglasses'],
      look: { ...FIRST_LOOK, glasses: 'sunglasses' as const },
    }
    expect((await buyItems(purchase)).coins).toBe(40)
    expect((await buyItems(purchase)).coins).toBe(40)
    expect((await fetchStudentHome()).look).toEqual(purchase.look)
    expect((await fetchStudentClasses())[0]?.students[0]?.look?.glasses).toBe('sunglasses')
  })

  it('코인이 모자라면 아무것도 바뀌지 않는다', async () => {
    const look = { ...FIRST_LOOK, hat: 'crown' as const }
    await expect(buyItems({ itemIds: ['crown'], look })).rejects.toThrow()

    const shop = await fetchStudentShop()
    expect(shop.coins).toBe(100)
    expect(shop.look).toEqual(FIRST_LOOK)
  })

  it('사지 않은 것은 입을 수 없다', async () => {
    await saveStudentLook({ ...FIRST_LOOK, outfit: 'bee' })
    expect((await fetchStudentShop()).look).toEqual(FIRST_LOOK)
  })

  it('이미 쓴 코인은 선생님이 취소할 수 없다', async () => {
    const [giftId = ''] = await giveCoins({ studentIds: [ME], amount: 5, reason: '덤' })
    await buyItems({
      itemIds: ['sunglasses'],
      look: { ...FIRST_LOOK, glasses: 'sunglasses' },
    })
    await cancelCoinGifts([giftId])
    const { gifts } = await fetchStudentHistory()

    await expect(cancelCoinGifts(gifts.map(({ id }) => id))).rejects.toThrow()
  })
})
