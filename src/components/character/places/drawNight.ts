import {
  type Brush,
  drawDisc,
  drawGround,
  drawHills,
  type PlaceSize,
  repeat,
  scatter,
} from './brush'

function drawStars(brush: Brush, { width, horizon }: PlaceSize): void {
  repeat(46, (index) => {
    const color = index % 4 === 0 ? '#fff3c4' : '#aebcf0'
    brush(scatter(index) * width, scatter(index + 31) * horizon * 0.8, 1, 1, color)
  })
}

function drawMoon(brush: Brush, centerX: number, centerY: number): void {
  repeat(17 * 17, (index) => {
    const [x, y] = [(index % 17) - 8, Math.floor(index / 17) - 8]
    const isInside = x * x + y * y < 66 && (x + 5) ** 2 + (y + 2) ** 2 > 50
    if (isInside) brush(centerX + x, centerY + y, 1, 1, '#ffe9a8')
  })
}

function drawPines(brush: Brush, { width, horizon }: PlaceSize): void {
  repeat(Math.ceil(width / 7), (index) => {
    const x = index * 7
    const height = 8 + Math.floor(scatter(x) * 7)
    repeat(height, (row) => {
      brush(x - row / 2.5, horizon - height + row, row / 1.25 + 1, 1, '#22345f')
    })
  })
}

function drawCabin(brush: Brush, x: number, y: number): void {
  brush(x - 13, y - 15, 28, 15, '#7d5040')
  brush(x - 13, y - 12, 28, 1, '#6a4235')
  brush(x - 13, y - 7, 28, 1, '#6a4235')
  repeat(9, (row) => brush(x - 17 + row * 1.5, y - 16 - row, 36 - row * 3, 1, '#4a3140'))
  brush(x - 9, y - 11, 7, 6, '#ffd77a')
  brush(x + 3, y - 11, 7, 11, '#4a3140')
}

function drawCampfire(brush: Brush, x: number, y: number): void {
  drawDisc(brush, x, y, 9, 'rgba(255, 190, 90, 0.16)')
  brush(x - 6, y + 1, 12, 2, '#7a4a34')
  brush(x - 3, y - 5, 6, 6, '#ff8a3c')
  brush(x - 2, y - 8, 3, 4, '#ffb84a')
  brush(x - 1, y - 3, 3, 4, '#fff0a8')
}

export function drawNight(brush: Brush, size: PlaceSize): void {
  const { width, height, horizon } = size
  brush(0, 0, width, height, '#1d2a58')
  brush(0, horizon * 0.5, width, horizon, '#2a3a70')
  drawStars(brush, size)
  drawMoon(brush, width * 0.7, 19)
  drawHills(brush, size, {
    height: 32,
    frequency: 0.032,
    phase: 2,
    color: '#34467e',
    edge: '#4a5e9a',
  })
  drawPines(brush, size)
  drawGround(brush, size, ['#3d5a78', '#5b7c98', '#4c6d8b', '#34506c'])
  drawCabin(brush, width - 34, horizon + 3)
  drawCampfire(brush, 26, horizon + 12)
}
