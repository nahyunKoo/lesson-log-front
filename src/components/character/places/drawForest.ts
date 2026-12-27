import {
  type Brush,
  drawCloud,
  drawDisc,
  drawGround,
  drawHills,
  drawRoundTree,
  type PlaceSize,
  repeat,
  scatter,
} from './brush'

const TRUNK = '#6b4a35'
const LEAVES: [leaf: string, light: string][] = [
  ['#c9542f', '#e4753f'],
  ['#d98a2b', '#f2ab45'],
  ['#a9432c', '#c9603c'],
  ['#c79a2e', '#e3bd4c'],
]

function drawTrees(brush: Brush, { width, horizon }: PlaceSize): void {
  repeat(Math.ceil(width / 11), (index) => {
    const x = 2 + index * 11
    const [leaf, light] = LEAVES[Math.floor(scatter(x) * LEAVES.length)] ?? ['#c9542f', '#e4753f']
    const radius = 5 + Math.floor(scatter(x + 3) * 3)
    drawRoundTree(brush, { x, y: horizon, radius, colors: [leaf, light, TRUNK] })
  })
}

function drawTent(brush: Brush, x: number, y: number): void {
  repeat(20, (row) => {
    brush(x - row, y - 20 + row, row * 2 + 1, 1, '#2f8f86')
    brush(x - row, y - 20 + row, Math.max(1, row * 0.7), 1, '#46b0a4')
  })
  repeat(13, (row) => brush(x - row * 0.4, y - 13 + row, row * 0.8 + 1, 1, '#17504c'))
}

export function drawForest(brush: Brush, size: PlaceSize): void {
  const { width, height, horizon } = size
  brush(0, 0, width, height, '#ffe6c2')
  drawDisc(brush, width * 0.7, 20, 8, '#ffc77a')
  drawCloud(brush, width * 0.5, 10)
  drawHills(brush, size, {
    height: 34,
    frequency: 0.028,
    phase: 0.6,
    color: '#e8b98a',
    edge: '#f2cba0',
  })
  drawTrees(brush, size)
  drawGround(brush, size, ['#d9a25f', '#ecc07e', '#c98d4a', '#e9bb7a', '#c9542f', '#f2ab45'])
  drawTent(brush, width - 32, horizon + 7)
  drawRoundTree(brush, { x: 4, y: horizon + 4, radius: 9, colors: ['#c9542f', '#e4753f', TRUNK] })
  drawRoundTree(brush, { x: 20, y: horizon + 4, radius: 7, colors: ['#c9542f', '#e4753f', TRUNK] })
}
