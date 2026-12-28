import { z } from 'zod'

import type { Shape } from '../types/character'
import type { ItemKey, StudentLook } from '../types/studentApp'
import { SHAPE_COLORS } from './characterColors'

type FirstShape = Extract<ItemKey, { slot: 'shape' }> & { name: string }

export const FIRST_SHAPES: FirstShape[] = [
  { slot: 'shape', id: 'cat', name: '고양이' },
  { slot: 'shape', id: 'dog', name: '강아지' },
  { slot: 'shape', id: 'chick', name: '병아리' },
  { slot: 'shape', id: 'bunny', name: '토끼' },
  { slot: 'shape', id: 'bear', name: '곰' },
  { slot: 'shape', id: 'bean', name: '콩' },
  { slot: 'shape', id: 'star', name: '별' },
  { slot: 'shape', id: 'drop', name: '물방울' },
]

type Gift = Extract<ItemKey, { slot: 'hat' | 'glasses' }> & { name: string }

const BEANIE: Gift = { slot: 'hat', id: 'beanie', name: '비니' }
export const FIRST_GIFTS: Gift[] = [
  BEANIE,
  { slot: 'hat', id: 'cap', name: '야구 모자' },
  { slot: 'hat', id: 'flower', name: '꽃 머리핀' },
  { slot: 'hat', id: 'headphones', name: '헤드폰' },
  { slot: 'glasses', id: 'glasses', name: '안경' },
]

interface FirstChoice {
  shape: Shape
  color: string
  gift: Gift
}

export const DEFAULT_CHOICE: FirstChoice = {
  shape: 'cat',
  color: SHAPE_COLORS.cat,
  gift: BEANIE,
}

export function toFirstLook({ shape, color, gift }: FirstChoice): StudentLook {
  return { shape, color, place: 'meadow', [gift.slot]: gift.id }
}

// 캐릭터를 고르다가 이전으로 돌아가면, 이미 쓴 코드를 그대로 보여 준다.
export function readUsedCode(state: unknown): string {
  return z.object({ code: z.string() }).safeParse(state).data?.code ?? ''
}
