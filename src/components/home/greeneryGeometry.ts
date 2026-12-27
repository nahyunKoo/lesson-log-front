import { angleToPoint, FLOWER_POINT } from './bouquetGeometry'

export const STRANDS: { angle: number; length: number; controlX: number; controlY: number }[] = [
  { angle: -70, length: 104, controlX: 149.6, controlY: 202.8 },
  { angle: -48, length: 96, controlX: 152.6, controlY: 205.3 },
  { angle: 48, length: 98, controlX: 238.1, controlY: 204.6 },
  { angle: 72, length: 100, controlX: 239.5, controlY: 205.0 },
  { angle: -18, length: 88, controlX: 190.9, controlY: 185.1 },
  { angle: 20, length: 86, controlX: 200.3, controlY: 186.2 },
]
export const LEAF_SHAPES = {
  long: { d: 'M0 0 C-5.9 -3.9 -5.2 -11.0 0 -13.0 C5.2 -11.0 5.9 -3.9 0 0Z', veinY: -10.4 },
  short: { d: 'M0 0 C-5.0 -3.3 -4.4 -9.3 0 -11.0 C4.4 -9.3 5.0 -3.3 0 0Z', veinY: -8.8 },
  tip: { d: 'M0 0 C-5.4 -3.6 -4.8 -10.2 0 -12.0 C4.8 -10.2 5.4 -3.6 0 0Z', veinY: -9.6 },
} as const

export type LeafKind = keyof typeof LEAF_SHAPES
export const LEAVES: { x: number; y: number; rot: number; kind: LeafKind }[] = [
  { x: 146.1, y: 212.2, rot: -15, kind: 'long' },
  { x: 130.5, y: 206.5, rot: -125, kind: 'long' },
  { x: 116.8, y: 201.5, rot: -15, kind: 'long' },
  { x: 104.1, y: 196.9, rot: -125, kind: 'short' },
  { x: 159.3, y: 197.9, rot: 7, kind: 'long' },
  { x: 147.9, y: 187.6, rot: -103, kind: 'long' },
  { x: 137.9, y: 178.6, rot: 7, kind: 'long' },
  { x: 128.7, y: 170.3, rot: -103, kind: 'short' },
  { x: 231.4, y: 197.2, rot: 103, kind: 'long' },
  { x: 243.1, y: 186.7, rot: -7, kind: 'long' },
  { x: 253.3, y: 177.5, rot: 103, kind: 'long' },
  { x: 262.7, y: 169.0, rot: -7, kind: 'short' },
  { x: 242.6, y: 214.5, rot: 127, kind: 'long' },
  { x: 257.8, y: 209.6, rot: 17, kind: 'long' },
  { x: 271.1, y: 205.3, rot: 127, kind: 'long' },
  { x: 283.4, y: 201.3, rot: 17, kind: 'short' },
  { x: 181.4, y: 188.2, rot: 37, kind: 'long' },
  { x: 177.1, y: 174.8, rot: -73, kind: 'long' },
  { x: 173.2, y: 163.0, rot: 37, kind: 'long' },
  { x: 169.7, y: 152.2, rot: -73, kind: 'short' },
  { x: 167.8, y: 146.3, rot: -18, kind: 'tip' },
  { x: 209.7, y: 189.6, rot: 75, kind: 'long' },
  { x: 214.4, y: 176.7, rot: -35, kind: 'long' },
  { x: 218.5, y: 165.3, rot: 75, kind: 'long' },
  { x: 222.4, y: 154.8, rot: -35, kind: 'short' },
  { x: 224.4, y: 149.2, rot: 20, kind: 'tip' },
]
export interface WhiteFlowerSpec {
  petalRx: number
  petalRy: number
  petalOffset: number
  centerR: number
}

export const BIG_WHITE_FLOWER: WhiteFlowerSpec = {
  petalRx: 3.4,
  petalRy: 4.8,
  petalOffset: 4.43,
  centerR: 1.8,
}
export const SMALL_WHITE_FLOWER: WhiteFlowerSpec = {
  petalRx: 2.7,
  petalRy: 3.9,
  petalOffset: 3.6,
  centerR: 1.4,
}
export const BIG_FLOWER_CENTERS = STRANDS.filter((s) => Math.abs(s.angle) > 40).map((s) =>
  angleToPoint(FLOWER_POINT.x, FLOWER_POINT.y, s.angle, s.length),
)
export const SMALL_FLOWER_CENTERS = [
  { x: FLOWER_POINT.x - 62, y: FLOWER_POINT.y - 58 },
  { x: FLOWER_POINT.x + 66, y: FLOWER_POINT.y - 52 },
  { x: FLOWER_POINT.x - 30, y: FLOWER_POINT.y - 96 },
  { x: FLOWER_POINT.x + 34, y: FLOWER_POINT.y - 92 },
]
