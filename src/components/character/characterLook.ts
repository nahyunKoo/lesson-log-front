import type { Character, CharacterLook } from '../../types/character'

const SHAPES: CharacterLook['shape'][] = [
  'bean',
  'bear',
  'star',
  'drop',
  'bunny',
  'cat',
  'dog',
  'chick',
]
const COLORS = ['#ff6242', '#2f8fff', '#14b887', '#ffc02b', '#ff74b1', '#8f7bff']
const ITEMS: Pick<CharacterLook, 'hat' | 'glasses'>[] = [
  {},
  { hat: 'headphones' },
  { hat: 'beanie' },
  { hat: 'crown' },
  { glasses: 'glasses' },
  {},
]

// 끝자리만 다른 아이디끼리도 모양이 겹치지 않게, 고르는 항목마다 따로 섞는다.
function pickBy<T>(studentId: string, topic: string, options: T[], fallback: T): T {
  let hash = 2166136261
  for (const letter of topic + studentId) {
    hash = Math.imul(hash ^ letter.charCodeAt(0), 16777619)
  }
  hash = Math.imul(hash ^ (hash >>> 15), 2246822507)
  return options[((hash ^ (hash >>> 13)) >>> 0) % options.length] ?? fallback
}

export function getCharacterLook({ id, look }: Character): CharacterLook {
  return (
    look ?? {
      shape: pickBy(id, 'shape', SHAPES, 'bean'),
      color: pickBy(id, 'color', COLORS, '#2f8fff'),
      ...pickBy(id, 'accessory', ITEMS, {}),
    }
  )
}
