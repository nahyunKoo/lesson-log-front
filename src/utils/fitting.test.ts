import { describe, expect, it } from 'vitest'

import type { ShopItem } from '../types/studentApp'
import { changeColor, type Fitting, getFittedLook, getTriedItems, selectItem } from './fitting'

const start: Fitting = {
  worn: { shape: 'cat', color: '#ffc02b', hat: 'beanie', place: 'meadow' },
  trying: {},
}
const beanie: ShopItem = { slot: 'hat', id: 'beanie', name: '비니', price: 60, isOwned: true }
const crown: ShopItem = { slot: 'hat', id: 'crown', name: '왕관', price: 120, isOwned: false }
const frog: ShopItem = { slot: 'shape', id: 'frog', name: '개구리', price: 240, isOwned: false }
const cat: ShopItem = { slot: 'shape', id: 'cat', name: '고양이', price: 0, isOwned: true }

describe('입어 보기', () => {
  it('안 산 것은 입어만 보고, 다시 누르면 원래 모습으로 돌아온다', () => {
    const tried = selectItem(start, crown)

    expect(getFittedLook(tried).hat).toBe('crown')
    expect(tried.worn).toBe(start.worn)
    expect(getTriedItems([beanie, crown], tried.trying)).toEqual([crown])
    expect(getFittedLook(selectItem(tried, crown))).toEqual(start.worn)
  })

  it('산 모자는 다시 누르면 벗지만, 모양은 벗을 수 없다', () => {
    expect(getFittedLook(selectItem(start, beanie)).hat).toBeUndefined()
    expect(getFittedLook(selectItem(start, cat)).shape).toBe('cat')
  })

  it('안 산 모양의 색을 바꿔도 지금 모양의 색은 그대로다', () => {
    const tried = changeColor(selectItem(start, frog), '#2f8fff')

    expect(getFittedLook(tried)).toMatchObject({ shape: 'frog', color: '#2f8fff' })
    expect(tried.worn.color).toBe('#ffc02b')
  })
})
