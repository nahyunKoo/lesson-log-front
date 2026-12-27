export type ShapeName = 'bean' | 'bear' | 'star' | 'drop' | 'bunny'
type Accessory = 'headphones' | 'beanie' | 'crown' | 'glasses'

export interface CharacterLook {
  shape: ShapeName
  color: string
  accessory: Accessory | null
}

const SHAPES: ShapeName[] = ['bean', 'bear', 'star', 'drop', 'bunny']
const COLORS = ['#ff6242', '#2f8fff', '#14b887', '#ffc02b', '#ff74b1', '#8f7bff']
const ACCESSORIES: (Accessory | null)[] = [null, 'headphones', 'beanie', 'crown', 'glasses', null]

// 끝자리만 다른 아이디끼리도 모양이 겹치지 않게, 고르는 항목마다 따로 섞는다.
function pickBy<T>(studentId: string, topic: string, options: T[], fallback: T): T {
  let hash = 2166136261
  for (const letter of topic + studentId) {
    hash = Math.imul(hash ^ letter.charCodeAt(0), 16777619)
  }
  hash = Math.imul(hash ^ (hash >>> 15), 2246822507)
  return options[((hash ^ (hash >>> 13)) >>> 0) % options.length] ?? fallback
}

export function getCharacterLook(studentId: string): CharacterLook {
  return {
    shape: pickBy(studentId, 'shape', SHAPES, 'bean'),
    color: pickBy(studentId, 'color', COLORS, '#2f8fff'),
    accessory: pickBy(studentId, 'accessory', ACCESSORIES, null),
  }
}
