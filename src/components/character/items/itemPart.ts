import { getDistanceToLine, type Point } from '../shapes/geometry'

export interface ItemPart {
  color: string
  covers: (point: Point) => boolean
}

export const DARK = '#26313d'
export const GOLD = '#ffc93c'

export function oval(
  [centerX, centerY]: Point,
  [radiusX, radiusY]: Point,
  color: string,
): ItemPart {
  return {
    color,
    covers: ([x, y]) => ((x - centerX) / radiusX) ** 2 + ((y - centerY) / radiusY) ** 2 <= 1,
  }
}

export function ring([centerX, centerY]: Point, radius: number, color: string): ItemPart {
  return {
    color,
    covers: ([x, y]) => Math.abs(Math.hypot(x - centerX, y - centerY) - radius) < 0.044,
  }
}

export function line(points: Point[], width: number, color: string): ItemPart {
  return {
    color,
    covers: (point) =>
      points.some((end, index) => {
        const start = points[index - 1]
        return start !== undefined && getDistanceToLine(point, start, end) < width * 0.7
      }),
  }
}

export function polygon(points: Point[], color: string): ItemPart {
  return {
    color,
    covers: ([x, y]) =>
      points.filter(([ax, ay], index) => {
        const [bx, by] = points.at(index - 1) ?? [ax, ay]
        return ay > y !== by > y && x < ((bx - ax) * (y - ay)) / (by - ay) + ax
      }).length %
        2 ===
      1,
  }
}

export function arc(steps: number, getPoint: (angle: number) => Point): Point[] {
  return Array.from({ length: steps + 1 }, (_, index) => getPoint((Math.PI * index) / steps))
}
