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
  taper,
} from './geometry'

const DOG_EAR = capsule([0.72, 0.34], [0.88, -0.2], 0.2)
const DINO_BODY = oval([0, -0.1], [0.7, 0.82])
const AXOLOTL_GILLS = [0.34, 0.06, -0.22].map((y, index): [Distance, number] => [
  onBothSides(taper([0.6, y * 0.7], [1.14, y + 0.24 - index * 0.12], [0.11, 0.08])),
  0.03,
])

export const animalShapes = {
  cat: {
    getDistance: join(oval([0, -0.16], [0.82, 0.74]), [
      onBothSides(taper([0.5, 0.3], [0.66, 0.8], [0.28, 0.02])),
      0.1,
    ]),
    headTop: 0.56,
    headHalfWidth: 0.42,
    eyeY: 0.04,
    eyeGap: 0.22,
    sideX: 0.8,
    mark: paint(
      [isInside(onBothSides(taper([0.52, 0.4], [0.62, 0.66], [0.11, 0.02]))), '#ffb3c1'],
      [(x, y) => Math.abs(x) < 0.24 && y > 0.34 && isEvery(x, 2), DEEPER],
    ),
  },
  dog: {
    getDistance: join(oval([0, -0.14], [0.74, 0.78]), [
      onBothSides(capsule([0.7, 0.34], [0.86, -0.2], 0.2)),
      0.06,
    ]),
    headTop: 0.62,
    headHalfWidth: 0.46,
    eyeY: 0.06,
    eyeGap: 0.2,
    sideX: 0.98,
    mark: paint(
      [isInside(onBothSides(DOG_EAR)), DEEPER],
      [isInside(oval([0, -0.24], [0.27, 0.2])), '#fff6e8'],
    ),
  },
  chick: {
    getDistance: join(
      oval([0, -0.16], [0.78, 0.78]),
      [taper([0, 0.55], [-0.16, 0.98], [0.12, 0.05]), 0.1],
      [taper([0, 0.55], [0.16, 0.92], [0.12, 0.05]), 0.1],
      [onBothSides(taper([0.7, -0.2], [1.04, -0.02], [0.16, 0.04])), 0.08],
    ),
    headTop: 0.6,
    headHalfWidth: 0.42,
    eyeY: 0.1,
    eyeGap: 0.24,
    sideX: 0.78,
    mouth: 'beak',
  },
  frog: {
    getDistance: join(oval([0, -0.24], [0.88, 0.66]), [onBothSides(circle(0.42, 0.38, 0.27)), 0.1]),
    headTop: 0.68,
    headHalfWidth: 0.4,
    eyeY: 0.36,
    eyeGap: 0.34,
    sideX: 0.86,
    mark: paint([isInside(oval([0, -0.6], [0.5, 0.36])), '#f4f9d8']),
    mouth: 'wide',
  },
  penguin: {
    getDistance: join(oval([0, -0.04], [0.72, 0.9]), [
      onBothSides(taper([0.62, 0], [0.98, -0.42], [0.17, 0.07])),
      0.1,
    ]),
    headTop: 0.82,
    headHalfWidth: 0.44,
    eyeY: 0.24,
    eyeGap: 0.2,
    sideX: 0.68,
    mark: paint(
      [isInside(onBothSides(circle(0.22, 0.24, 0.27))), '#ffffff'],
      [isInside(oval([0, -0.42], [0.52, 0.54])), '#ffffff'],
    ),
    mouth: 'beak',
  },
  dino: {
    getDistance: join(
      DINO_BODY,
      [taper([0.4, -0.66], [1.2, -0.42], [0.24, 0.04]), 0.14],
      [onBothSides(taper([0.4, 0.52], [0.54, 0.86], [0.15, 0.02])), 0.02],
      [taper([0, 0.66], [0, 1.08], [0.16, 0.02]), 0.02],
    ),
    headTop: 0.66,
    headHalfWidth: 0.42,
    eyeY: 0.12,
    eyeGap: 0.2,
    sideX: 0.7,
    mark: paint(
      [(x, y) => y > 0.5 && DINO_BODY(x, y) >= 0, '#ffb020'],
      [isInside(oval([0, -0.56], [0.36, 0.34])), '#fff3cf'],
    ),
  },
  axolotl: {
    getDistance: join(oval([0, -0.2], [0.78, 0.7]), ...AXOLOTL_GILLS),
    headTop: 0.46,
    headHalfWidth: 0.46,
    eyeY: 0,
    eyeGap: 0.3,
    sideX: 0.8,
    mark: paint(
      [(x) => Math.abs(x) > 0.82, '#ff6f91'],
      [isInside(oval([0, -0.66], [0.4, 0.26])), '#fff1ee'],
    ),
    mouth: 'wide',
  },
} satisfies Record<string, CharacterShape>
