export type Brush = (
  ...args: [x: number, y: number, width: number, height: number, color: string]
) => void

export interface PlaceSize {
  width: number
  height: number
  horizon: number
}

export function createBrush(context: CanvasRenderingContext2D): Brush {
  return (...[x, y, width, height, color]) => {
    context.fillStyle = color
    context.fillRect(Math.floor(x), Math.floor(y), Math.ceil(width), Math.ceil(height))
  }
}

// 다시 그려도 나무와 별이 같은 자리에 있도록 번호마다 정해진 값을 쓴다.
export function scatter(seed: number): number {
  const value = Math.sin(seed * 127.1) * 43758.5453
  return value - Math.floor(value)
}

export function repeat(count: number, draw: (index: number) => void): void {
  for (let index = 0; index < count; index += 1) draw(index)
}

export function drawDisc(
  brush: Brush,
  ...[x, y, radius, color]: [x: number, y: number, radius: number, color: string]
): void {
  repeat(radius * 2 + 1, (index) => {
    const row = index - radius
    const half = Math.round(Math.sqrt(radius * radius - row * row + radius * 0.6))
    brush(x - half, y + row, half * 2, 1, color)
  })
}

export function drawCloud(brush: Brush, x: number, y: number): void {
  brush(x, y, 25, 2, '#ffffff')
  brush(x + 5, y - 2, 15, 2, '#ffffff')
  brush(x + 9, y - 4, 7, 2, '#ffffff')
}

interface Hills {
  height: number
  frequency: number
  phase: number
  color: string
  edge: string
}

export function drawHills(brush: Brush, { width, horizon }: PlaceSize, hills: Hills): void {
  repeat(Math.ceil(width / 2), (index) => {
    const x = index * 2
    const wave = Math.abs(Math.sin(x * hills.frequency + hills.phase))
    const height = Math.floor(hills.height * (0.45 + 0.55 * wave))
    brush(x, horizon - height, 2, height, hills.color)
    brush(x, horizon - height, 2, 2, hills.edge)
  })
}

interface RoundTree {
  x: number
  y: number
  radius: number
  colors: [leaf: string, light: string, trunk: string]
}

export function drawRoundTree(brush: Brush, { x, y, radius, colors }: RoundTree): void {
  const [leaf, light, trunk] = colors
  brush(x - 1, y - 6, 3, 6, trunk)
  drawDisc(brush, x, y - 6 - radius, radius, leaf)
  drawDisc(brush, x - 1, y - 8 - radius, Math.max(1, radius - 3), light)
}

export function drawGround(
  brush: Brush,
  { width, height, horizon }: PlaceSize,
  [ground, edge, ...specks]: [ground: string, edge: string, ...specks: string[]],
): void {
  brush(0, horizon, width, height, ground)
  brush(0, horizon, width, 2, edge)
  repeat(60, (index) => {
    const color = specks[index % specks.length] ?? edge
    const y = horizon + 4 + scatter(index + 71) * (height - horizon - 5)
    brush(scatter(index) * width, y, 2 + scatter(index + 1) * 8, 1, color)
  })
}
