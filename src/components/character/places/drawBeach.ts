import {
  type Brush,
  drawCloud,
  drawDisc,
  drawGround,
  type PlaceSize,
  repeat,
  scatter,
} from './brush'

function drawSea(brush: Brush, { width, horizon }: PlaceSize): void {
  const top = horizon - 20
  brush(0, top, width, 40, '#3fa7d8')
  brush(0, top, width, 1, '#8fd3ef')
  repeat(34, (index) => {
    const color = index % 2 === 0 ? '#2f93c6' : '#74c6e8'
    const [x, y] = [scatter(index) * width, top + 3 + scatter(index + 9) * 17]
    brush(x, y, 3 + scatter(index + 2) * 9, 1, color)
  })
  brush(width * 0.3, top - 3, 14, 4, '#d9604c')
  repeat(11, (row) => brush(width * 0.3 + 6, top - 14 + row, 1 + row * 0.7, 1, '#ffffff'))
}

function drawLighthouse(brush: Brush, x: number, y: number): void {
  repeat(9, (row) => {
    brush(x - 13 - row, y - 1 + row, 28 + row * 2, 1, row < 3 ? '#8fbf74' : '#9b8f80')
  })
  repeat(30, (row) => {
    const color = Math.floor(row / 6) % 2 === 0 ? '#ffffff' : '#e2574c'
    brush(x - 4 - row / 12, y - 30 + row, 9 + row / 6, 1, color)
  })
  brush(x - 5, y - 33, 11, 3, '#44606b')
  brush(x - 3, y - 38, 7, 5, '#ffe58a')
  brush(x - 4, y - 41, 9, 3, '#e2574c')
}

function drawParasol(brush: Brush, x: number, y: number): void {
  brush(x - 1, y, 2, 27, '#a8683a')
  repeat(9, (row) => {
    brush(x - 4 - row * 1.6, y - 2 + row, 8 + row * 3.2, 1, '#ff7d5c')
    brush(x - 1 - row * 0.5, y - 2 + row, 3 + row, 1, '#ffffff')
  })
}

export function drawBeach(brush: Brush, size: PlaceSize): void {
  const { width, height, horizon } = size
  brush(0, 0, width, height, '#aee4fb')
  drawDisc(brush, width * 0.66, 17, 7, '#fff0a8')
  drawCloud(brush, width * 0.42, 12)
  drawCloud(brush, width - 30, 26)
  drawSea(brush, size)
  drawLighthouse(brush, width - 26, horizon - 20)
  drawGround(brush, size, ['#f7dfa4', '#ffffff', '#ebcb86', '#fdeec4'])
  repeat(Math.ceil(width / 2), (index) => {
    brush(index * 2, horizon - 1 + Math.sin(index * 0.24) * 1.5, 2, 3, '#ffffff')
  })
  drawParasol(brush, 21, horizon - 20)
}
