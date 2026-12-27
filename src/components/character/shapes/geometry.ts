export type Point = [x: number, y: number]
export type Distance = (x: number, y: number) => number
type Mark = (x: number, y: number) => string | null

export interface CharacterShape {
  // 0보다 작으면 몸 안쪽이다.
  getDistance: Distance
  headTop: number
  headHalfWidth: number
  eyeY: number
  eyeGap: number
  sideX: number
  // 몸 색과 다르게 칠하는 무늬
  mark?: Mark
  mouth?: 'beak' | 'wide'
  hasNoFeet?: boolean
}

// 몸 색을 조금 어둡게 칠하는 무늬
export const DEEPER = 'deeper'

export const PIXEL = 2.9 / 30

function blend(a: number, b: number, smoothness: number): number {
  const overlap = Math.max(smoothness - Math.abs(a - b), 0) / smoothness
  return Math.min(a, b) - (overlap * overlap * smoothness) / 4
}

export function circle(centerX: number, centerY: number, radius: number): Distance {
  return (x, y) => Math.hypot(x - centerX, y - centerY) - radius
}

export function getDistanceToLine([x, y]: Point, [ax, ay]: Point, [bx, by]: Point): number {
  const [dx, dy] = [bx - ax, by - ay]
  const along = ((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy)
  const ratio = Math.max(0, Math.min(1, along))
  return Math.hypot(x - ax - dx * ratio, y - ay - dy * ratio)
}

export function capsule(start: Point, end: Point, radius: number): Distance {
  return (x, y) => getDistanceToLine([x, y], start, end) - radius
}

export function join(first: Distance, ...parts: [part: Distance, smoothness: number][]): Distance {
  return (x, y) =>
    parts.reduce(
      (distance, [part, smoothness]) => blend(distance, part(x, y), smoothness),
      first(x, y),
    )
}

export function oval([centerX, centerY]: Point, [radiusX, radiusY]: Point): Distance {
  return (x, y) =>
    (Math.hypot((x - centerX) / radiusX, (y - centerY) / radiusY) - 1) * Math.min(radiusX, radiusY)
}

export function taper(start: Point, end: Point, [from, to]: [from: number, to: number]): Distance {
  const [dx, dy] = [end[0] - start[0], end[1] - start[1]]
  return (x, y) => {
    const along = ((x - start[0]) * dx + (y - start[1]) * dy) / (dx * dx + dy * dy)
    const ratio = Math.max(0, Math.min(1, along))
    const radius = from + (to - from) * ratio
    return Math.hypot(x - start[0] - dx * ratio, y - start[1] - dy * ratio) - radius
  }
}

export function onBothSides(part: Distance): Distance {
  return (x, y) => part(Math.abs(x), y)
}

export function isInside(distance: Distance): (x: number, y: number) => boolean {
  return (x, y) => distance(x, y) < 0
}

export function isEvery(value: number, count: number): boolean {
  return Math.floor((value + 3) / PIXEL) % count === 0
}

export function paint(
  ...spots: [covers: (x: number, y: number) => boolean, color: string][]
): Mark {
  return (x, y) => spots.find(([covers]) => covers(x, y))?.[1] ?? null
}
