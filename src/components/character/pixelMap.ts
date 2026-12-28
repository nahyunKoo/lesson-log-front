import { PIXEL, type Point } from './shapes/geometry'

export const SPRITE_WIDTH = 30
export const SPRITE_HEIGHT = 36
export const CENTER = SPRITE_WIDTH / 2
export const TOP = 1.62

export type PixelMap = Map<string, string>

export function shade(color: string, amount: number): string {
  const channels = [1, 3, 5].map((start) => parseInt(color.slice(start, start + 2), 16))
  const shaded = channels.map((value) =>
    Math.round(amount < 0 ? value * (1 + amount) : value + (255 - value) * amount)
      .toString(16)
      .padStart(2, '0'),
  )
  return `#${shaded.join('')}`
}

export function toKey(column: number, row: number): string {
  return `${column},${row}`
}

export function toPoint(column: number, row: number): Point {
  return [(column + 0.5 - CENTER) * PIXEL, TOP - (row + 0.5) * PIXEL]
}

export function forEachPixel(visit: (column: number, row: number) => void): void {
  for (let row = 0; row < SPRITE_HEIGHT; row += 1) {
    for (let column = 0; column < SPRITE_WIDTH; column += 1) visit(column, row)
  }
}

export function drawOutline(pixels: PixelMap, ink: string): void {
  const body = new Set(pixels.keys())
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

function readPixels(pixels: PixelMap) {
  return [...pixels].map(([key, color]) => {
    const [column = 0, row = 0] = key.split(',').map(Number)
    return { column, row, color }
  })
}

export function toCanvas(pixels: PixelMap, width: number, height: number): HTMLCanvasElement {
  const canvas = document.createElement('canvas')
  Object.assign(canvas, { width, height })
  const context = canvas.getContext('2d')
  readPixels(pixels).forEach(({ column, row, color }) => {
    if (!context) return
    context.fillStyle = color
    context.fillRect(column, row, 1, 1)
  })
  return canvas
}

export function toCroppedCanvas(pixels: PixelMap): HTMLCanvasElement {
  const spots = readPixels(pixels)
  const columns = spots.map(({ column }) => column)
  const rows = spots.map(({ row }) => row)
  const [left, top] = [Math.min(...columns), Math.min(...rows)]
  const moved = spots.map(({ column, row, color }): [string, string] => [
    toKey(column - left, row - top),
    color,
  ])
  return toCanvas(new Map(moved), Math.max(...columns) - left + 1, Math.max(...rows) - top + 1)
}
