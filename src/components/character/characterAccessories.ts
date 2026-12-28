import type { CharacterLook } from '../../types/character'
import { CHARACTER_SHAPES } from './characterShapes'
import { getDistanceToLine, type Point } from './shapes/geometry'

interface AccessoryPart {
  color: string
  covers: (point: Point) => boolean
}

const DARK = '#26313d'
const GOLD = '#ffc93c'
const RED = '#ff5a4e'

function oval([centerX, centerY]: Point, [radiusX, radiusY]: Point, color: string): AccessoryPart {
  return {
    color,
    covers: ([x, y]) => ((x - centerX) / radiusX) ** 2 + ((y - centerY) / radiusY) ** 2 <= 1,
  }
}

function ring([centerX, centerY]: Point, radius: number, color: string): AccessoryPart {
  return {
    color,
    covers: ([x, y]) => Math.abs(Math.hypot(x - centerX, y - centerY) - radius) < 0.044,
  }
}

function line(points: Point[], width: number, color: string): AccessoryPart {
  return {
    color,
    covers: (point) =>
      points.some((end, index) => {
        const start = points[index - 1]
        return start !== undefined && getDistanceToLine(point, start, end) < width * 0.7
      }),
  }
}

function polygon(points: Point[], color: string): AccessoryPart {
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

function arc(steps: number, getPoint: (angle: number) => Point): Point[] {
  return Array.from({ length: steps + 1 }, (_, index) => getPoint((Math.PI * index) / steps))
}

export function getAccessoryParts({ shape, accessory }: CharacterLook): AccessoryPart[] {
  const { headTop, headHalfWidth, eyeY, eyeGap, sideX } = CHARACTER_SHAPES[shape]

  switch (accessory) {
    case 'headphones': {
      const bandHeight = headTop + 0.12 - eyeY
      return [
        line(
          arc(16, (angle) => [Math.cos(angle) * sideX, eyeY + Math.sin(angle) * bandHeight]),
          0.09,
          DARK,
        ),
        oval([-sideX, eyeY], [0.15, 0.25], DARK),
        oval([sideX, eyeY], [0.15, 0.25], DARK),
        oval([-sideX - 0.05, eyeY], [0.06, 0.15], '#7ff0d2'),
        oval([sideX + 0.05, eyeY], [0.06, 0.15], '#7ff0d2'),
      ]
    }
    case 'beanie': {
      const brim = headHalfWidth + 0.12
      return [
        polygon(
          arc(14, (angle) => [
            Math.cos(angle) * (headHalfWidth + 0.06),
            headTop - 0.1 + Math.sin(angle) * 0.5,
          ]),
          DARK,
        ),
        polygon(
          [
            [-brim, headTop - 0.2],
            [brim, headTop - 0.2],
            [brim, headTop],
            [-brim, headTop],
          ],
          '#46566a',
        ),
        oval([0, headTop + 0.46], [0.13, 0.13], '#ffffff'),
      ]
    }
    case 'crown': {
      const base = headTop - 0.12
      return [
        polygon(
          [
            [-0.34, base],
            [0.34, base],
            [0.42, base + 0.46],
            [0.19, base + 0.24],
            [0, base + 0.54],
            [-0.19, base + 0.24],
            [-0.42, base + 0.46],
          ],
          GOLD,
        ),
        oval([0, base + 0.12], [0.07, 0.07], RED),
      ]
    }
    case 'glasses':
      return [
        ring([-eyeGap - 0.05, eyeY], 0.2, DARK),
        ring([eyeGap + 0.05, eyeY], 0.2, DARK),
        line(
          [
            [-0.05, eyeY + 0.02],
            [0.05, eyeY + 0.02],
          ],
          0.055,
          DARK,
        ),
      ]
    case null:
      return []
  }
}
