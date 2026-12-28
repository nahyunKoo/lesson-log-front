import type { ItemSlot, ShopItem, StudentLook } from '../types/studentApp'
import { SHAPE_COLORS } from './characterColors'

export interface Fitting {
  worn: StudentLook
  // 아직 사지 않고 입어 본 것
  trying: Partial<StudentLook>
}

function clear(look: Partial<StudentLook>, item: ShopItem): Partial<StudentLook> {
  const cleared = { ...look, [item.slot]: undefined }
  return item.slot === 'shape' ? { ...cleared, color: undefined } : cleared
}

function put<T extends Partial<StudentLook>>(look: T, item: ShopItem): T {
  const next = { ...look, [item.slot]: item.id }
  return item.slot === 'shape' ? { ...next, color: SHAPE_COLORS[item.id] } : next
}

// 모양과 배경은 벗을 수 없고, 다른 것으로 바꾸기만 한다.
export function isAlwaysWorn(slot: ItemSlot): boolean {
  return slot === 'shape' || slot === 'place'
}

export function getFittedLook({ worn, trying }: Fitting): StudentLook {
  const tried = Object.entries(trying).filter(([, value]) => value !== undefined)
  return { ...worn, ...(Object.fromEntries(tried) as Partial<StudentLook>) }
}

export function selectItem({ worn, trying }: Fitting, item: ShopItem): Fitting {
  const isSelected = getFittedLook({ worn, trying })[item.slot] === item.id
  if (!item.isOwned) {
    return { worn, trying: isSelected ? clear(trying, item) : put(trying, item) }
  }
  if (!isSelected) return { worn: put(worn, item), trying: clear(trying, item) }
  return isAlwaysWorn(item.slot)
    ? { worn, trying }
    : { worn: { ...worn, [item.slot]: undefined }, trying }
}

export function changeColor({ worn, trying }: Fitting, color: string): Fitting {
  return trying.shape
    ? { worn, trying: { ...trying, color } }
    : { worn: { ...worn, color }, trying }
}

export function getTriedItems(items: ShopItem[], trying: Fitting['trying']): ShopItem[] {
  return items.filter((item) => !item.isOwned && trying[item.slot] === item.id)
}

export function getTotalPrice(items: ShopItem[]): number {
  return items.reduce((total, { price }) => total + price, 0)
}
