import type { Outfit } from '../../../types/character'
import { type CharacterShape, PIXEL } from '../shapes/geometry'

interface OutfitSpot {
  // 가운데에서 옆으로 떨어진 거리
  side: number
  x: number
  // 목에서 아래로 내려온 거리와 줄 번호
  depth: number
  row: number
}

const WHITE = '#ffffff'

function colorHoodie({ side, row }: OutfitSpot): string {
  if (side > 0.1 && side < 0.2 && row < 3) return WHITE
  if (side < 0.34 && row > 3) return '#6a58d8'
  return row === 0 ? '#a99cff' : '#8573f0'
}

function colorUniform({ side, depth, row }: OutfitSpot): string {
  if (side < 0.09 && row < 5) return '#e0483e'
  return side < 0.34 - depth * 0.7 ? WHITE : '#2f4778'
}

function colorRaincoat({ side, row }: OutfitSpot): string {
  if (side < 0.06 && row % 2 === 1) return '#7b5a00'
  return row === 0 ? '#fff0a0' : '#ffd21f'
}

function colorPajamas({ side, x, row }: OutfitSpot): string {
  if (side < 0.06 && row % 2 === 0) return WHITE
  return Math.floor((x + 3) / 0.19) % 2 ? '#bfe0ff' : WHITE
}

function colorOveralls({ side, row }: OutfitSpot): string {
  const isStrap = side > 0.24 && side < 0.44
  if (row < 2 && !isStrap) return '#fff3dc'
  if (side < 0.24 && row === 3) return '#8fb6e8'
  return isStrap && row === 1 ? '#ffc93c' : '#3f74b8'
}

function colorTracksuit({ side }: OutfitSpot): string {
  return (side > 0.5 && side < 0.62) || side < 0.05 ? WHITE : '#ef4b4b'
}

function colorPadding({ side, row }: OutfitSpot): string {
  if (row % 2 === 1) return '#d9601f'
  return side < 0.05 ? '#a84512' : '#ff9147'
}

function colorBee({ row }: OutfitSpot): string {
  return row % 4 < 2 ? '#ffcb2e' : '#2b2b33'
}

const OUTFITS: Record<Outfit, (spot: OutfitSpot) => string> = {
  hoodie: colorHoodie,
  uniform: colorUniform,
  raincoat: colorRaincoat,
  pajamas: colorPajamas,
  overalls: colorOveralls,
  tracksuit: colorTracksuit,
  padding: colorPadding,
  bee: colorBee,
}

export function getOutfitColor(
  outfit: Outfit | undefined,
  { eyeY }: CharacterShape,
  [x, y]: [x: number, y: number],
): string | null {
  const depth = eyeY - 0.4 - y
  if (!outfit || depth < 0) return null
  return OUTFITS[outfit]({ x, depth, side: Math.abs(x), row: Math.floor(depth / PIXEL) })
}
