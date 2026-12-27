import type { CharacterLook } from '../../types/character'

export type Point = [x: number, y: number]
type Distance = (x: number, y: number) => number

interface CharacterShape {
  // 0보다 작으면 몸 안쪽이다.
  getDistance: Distance
  headTop: number
  headHalfWidth: number
  eyeY: number
  eyeGap: number
  sideX: number
}

function blend(a: number, b: number, smoothness: number): number {
  const overlap = Math.max(smoothness - Math.abs(a - b), 0) / smoothness
  return Math.min(a, b) - (overlap * overlap * smoothness) / 4
}

function circle(centerX: number, centerY: number, radius: number): Distance {
  return (x, y) => Math.hypot(x - centerX, y - centerY) - radius
}

export function getDistanceToLine([x, y]: Point, [ax, ay]: Point, [bx, by]: Point): number {
  const [dx, dy] = [bx - ax, by - ay]
  const along = ((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy)
  const ratio = Math.max(0, Math.min(1, along))
  return Math.hypot(x - ax - dx * ratio, y - ay - dy * ratio)
}

function capsule(start: Point, end: Point, radius: number): Distance {
  return (x, y) => getDistanceToLine([x, y], start, end) - radius
}

function join(first: Distance, ...parts: [part: Distance, smoothness: number][]): Distance {
  return (x, y) =>
    parts.reduce(
      (distance, [part, smoothness]) => blend(distance, part(x, y), smoothness),
      first(x, y),
    )
}

const STAR_ARMS = Array.from({ length: 5 }, (_, index): [Distance, number] => {
  const angle = Math.PI / 2 + index * Math.PI * 0.4
  return [capsule([0, 0], [Math.cos(angle) * 0.76, Math.sin(angle) * 0.76], 0.25), 0.3]
})

export const CHARACTER_SHAPES: Record<CharacterLook['shape'], CharacterShape> = {
  bean: {
    getDistance: join(circle(0, -0.34, 0.72), [circle(0.1, 0.42, 0.56), 0.5]),
    headTop: 0.93,
    headHalfWidth: 0.5,
    eyeY: 0.3,
    eyeGap: 0.17,
    sideX: 0.6,
  },
  bear: {
    getDistance: join(
      (x, y) => Math.hypot(x, y * 1.06 + 0.12) - 0.84,
      [circle(-0.6, 0.62, 0.27), 0.14],
      [circle(0.6, 0.62, 0.27), 0.14],
    ),
    headTop: 0.66,
    headHalfWidth: 0.52,
    eyeY: 0.08,
    eyeGap: 0.2,
    sideX: 0.82,
  },
  star: {
    getDistance: join(circle(0, 0, 0.6), ...STAR_ARMS),
    headTop: 0.82,
    headHalfWidth: 0.34,
    eyeY: 0.1,
    eyeGap: 0.17,
    sideX: 0.7,
  },
  drop: {
    getDistance: join(
      circle(0, -0.26, 0.76),
      [circle(0.02, 0.4, 0.4), 0.55],
      [capsule([0.06, 0.62], [0.26, 1.02], 0.12), 0.32],
    ),
    headTop: 0.66,
    headHalfWidth: 0.42,
    eyeY: -0.02,
    eyeGap: 0.19,
    sideX: 0.75,
  },
  bunny: {
    getDistance: join(
      (x, y) => Math.hypot(x, y * 1.05 + 0.3) - 0.76,
      [capsule([-0.27, 0.3], [-0.36, 0.98], 0.17), 0.16],
      [capsule([0.27, 0.3], [0.42, 0.94], 0.17), 0.16],
    ),
    headTop: 0.42,
    headHalfWidth: 0.3,
    eyeY: -0.1,
    eyeGap: 0.19,
    sideX: 0.74,
  },
}
