import type { CharacterLook } from '../../types/character'
import type { Place } from '../../types/group'
import { getSprite, SPRITE_WIDTH } from '../character/characterSprite'
import { drawPlace } from '../character/places/drawPlace'
import { createLogo } from './pixelLogo'

const PLACES: Place[] = ['beach', 'forest', 'meadow']
const BLEND_WIDTH = 44
const RUN_SECONDS = 3.3
const ENTER_SECONDS = 0.9
const HOP_SECONDS = 0.6
const FOOT_ROW = 30

export const SCENE_SECONDS = 4.4

interface Runner {
  look: CharacterLook
  x: number
  y: number
}

const RUNNERS: Runner[] = [
  { look: { shape: 'penguin', color: '#3f74b8', accessory: null }, x: 0.12, y: 0.7 },
  { look: { shape: 'bean', color: '#14b887', accessory: 'headphones' }, x: 0.5, y: 0.72 },
  { look: { shape: 'cat', color: '#ffc02b', accessory: null }, x: 0.88, y: 0.72 },
  { look: { shape: 'bunny', color: '#ff74b1', accessory: null }, x: 0.3, y: 0.8 },
  { look: { shape: 'dino', color: '#14b887', accessory: null }, x: 0.7, y: 0.82 },
]

interface Size {
  width: number
  height: number
}

function drawFadedPlace({ width, height }: Size, place: Place): HTMLCanvasElement {
  const canvas = document.createElement('canvas')
  Object.assign(canvas, { width, height })
  drawPlace(canvas, place)
  const context = canvas.getContext('2d')
  if (!context) return canvas

  const fade = context.createLinearGradient(0, 0, BLEND_WIDTH, 0)
  fade.addColorStop(0, 'transparent')
  fade.addColorStop(1, 'black')
  context.globalCompositeOperation = 'destination-in'
  context.fillStyle = fade
  context.fillRect(0, 0, width, height)
  return canvas
}

function drawRoad({ width, height }: Size): HTMLCanvasElement {
  const road = document.createElement('canvas')
  Object.assign(road, { width: width * PLACES.length, height })
  const context = road.getContext('2d')
  PLACES.forEach((place, index) => {
    const size = { width: width + BLEND_WIDTH, height }
    context?.drawImage(drawFadedPlace(size, place), index * width - BLEND_WIDTH, 0)
  })
  return road
}

// 고르게 달리다가 끝에서만 천천히 멈춘다.
function easeStop(progress: number): number {
  return progress < 0.8 ? progress / 0.9 : 1 - (1 - progress) ** 2 / 0.36
}

function getHop(sinceStop: number): number {
  if (sinceStop <= 0 || sinceStop >= HOP_SECONDS) return 0
  return Math.round(Math.sin((sinceStop / HOP_SECONDS) * Math.PI) * 7)
}

function drawRunner(
  context: CanvasRenderingContext2D,
  { runner, index, seconds, size }: { runner: Runner; index: number; seconds: number; size: Size },
): void {
  const isRunning = seconds < RUN_SECONDS
  const sinceStop = seconds - RUN_SECONDS - index * 0.07
  const enter = (1 - Math.min(1, seconds / ENTER_SECONDS)) ** 2 * -size.width * 0.9
  const sway = isRunning ? Math.sin(seconds * 2 + index * 1.7) * 3 : 0
  const x = Math.round(size.width * runner.x + enter + sway)
  const y = Math.round(size.height * runner.y)
  const lift = isRunning ? Math.floor(seconds * 11 + index) % 2 : getHop(sinceStop)
  const runningStep = Math.floor(seconds * 6 + index * 0.5) % 2 === 0 ? 1 : 2

  context.fillStyle = 'rgba(40, 60, 30, 0.2)'
  context.fillRect(x - 9, y - 3, 18, 4)
  const sprite = getSprite(runner.look, {
    step: isRunning ? runningStep : 0,
    isBlinking: false,
    isWaving: sinceStop > 0.65 && Math.floor(seconds * 4.5 + index) % 2 === 0,
  })
  context.drawImage(sprite, x - SPRITE_WIDTH / 2, y - FOOT_ROW - lift)
}

export function createSplashScene(size: Size) {
  const road = drawRoad(size)
  const drawLogo = createLogo(size.width, Math.round(size.height * 0.17))
  const distance = size.width * (PLACES.length - 1)

  return (context: CanvasRenderingContext2D, seconds: number) => {
    const progress = easeStop(Math.min(1, seconds / RUN_SECONDS))
    context.drawImage(road, -Math.round(distance * progress), 0)
    drawLogo(context, seconds)
    RUNNERS.forEach((runner, index) => drawRunner(context, { runner, index, seconds, size }))
  }
}
