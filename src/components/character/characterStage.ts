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
  type Walker,
} from './characterMotion'
import { getSprite, SPRITE_WIDTH } from './characterSprite'
import { drawPlace, getShadowColor } from './places/drawPlace'

const PIXEL_SIZE = 2
const FOOT_ROW = 30

export interface Stage {
  setStudents: (students: Character[]) => void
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

export function createStage(canvas: HTMLCanvasElement, place: Place): Stage {
  const context = canvas.getContext('2d')
  const isStill = matchMedia('(prefers-reduced-motion: reduce)').matches
  const background = document.createElement('canvas')
  const walkers = new Map<string, Walker>()
  const floor: Floor = { width: 0, height: 0 }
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
      if (hasOpened && !isStill) enterFromRight(walker, floor)
      walkers.set(id, walker)
    })
    hasOpened = true
  }

  const fitToParent = () => {
    const width = Math.ceil((canvas.parentElement?.clientWidth ?? 0) / PIXEL_SIZE)
    const height = Math.ceil((canvas.parentElement?.clientHeight ?? 0) / PIXEL_SIZE)
    if (width === 0 || height === 0 || (width === floor.width && height === floor.height)) return

    Object.assign(floor, { width, height })
    Object.assign(canvas, { width, height })
    Object.assign(background, { width, height })
    canvas.style.width = `${width * PIXEL_SIZE}px`
    canvas.style.height = `${height * PIXEL_SIZE}px`
    drawPlace(background, place)
    walkers.clear()
    hasOpened = false
    placeStudents()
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

    const seconds = Math.min(0.05, (time - lastTime) / 1000)
    lastTime = time
    if (!isStill) moveWalkers([...walkers.values()], { time, seconds, floor })
    draw(isStill ? 1000 : time)
  }
  frameId = requestAnimationFrame(animate)

  return {
    setStudents(nextStudents) {
      students = nextStudents
      if (floor.width > 0) placeStudents()
    },
    stop: () => cancelAnimationFrame(frameId),
  }
}
