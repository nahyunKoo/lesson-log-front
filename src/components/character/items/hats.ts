import type { Hat } from '../../../types/character'
import type { CharacterShape, Point } from '../shapes/geometry'
import { arc, DARK, GOLD, type ItemPart, line, oval, polygon } from './itemPart'

const BLUE = '#3b82f6'
const MINT = '#7ff0d2'
const PALE_YELLOW = '#fff2a8'
const WHITE = '#ffffff'

function drawHeadphones({ headTop, eyeY, sideX }: CharacterShape): ItemPart[] {
  const bandHeight = headTop + 0.12 - eyeY
  const band = arc(16, (angle) => [Math.cos(angle) * sideX, eyeY + Math.sin(angle) * bandHeight])
  return [
    line(band, 0.09, DARK),
    oval([-sideX, eyeY], [0.15, 0.25], DARK),
    oval([sideX, eyeY], [0.15, 0.25], DARK),
    oval([-sideX - 0.05, eyeY], [0.06, 0.15], MINT),
    oval([sideX + 0.05, eyeY], [0.06, 0.15], MINT),
  ]
}

function drawBeanie({ headTop, headHalfWidth }: CharacterShape): ItemPart[] {
  const brim = headHalfWidth + 0.12
  const dome = arc(14, (angle) => [
    Math.cos(angle) * (headHalfWidth + 0.06),
    headTop - 0.1 + Math.sin(angle) * 0.5,
  ])
  const edge: Point[] = [
    [-brim, headTop - 0.2],
    [brim, headTop - 0.2],
    [brim, headTop],
    [-brim, headTop],
  ]
  return [
    polygon(dome, DARK),
    polygon(edge, '#46566a'),
    oval([0, headTop + 0.46], [0.13, 0.13], WHITE),
  ]
}

function drawCap({ headTop, headHalfWidth }: CharacterShape): ItemPart[] {
  const width = headHalfWidth + 0.1
  const dome = arc(14, (angle) => [
    Math.cos(angle) * width,
    headTop - 0.16 + Math.sin(angle) * 0.44,
  ])
  const visor: Point[] = [
    [-0.05, headTop - 0.2],
    [width + 0.36, headTop - 0.2],
    [width + 0.36, headTop - 0.08],
    [-0.05, headTop - 0.02],
  ]
  return [
    polygon(dome, BLUE),
    polygon(visor, '#1f5fc4'),
    oval([0, headTop + 0.1], [0.12, 0.1], WHITE),
  ]
}

function drawFlower({ headTop, headHalfWidth }: CharacterShape): ItemPart[] {
  const [centerX, centerY] = [headHalfWidth * 0.72, headTop - 0.1]
  const petals = Array.from({ length: 5 }, (_, index) => {
    const angle = index * 1.257 + 0.3
    const center: Point = [centerX + Math.cos(angle) * 0.17, centerY + Math.sin(angle) * 0.17]
    return oval(center, [0.13, 0.13], WHITE)
  })
  return [...petals, oval([centerX, centerY], [0.11, 0.11], '#ffb020')]
}

function drawPartyHat({ headTop }: CharacterShape): ItemPart[] {
  const base = headTop - 0.12
  const cone: Point[] = [
    [-0.34, base],
    [0.34, base],
    [0, base + 0.74],
  ]
  const lowStripe: Point[] = [
    [-0.24, base + 0.14],
    [0.2, base + 0.3],
  ]
  const highStripe: Point[] = [
    [-0.14, base + 0.38],
    [0.1, base + 0.5],
  ]
  return [
    polygon(cone, '#ff74b1'),
    line(lowStripe, 0.08, PALE_YELLOW),
    line(highStripe, 0.08, PALE_YELLOW),
    oval([0, base + 0.76], [0.13, 0.12], GOLD),
  ]
}

function drawCrown({ headTop }: CharacterShape): ItemPart[] {
  const base = headTop - 0.12
  const crown: Point[] = [
    [-0.34, base],
    [0.34, base],
    [0.42, base + 0.46],
    [0.19, base + 0.24],
    [0, base + 0.54],
    [-0.19, base + 0.24],
    [-0.42, base + 0.46],
  ]
  return [polygon(crown, GOLD), oval([0, base + 0.12], [0.07, 0.07], '#ff5a4e')]
}

function drawWizardHat({ headTop, headHalfWidth }: CharacterShape): ItemPart[] {
  const base = headTop - 0.12
  const width = headHalfWidth + 0.2
  const brim: Point[] = [
    [-width, base],
    [width, base],
    [width - 0.08, base + 0.13],
    [-width + 0.08, base + 0.13],
  ]
  const cone: Point[] = [
    [-0.38, base + 0.1],
    [0.38, base + 0.1],
    [0.12, base + 0.6],
    [0.3, base + 0.82],
    [-0.06, base + 0.74],
  ]
  const band: Point[] = [
    [-0.34, base + 0.18],
    [0.34, base + 0.18],
  ]
  return [polygon(brim, '#4b3a9e'), polygon(cone, '#6a55cf'), line(band, 0.08, GOLD)]
}

export const HATS: Record<Hat, (shape: CharacterShape) => ItemPart[]> = {
  headphones: drawHeadphones,
  beanie: drawBeanie,
  cap: drawCap,
  flower: drawFlower,
  party: drawPartyHat,
  crown: drawCrown,
  wizard: drawWizardHat,
}
