import type { CharacterLook } from '../../types/character'
import { getAccessoryParts } from './characterAccessories'
import { CHARACTER_SHAPES, type Point } from './characterShapes'

export const SPRITE_WIDTH = 30
const SPRITE_HEIGHT = 36

const CENTER = SPRITE_WIDTH / 2
const UNIT = 2.9 / SPRITE_WIDTH
const TOP = 1.62
const EYE = '#1d2433'

export interface SpritePose {
  step: 0 | 1 | 2
  isBlinking: boolean
  isWaving: boolean
}

type PixelMap = Map<string, string>

function shade(color: string, amount: number): string {
  const channels = [1, 3, 5].map((start) => parseInt(color.slice(start, start + 2), 16))
  const shaded = channels.map((value) =>
    Math.round(amount < 0 ? value * (1 + amount) : value + (255 - value) * amount)
      .toString(16)
      .padStart(2, '0'),
  )
  return `#${shaded.join('')}`
}

const toKey = (column: number, row: number) => `${column},${row}`
const toPoint = (column: number, row: number): Point => [
  (column + 0.5 - CENTER) * UNIT,
  TOP - (row + 0.5) * UNIT,
]

function forEachPixel(visit: (column: number, row: number) => void): void {
  for (let row = 0; row < SPRITE_HEIGHT; row += 1) {
    for (let column = 0; column < SPRITE_WIDTH; column += 1) visit(column, row)
  }
}

function drawBody(pixels: PixelMap, { shape, color }: CharacterLook): void {
  const { getDistance } = CHARACTER_SHAPES[shape]
  const [dark, light] = [shade(color, -0.28), shade(color, 0.38)]

  forEachPixel((column, row) => {
    const [x, y] = toPoint(column, row)
    if (getDistance(x, y) >= 0) return

    const isShadow =
      getDistance(x + 0.13, y - 0.17) > 0 || (getDistance(x - 0.12, y - 0.2) > 0 && y < -0.2)
    const isLit = getDistance(x - 0.16, y + 0.17) > 0 && x < 0.1
    const lit = isLit ? light : color
    pixels.set(toKey(column, row), isShadow ? dark : lit)
  })
}

function drawFeet(pixels: PixelMap, color: string, step: SpritePose['step']): void {
  const [dark, ink] = [shade(color, -0.28), shade(color, -0.68)]
  const ground = Math.round((TOP + 0.93) / UNIT)
  const slide = { 0: 0, 1: -1, 2: 1 }[step]
  const feet: Point[] = [
    [9 + slide, ground - (step === 1 ? 2 : 0)],
    [16 + slide, ground - (step === 2 ? 2 : 0)],
  ]

  feet.forEach(([left, top]) => {
    for (let index = 0; index < 15; index += 1) {
      const [column, row] = [index % 5, Math.floor(index / 5)]
      if (row === 0 && column > 3) continue
      pixels.set(toKey(left + column, top + row), row === 2 ? ink : dark)
    }
  })
}

function drawWavingHand(pixels: PixelMap, { shape, color }: CharacterLook): void {
  const side = Math.round(CENTER + CHARACTER_SHAPES[shape].sideX / UNIT)
  for (let index = 0; index < 5; index += 1) {
    const column = side + Math.min(3, index >> 1)
    pixels.set(toKey(column, 14 - index), shade(color, -0.28))
    pixels.set(toKey(column + 1, 14 - index), color)
  }
}

function drawOutline(pixels: PixelMap, color: string): void {
  const body = new Set(pixels.keys())
  const ink = shade(color, -0.68)
  forEachPixel((column, row) => {
    if (body.has(toKey(column, row))) return
    const neighbors = [
      toKey(column + 1, row),
      toKey(column - 1, row),
      toKey(column, row + 1),
      toKey(column, row - 1),
    ]
    if (neighbors.some((key) => body.has(key))) pixels.set(toKey(column, row), ink)
  })
}

function drawFace(pixels: PixelMap, { shape, color }: CharacterLook, isBlinking: boolean): void {
  const { eyeGap, eyeY } = CHARACTER_SHAPES[shape]
  const offset = Math.round(eyeGap / UNIT) + 1
  const eyeRow = Math.round((TOP - eyeY) / UNIT)
  const cheek = shade('#ff7a8a', ['#ff74b1', '#ff6242'].includes(color) ? -0.12 : 0.1)

  for (const left of [CENTER - offset - 1, CENTER + offset - 1]) {
    for (let index = 0; index < 8; index += 1) {
      const [column, row] = [index % 2, Math.floor(index / 2)]
      if (isBlinking && row !== 2) continue
      const isSparkle = index === 0 && !isBlinking
      pixels.set(toKey(left + column, eyeRow - 2 + row), isSparkle ? '#ffffff' : EYE)
    }
  }
  pixels.set(toKey(CENTER - 1, eyeRow + 3), EYE)
  pixels.set(toKey(CENTER, eyeRow + 3), EYE)

  const cheekColumns = [
    CENTER - offset - 3,
    CENTER - offset - 2,
    CENTER + offset + 1,
    CENTER + offset + 2,
  ]
  cheekColumns.forEach((column) => {
    const key = toKey(column, eyeRow + 2)
    if (pixels.has(key)) pixels.set(key, cheek)
  })
}

function drawAccessory(pixels: PixelMap, look: CharacterLook): void {
  getAccessoryParts(look).forEach(({ color, covers }) => {
    forEachPixel((column, row) => {
      if (covers(toPoint(column, row))) pixels.set(toKey(column, row), color)
    })
  })
}

const cachedSprites = new Map<string, HTMLCanvasElement>()

export function getSprite(look: CharacterLook, pose: SpritePose): HTMLCanvasElement {
  const cacheKey = JSON.stringify([look, pose])
  const cached = cachedSprites.get(cacheKey)
  if (cached) return cached

  const pixels: PixelMap = new Map()
  drawBody(pixels, look)
  drawFeet(pixels, look.color, pose.step)
  if (pose.isWaving) drawWavingHand(pixels, look)
  drawOutline(pixels, look.color)
  drawFace(pixels, look, pose.isBlinking)
  drawAccessory(pixels, look)

  const canvas = document.createElement('canvas')
  canvas.width = SPRITE_WIDTH
  canvas.height = SPRITE_HEIGHT
  const context = canvas.getContext('2d')
  pixels.forEach((color, key) => {
    const [column = 0, row = 0] = key.split(',').map(Number)
    if (!context) return
    context.fillStyle = color
    context.fillRect(column, row, 1, 1)
  })
  cachedSprites.set(cacheKey, canvas)
  return canvas
}

const STANDING: SpritePose = { step: 0, isBlinking: false, isWaving: false }

export function getFaceUrl(look: CharacterLook): string {
  return getSprite(look, STANDING).toDataURL()
}
