import type { CSSProperties } from 'react'

export const SCENE_WIDTH = 390
export const SCENE_HEIGHT = 340

export const BAND_CENTER = { x: 195, y: 200 }
export const BAND_RADIUS = 165
const BAND_ARC_MIN_DEG = -128
const BAND_ARC_MAX_DEG = 128
const BAND_DOT_CUT_DEG = 5

type FlowerCount = 1 | 2 | 3 | 4 | 5

const DOT_ANGLES_BY_COUNT: Record<FlowerCount, number[]> = {
  1: [0],
  2: [-42, 42],
  3: [-58, 0, 58],
  4: [-78, -26, 26, 78],
  5: [-104, -52, 0, 52, 104],
}

export const FLOWER_POINT = { x: 195, y: 230 }

export interface FlowerSpec {
  theta: number[]
  length: number[]
  selectedSize: number
  otherSize: number
}

const FLOWER_SPEC_BY_COUNT: Record<FlowerCount, FlowerSpec> = {
  1: { theta: [0], length: [18], selectedSize: 132, otherSize: 0 },
  2: { theta: [-24, 24], length: [14, 14], selectedSize: 142, otherSize: 122 },
  3: { theta: [-36, 0, 36], length: [8, 20, 6], selectedSize: 142, otherSize: 118 },
  4: { theta: [-44, -15, 15, 44], length: [6, 16, 16, 6], selectedSize: 130, otherSize: 106 },
  5: { theta: [-54, -27, 0, 27, 54], length: [2, 12, 20, 12, 2], selectedSize: 120, otherSize: 98 },
}

function clampCount(count: number): FlowerCount {
  if (count <= 1) return 1
  if (count === 2 || count === 3 || count === 4) return count
  return 5
}

// 배치 표가 5개까지라 수업이 6개부터는 5개 배치를 다시 쓴다.
export function getDotAngles(count: number): number[] {
  return DOT_ANGLES_BY_COUNT[clampCount(count)]
}

export function getFlowerSpec(count: number): FlowerSpec {
  return FLOWER_SPEC_BY_COUNT[clampCount(count)]
}

// 0도가 맨 위이고 시계 방향이다.
export function angleToPoint(
  centerX: number,
  centerY: number,
  angleDeg: number,
  radius: number,
): { x: number; y: number } {
  const rad = (angleDeg * Math.PI) / 180
  return { x: centerX + radius * Math.sin(rad), y: centerY - radius * Math.cos(rad) }
}

interface DotLabelPlacement {
  x: number
  y: number
  transform: string
}

export function getDotLabelPlacement(
  angleDeg: number,
  dotX: number,
  dotY: number,
): DotLabelPlacement {
  const abs = Math.abs(angleDeg)

  if (abs < 20) {
    const point = angleToPoint(BAND_CENTER.x, BAND_CENTER.y, angleDeg, BAND_RADIUS + 22)
    return { x: point.x, y: point.y, transform: 'translate(-50%, -50%)' }
  }

  if (abs > 80) {
    return { x: dotX, y: dotY + 12, transform: 'translate(-50%, 0)' }
  }

  const x = angleDeg < 0 ? dotX - 12 : dotX + 13
  return { x, y: dotY - 17, transform: 'translate(-50%, -100%)' }
}

export function flowerBoxStyle(thetaDeg: number, length: number, size: number): CSSProperties {
  const a = angleToPoint(FLOWER_POINT.x, FLOWER_POINT.y, thetaDeg, length)
  return {
    position: 'absolute',
    left: a.x - size / 2,
    top: a.y - 0.95 * size,
    width: size,
    height: size,
    transformOrigin: '50% 95%',
    transform: `rotate(${thetaDeg}deg)`,
    transition: 'width .25s, height .25s, left .25s, top .25s',
  }
}

// 꽃 그림의 줄기가 화병 입구까지 닿지 않아, 입구를 10px 지나는 줄기를 덧그린다.
export function stemStubLine(
  thetaDeg: number,
  length: number,
): { from: { x: number; y: number }; to: { x: number; y: number } } {
  return {
    from: angleToPoint(FLOWER_POINT.x, FLOWER_POINT.y, thetaDeg, length),
    to: angleToPoint(FLOWER_POINT.x, FLOWER_POINT.y, thetaDeg + 180, 10),
  }
}

export function getBandArcSegments(dotAngles: number[]): [number, number][] {
  const sorted = [...dotAngles].sort((a, b) => a - b)
  const segments: [number, number][] = []
  let start = BAND_ARC_MIN_DEG

  for (const angle of sorted) {
    const end = angle - BAND_DOT_CUT_DEG
    if (end > start) segments.push([start, end])
    start = angle + BAND_DOT_CUT_DEG
  }
  if (BAND_ARC_MAX_DEG > start) segments.push([start, BAND_ARC_MAX_DEG])

  return segments
}

export function bandArcPath(startDeg: number, endDeg: number): string {
  const from = angleToPoint(BAND_CENTER.x, BAND_CENTER.y, startDeg, BAND_RADIUS)
  const to = angleToPoint(BAND_CENTER.x, BAND_CENTER.y, endDeg, BAND_RADIUS)
  const largeArc = endDeg - startDeg > 180 ? 1 : 0
  return `M ${from.x} ${from.y} A ${BAND_RADIUS} ${BAND_RADIUS} 0 ${largeArc} 1 ${to.x} ${to.y}`
}
