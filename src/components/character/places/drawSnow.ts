import { type Brush, drawCloud, drawDisc, type PlaceSize, repeat, scatter } from './brush'

const SNOW = '#ffffff'

interface Pine {
  x: number
  y: number
  size: number
  color: string
}

function drawPine(brush: Brush, { x, y, size, color }: Pine): void {
  brush(x - 1, y - 5, 2, 5, '#537c85')
  repeat(3, (layer) => {
    repeat(size + layer, (row) => {
      const top = y - 2 - 3 * size + layer * size + row
      brush(x - row, top, 2 * row + 1, 2, row < size - 2 ? '#f4fcff' : color)
    })
  })
}

function drawMountains(brush: Brush, { width, horizon }: PlaceSize): void {
  repeat(Math.ceil(width / 2), (index) => {
    const x = index * 2
    const wave = Math.abs(Math.sin(x * 0.045 + 1)) * horizon * 0.31
    const height = Math.floor(10 + wave + Math.sin(x * 0.14) * 3)
    brush(x, horizon - height, 2, height, '#96c4e6')
    const snowHeight = Math.max(2, height - 15)
    brush(x, horizon - height, 2, snowHeight, x % 32 < 16 ? '#edfaff' : '#d9f3ff')
  })
}

function drawCabin(brush: Brush, x: number, y: number): void {
  brush(x, y, 24, 11, '#bc7359')
  brush(x + 3, y + 4, 5, 7, '#835451')
  brush(x + 13, y + 3, 7, 5, '#ffe59d')
  brush(x + 16, y + 3, 1, 5, '#915948')
  brush(x + 17, y - 10, 4, 8, '#99544b')
  repeat(8, (row) => {
    const roof = row < 2 ? '#804954' : '#dc6654'
    brush(x - 3 + row, y - row, 30 - row * 2, 2, row < 5 ? roof : SNOW)
  })
  repeat(4, (index) => brush(x + 18 + index * 2, y - 14 - index * 3, 3 + index, 2, SNOW))
}

export function drawSnow(brush: Brush, size: PlaceSize): void {
  const { width, height, horizon } = size
  brush(0, 0, width, height, '#bde6ff')
  drawCloud(brush, 12, 11)
  drawCloud(brush, width * 0.46, 7)
  drawCloud(brush, width - 32, 16)
  drawDisc(brush, width * 0.72, 12, 6, '#fff4bd')
  drawMountains(brush, size)
  repeat(Math.ceil(width / 5), (index) => {
    const x = index * 5
    drawPine(brush, { x, y: horizon, size: 2 + Math.floor(scatter(x) * 3), color: '#72aab7' })
  })

  brush(0, horizon - 2, width, height, SNOW)
  brush(0, horizon + 2, width, height, '#c5edf6')
  repeat(65, (index) => {
    const y = horizon + 3 + scatter(index + 71) * (height - horizon)
    const color = index % 2 === 0 ? '#b0e4f0' : '#e4faff'
    brush(scatter(index) * width, y, 3 + scatter(index + 1) * 11, 1, color)
  })
  drawCabin(brush, width - 41, horizon - 11)
  for (const x of [2, 24, 13, width - 11, width - 1]) {
    drawPine(brush, { x, y: horizon + 3, size: x === 13 ? 10 : 7, color: '#407e89' })
  }
  repeat(34, (index) => brush(scatter(index + 79) * width, scatter(index) * horizon, 1, 1, SNOW))
}
