import { capsule, type CharacterShape, circle, type Distance, join } from './geometry'

const STAR_ARMS = Array.from({ length: 5 }, (_, index): [Distance, number] => {
  const angle = Math.PI / 2 + index * Math.PI * 0.4
  return [capsule([0, 0], [Math.cos(angle) * 0.76, Math.sin(angle) * 0.76], 0.25), 0.3]
})

export const basicShapes = {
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
} satisfies Record<string, CharacterShape>
