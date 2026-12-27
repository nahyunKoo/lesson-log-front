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

function drawFence(brush: Brush, { width, horizon }: PlaceSize): void {
  repeat(9, (index) => {
    const x = index * 17 + 4
    if (x >= width * 0.36) return
    brush(x, horizon + 1, 2, 8, '#ffffff')
    brush(x - 4, horizon + 3, 14, 2, '#ffffff')
  })
}

function drawWindmill(brush: Brush, x: number, y: number): void {
  repeat(24, (row) => {
    brush(x - 5 - row / 6, y - 24 + row, 10 + row / 3, 1, row % 6 < 3 ? '#fff7e6' : '#f0dfc0')
  })
  brush(x - 6, y - 28, 12, 4, '#d9604c')
  brush(x - 4, y - 30, 8, 2, '#d9604c')
  brush(x - 2, y - 7, 5, 7, '#8a5a3c')
  repeat(12, (index) => {
    const reach = index + 3
    const [size, color] = reach > 5 ? [3, '#ffffff'] : [2, '#8a6a50']
    for (const [dx, dy] of [
      [1, 1],
      [-1, 1],
      [1, -1],
      [-1, -1],
    ] as const) {
      brush(x + dx * reach - 1, y - 23 + dy * reach - 1, size, 2, color)
    }
  })
  drawDisc(brush, x, y - 23, 2, '#8a5a3c')
}

export function drawMeadow(brush: Brush, size: PlaceSize): void {
  const { width, height, horizon } = size
  brush(0, 0, width, height, '#c9ecff')
  drawCloud(brush, width * 0.5, 9)
  drawCloud(brush, width - 34, 20)
  drawHills(brush, size, {
    height: 30,
    frequency: 0.03,
    phase: 1,
    color: '#a9dba0',
    edge: '#c4ebb5',
  })
  drawHills(brush, size, {
    height: 17,
    frequency: 0.05,
    phase: 2.4,
    color: '#83c57c',
    edge: '#a2d991',
  })
  repeat(Math.ceil(width / 23), (index) => {
    const x = 6 + index * 23
    const colors: [string, string, string] = ['#4f9f5d', '#6dba70', '#7a5a3c']
    drawRoundTree(brush, { x: x + scatter(x) * 9, y: horizon + 1, radius: 4, colors })
  })
  drawGround(brush, size, ['#9ad67f', '#b9e89b', '#84c56d', '#b4e597'])
  drawFence(brush, size)
  drawWindmill(brush, width - 30, horizon + 3)
}
