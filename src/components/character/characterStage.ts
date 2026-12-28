import type { Character } from '../../types/character'
import type { Place } from '../../types/group'
import { getCharacterLook } from './characterLook'
import {
  createWalker,
  enterFromRight,
  type Floor,
  getLift,
  getPose,
  moveWalkers,
  placeAtCenter,
  startJump,
  type Walker,
} from './characterMotion'
import { spreadOut } from './characterSpacing'
import { getSprite } from './characterSprite'
import { SPRITE_WIDTH } from './pixelMap'
import { drawPlace, getShadowColor } from './places/drawPlace'

const FOOT_ROW = 30
const FIRST_SPREADS = 80

export interface CharacterSpot {
  id: string
  x: number
  y: number
}

export interface StageOptions {
  place: Place
  pixelSize?: number
  // roam은 뛰어놀고, alone은 가운데 혼자 서고, apart는 서로 겹치지 않게 뛰어논다.
  arrangement?: 'roam' | 'alone' | 'apart'
  floorTop?: number
  floorBottom?: number
  // 아래 바에 가려지는 높이(px). 캐릭터가 그 위에서만 논다.
  bottomSpace?: number
  onMove?: (spots: CharacterSpot[]) => void
}

export interface Stage {
  setStudents: (students: Character[]) => void
  jump: (id: string) => void
  stop: () => void
}

function drawWalker(
  context: CanvasRenderingContext2D,
  { student, walker, time }: { student: Character; walker: Walker; time: number },
): void {
  const left = Math.round(walker.x) - SPRITE_WIDTH / 2
  const top = Math.round(walker.y) - FOOT_ROW
  const sprite = getSprite(getCharacterLook(student), getPose(walker, time))

  context.fillRect(left + 7, top + 28, 16, 2)
  context.fillRect(left + 9, top + 27, 12, 4)
  context.save()
  if (walker.isFacingLeft) {
    context.translate(left * 2 + SPRITE_WIDTH, 0)
    context.scale(-1, 1)
  }
  context.drawImage(sprite, left, top - getLift(walker, time))
  context.restore()
}

export function createStage(canvas: HTMLCanvasElement, options: StageOptions): Stage {
  const { place, pixelSize = 2, arrangement = 'roam', bottomSpace, onMove } = options
  const context = canvas.getContext('2d')
  const isStill = matchMedia('(prefers-reduced-motion: reduce)').matches
  const background = document.createElement('canvas')
  const walkers = new Map<string, Walker>()
  const floor: Floor = {
    width: 0,
    height: 0,
    top: options.floorTop ?? 0.74,
    bottom: options.floorBottom ?? 0.95,
  }
  let students: Character[] = []
  let hasOpened = false
  let frameId = 0
  let lastTime = 0

  const placeStudents = () => {
    ;[...walkers.keys()]
      .filter((id) => !students.some((student) => student.id === id))
      .forEach((id) => walkers.delete(id))
    students.forEach(({ id }, index) => {
      if (walkers.has(id)) return
      const walker = createWalker(index, floor)
      if (arrangement === 'alone') placeAtCenter(walker, floor)
      else if (hasOpened && !isStill) enterFromRight(walker, floor)
      walkers.set(id, walker)
    })
    hasOpened = true
  }

  const fitToParent = () => {
    const width = Math.ceil((canvas.parentElement?.clientWidth ?? 0) / pixelSize)
    const height = Math.ceil((canvas.parentElement?.clientHeight ?? 0) / pixelSize)
    if (width === 0 || height === 0 || (width === floor.width && height === floor.height)) return

    Object.assign(floor, { width, height })
    if (bottomSpace) floor.bottom = 1 - bottomSpace / pixelSize / height
    Object.assign(canvas, { width, height })
    Object.assign(background, { width, height })
    canvas.style.width = `${width * pixelSize}px`
    canvas.style.height = `${height * pixelSize}px`
    drawPlace(background, place)
    walkers.clear()
    hasOpened = false
    placeStudents()
    if (arrangement !== 'apart') return
    for (let count = 0; count < FIRST_SPREADS; count += 1) {
      spreadOut([...walkers.values()], floor, 0.5)
    }
  }

  const move = (time: number) => {
    const seconds = Math.min(0.05, (time - lastTime) / 1000)
    const moving = [...walkers.values()]
    moveWalkers(moving, { time, seconds, floor, canWander: arrangement !== 'alone' })
    if (arrangement === 'apart') spreadOut(moving, floor, 0.25)
  }

  const draw = (time: number) => {
    if (!context) return
    context.drawImage(background, 0, 0)
    context.fillStyle = getShadowColor(place)
    ;[...walkers]
      .sort(([, a], [, b]) => a.y - b.y)
      .forEach(([id, walker]) => {
        const student = students.find((item) => item.id === id) ?? { id }
        drawWalker(context, { student, walker, time })
      })
  }

  const animate = (time: number) => {
    frameId = requestAnimationFrame(animate)
    fitToParent()
    if (floor.width === 0) return

    if (!isStill) move(time)
    lastTime = time
    draw(isStill ? 1000 : time)
    onMove?.([...walkers].map(([id, { x, y }]) => ({ id, x: x * pixelSize, y: y * pixelSize })))
  }
  frameId = requestAnimationFrame(animate)

  return {
    setStudents(nextStudents) {
      students = nextStudents
      if (floor.width > 0) placeStudents()
    },
    jump(id) {
      const walker = walkers.get(id)
      if (walker && !isStill) startJump(walker, performance.now())
    },
    stop: () => cancelAnimationFrame(frameId),
  }
}
