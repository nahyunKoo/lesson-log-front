import type { SpritePose } from './characterSprite'

export interface Floor {
  width: number
  height: number
  // 캐릭터가 발을 디딜 수 있는 위아래 끝 (높이에 대한 비율)
  top: number
  bottom: number
}

export interface Walker {
  index: number
  x: number
  y: number
  isFacingLeft: boolean
  action: 'idle' | 'run' | 'jump'
  target: { x: number; y: number }
  actionStartedAt: number
  nextActionAt: number
  wavesUntil: number
  stride: number
}

export const SIDE_MARGIN = 18
const RUN_SPEED = 20
const JUMP_MS = 960

function getFloorY({ height, top, bottom }: Floor, ratio: number): number {
  return (top + (bottom - top) * ratio) * height
}

function getFloorX({ width }: Floor, ratio: number): number {
  return SIDE_MARGIN + (width - SIDE_MARGIN * 2) * ratio
}

export function createWalker(index: number, floor: Floor): Walker {
  const x = getFloorX(floor, (index * 0.382 + 0.13) % 1)
  const y = getFloorY(floor, (index * 0.618 + 0.2) % 1)
  return {
    index,
    x,
    y,
    isFacingLeft: index % 2 === 0,
    action: 'idle',
    target: { x, y },
    actionStartedAt: 0,
    nextActionAt: 400 + ((index * 617) % 1800),
    wavesUntil: 0,
    stride: 0,
  }
}

export function placeAtCenter(walker: Walker, floor: Floor): void {
  Object.assign(walker, { x: floor.width / 2, y: getFloorY(floor, 1), isFacingLeft: false })
}

export function startJump(walker: Walker, time: number): void {
  walker.action = 'jump'
  walker.actionStartedAt = time
}

export function enterFromRight(walker: Walker, floor: Floor): void {
  walker.x = floor.width + 14
  walker.y = getFloorY(floor, 0.5)
  walker.target = { x: getFloorX(floor, 0.35 + Math.random() * 0.4), y: walker.y }
  walker.action = 'run'
}

function chooseNextAction(walker: Walker, floor: Floor, time: number): void {
  const choice = Math.random()
  walker.actionStartedAt = time
  if (choice < 0.6) {
    walker.action = 'run'
    walker.target = { x: getFloorX(floor, Math.random()), y: getFloorY(floor, Math.random()) }
  } else if (choice < 0.8) {
    walker.action = 'jump'
  } else {
    walker.wavesUntil = time + 1100
    walker.nextActionAt = time + 2600 + Math.random() * 3000
  }
}

function rest(walker: Walker, time: number): void {
  walker.action = 'idle'
  walker.nextActionAt = time + 700 + Math.random() * 2600
}

function run(walker: Walker, time: number, seconds: number): void {
  const dx = walker.target.x - walker.x
  const dy = walker.target.y - walker.y
  const distance = Math.hypot(dx, dy)
  if (distance < 1.5) {
    rest(walker, time)
    return
  }
  const move = Math.min(1, (RUN_SPEED * seconds) / distance)
  walker.x += dx * move
  walker.y += dy * move
  walker.stride += seconds * 9
  if (Math.abs(dx) > 2) walker.isFacingLeft = dx < 0
}

function keepApart(walker: Walker, others: Walker[], floor: Floor, seconds: number): void {
  others.forEach((other) => {
    const isClose = Math.abs(other.x - walker.x) < 25 && Math.abs(other.y - walker.y) < 12
    if (other === walker || !isClose) return
    const isRightSide = walker.x === other.x ? walker.index > other.index : walker.x > other.x
    const pushed = walker.x + (isRightSide ? 16 : -16) * seconds
    walker.x = Math.max(SIDE_MARGIN, Math.min(floor.width - SIDE_MARGIN, pushed))
  })
}

interface Frame {
  time: number
  seconds: number
  floor: Floor
  canWander: boolean
}

export function moveWalkers(walkers: Walker[], { time, seconds, floor, canWander }: Frame): void {
  walkers.forEach((walker) => {
    if (walker.x <= floor.width) keepApart(walker, walkers, floor, seconds)
    if (walker.action === 'run') run(walker, time, seconds)
    else if (walker.action === 'jump') {
      if (time - walker.actionStartedAt >= JUMP_MS) rest(walker, time)
    } else if (canWander && time > walker.nextActionAt) chooseNextAction(walker, floor, time)
  })
}

export function getPose(walker: Walker, time: number): SpritePose {
  const runningStep = Math.floor(walker.stride) % 2 === 0 ? 1 : 2
  return {
    step: walker.action === 'run' ? runningStep : 0,
    isBlinking: (time + walker.index * 911) % 3900 < 130,
    isWaving: walker.wavesUntil > time && Math.floor(time / 180) % 2 === 0,
  }
}

export function getLift(walker: Walker, time: number): number {
  if (walker.action === 'jump') {
    const progress = ((time - walker.actionStartedAt) / JUMP_MS) * 2
    return Math.round(Math.abs(Math.sin(progress * Math.PI)) * 9)
  }
  return walker.action === 'idle' && Math.sin(time / 430 + walker.index) > 0.55 ? 1 : 0
}
