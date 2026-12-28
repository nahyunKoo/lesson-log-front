import type { Glasses } from '../../../types/character'
import type { CharacterShape, Point } from '../shapes/geometry'
import { DARK, type ItemPart, line, oval, polygon, ring } from './itemPart'

const HEART = '#ff4f7b'
const HAIR = '#4a3328'
const SHINE = '#7fa8d8'

function drawRoundGlasses({ eyeGap, eyeY }: CharacterShape): ItemPart[] {
  const bridge: Point[] = [
    [-0.05, eyeY + 0.02],
    [0.05, eyeY + 0.02],
  ]
  return [
    ring([-eyeGap - 0.05, eyeY], 0.2, DARK),
    ring([eyeGap + 0.05, eyeY], 0.2, DARK),
    line(bridge, 0.055, DARK),
  ]
}

function drawSunglasses({ eyeGap, eyeY }: CharacterShape): ItemPart[] {
  const frame: Point[] = [
    [-0.4, eyeY + 0.1],
    [0.4, eyeY + 0.1],
  ]
  return [
    oval([-eyeGap - 0.05, eyeY], [0.22, 0.17], DARK),
    oval([eyeGap + 0.05, eyeY], [0.22, 0.17], DARK),
    line(frame, 0.07, DARK),
    oval([-eyeGap - 0.1, eyeY + 0.05], [0.06, 0.05], SHINE),
    oval([eyeGap, eyeY + 0.05], [0.06, 0.05], SHINE),
  ]
}

function drawHeartGlasses({ eyeGap, eyeY }: CharacterShape): ItemPart[] {
  return [-eyeGap - 0.06, eyeGap + 0.06].flatMap((center) => {
    const tip: Point[] = [
      [center - 0.21, eyeY + 0.02],
      [center + 0.21, eyeY + 0.02],
      [center, eyeY - 0.24],
    ]
    return [
      oval([center - 0.1, eyeY + 0.06], [0.12, 0.12], HEART),
      oval([center + 0.1, eyeY + 0.06], [0.12, 0.12], HEART),
      polygon(tip, HEART),
      oval([center - 0.08, eyeY + 0.08], [0.05, 0.05], '#ffd0dc'),
    ]
  })
}

function drawMustache({ eyeY }: CharacterShape): ItemPart[] {
  return [-0.13, 0.13].map((x) => oval([x, eyeY - 0.23], [0.16, 0.08], HAIR))
}

export const GLASSES: Record<Glasses, (shape: CharacterShape) => ItemPart[]> = {
  glasses: drawRoundGlasses,
  sunglasses: drawSunglasses,
  'heart-glasses': drawHeartGlasses,
  mustache: drawMustache,
}
