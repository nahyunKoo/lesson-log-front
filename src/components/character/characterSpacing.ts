import { type Floor, SIDE_MARGIN, type Walker } from './characterMotion'

const GAP_X = 34
const GAP_Y = 44

interface Push {
  gapY: number
  rate: number
}

function pushApart(first: Walker, second: Walker, { gapY, rate }: Push): void {
  const [dx, dy] = [second.x - first.x, second.y - first.y]
  const [overlapX, overlapY] = [GAP_X - Math.abs(dx), gapY - Math.abs(dy)]
  if (overlapX <= 0 || overlapY <= 0) return

  if (overlapX / GAP_X < overlapY / gapY) {
    const move = (dx < 0 ? -1 : 1) * overlapX * rate
    first.x -= move
    second.x += move
  } else {
    const move = (dy < 0 ? -1 : 1) * overlapY * rate
    first.y -= move
    second.y += move
  }
}

export function spreadOut(walkers: Walker[], floor: Floor, rate: number): void {
  // 낮은 화면에서도 두 줄로 설 수 있게 간격을 줄인다.
  const gapY = Math.min(GAP_Y, floor.height * (floor.bottom - floor.top))
  walkers.forEach((walker, index) => {
    walkers.slice(index + 1).forEach((other) => pushApart(walker, other, { gapY, rate }))
  })
  walkers.forEach((walker) => {
    walker.x = Math.max(SIDE_MARGIN, Math.min(floor.width - SIDE_MARGIN, walker.x))
    walker.y = Math.max(floor.height * floor.top, Math.min(floor.height * floor.bottom, walker.y))
  })
}
