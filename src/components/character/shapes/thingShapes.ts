import {
  capsule,
  type CharacterShape,
  circle,
  DEEPER,
  type Distance,
  isEvery,
  isInside,
  join,
  onBothSides,
  oval,
  paint,
  PIXEL,
} from './geometry'

const GHOST_BODY = join(circle(0, 0.16, 0.7), [capsule([0, 0], [0, -0.7], 0.72), 0.1])

const OCTOPUS_LEGS = [0.62, 0.22].map((x): [Distance, number] => [
  onBothSides(capsule([x * 0.8, -0.3], [x * 1.15, -0.76], 0.14)),
  0.05,
])

const MUSHROOM_CAP: Distance = (x, y) =>
  Math.max(Math.hypot(x / 1.02, (y - 0.12) / 0.82) - 1, 0.12 - y) * 0.8

export const thingShapes = {
  ghost: {
    getDistance: (x, y) => {
      const hem = -0.78 + Math.abs(Math.sin(x * 5.2 + 1.57)) * 0.22
      return Math.max(GHOST_BODY(x, y), hem - y)
    },
    headTop: 0.82,
    headHalfWidth: 0.46,
    eyeY: 0.22,
    eyeGap: 0.2,
    sideX: 0.68,
    hasNoFeet: true,
  },
  octopus: {
    getDistance: join(oval([0, 0.16], [0.78, 0.68]), ...OCTOPUS_LEGS),
    headTop: 0.8,
    headHalfWidth: 0.46,
    eyeY: 0.16,
    eyeGap: 0.22,
    sideX: 0.78,
    mark: paint(
      [(_, y) => y < -0.68, '#ffe3dc'],
      [isInside(circle(-0.4, 0.58, 0.1)), DEEPER],
      [isInside(circle(0.44, 0.5, 0.08)), DEEPER],
    ),
    hasNoFeet: true,
  },
  mushroom: {
    getDistance: join(oval([0, -0.4], [0.52, 0.52]), [MUSHROOM_CAP, 0.04]),
    headTop: 0.9,
    headHalfWidth: 0.4,
    eyeY: -0.12,
    eyeGap: 0.18,
    sideX: 0.6,
    mark: paint(
      [(_, y) => y < 0.12, '#fff1da'],
      [isInside(circle(-0.5, 0.42, 0.15)), '#ffffff'],
      [isInside(circle(0.06, 0.66, 0.17)), '#ffffff'],
      [isInside(circle(0.6, 0.36, 0.13)), '#ffffff'],
    ),
  },
  cloud: {
    getDistance: join(
      oval([0, -0.3], [0.86, 0.5]),
      [circle(-0.54, 0.06, 0.38), 0.06],
      [circle(0, 0.32, 0.46), 0.06],
      [circle(0.56, 0.1, 0.4), 0.06],
    ),
    headTop: 0.72,
    headHalfWidth: 0.4,
    eyeY: 0,
    eyeGap: 0.22,
    sideX: 0.92,
  },
  cactus: {
    getDistance: join(
      capsule([0, 0.36], [0, -0.5], 0.5),
      [capsule([-0.46, -0.1], [-0.88, -0.06], 0.14), 0.05],
      [capsule([-0.9, -0.04], [-0.9, 0.34], 0.15), 0.05],
      [capsule([0.46, -0.24], [0.86, -0.2], 0.14), 0.05],
      [capsule([0.88, -0.18], [0.88, 0.14], 0.15), 0.05],
      [circle(0.1, 0.92, 0.17), 0.01],
    ),
    headTop: 0.8,
    headHalfWidth: 0.38,
    eyeY: 0.2,
    eyeGap: 0.18,
    sideX: 0.52,
    mark: paint(
      [isInside(circle(0.1, 0.94, 0.17)), '#ff74b1'],
      [(x, y) => Math.abs(Math.abs(x) - 0.33) < PIXEL / 2 && isEvery(y, 3), '#ffffff'],
    ),
  },
} satisfies Record<string, CharacterShape>
