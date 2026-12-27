import type { Place } from '../../../types/group'
import { type Brush, createBrush, type PlaceSize } from './brush'
import { drawBeach } from './drawBeach'
import { drawForest } from './drawForest'
import { drawMeadow } from './drawMeadow'
import { drawNight } from './drawNight'
import { drawSnow } from './drawSnow'

interface PlaceStyle {
  draw: (brush: Brush, size: PlaceSize) => void
  shadow: string
}

const PLACE_STYLES: Record<Place, PlaceStyle> = {
  meadow: { draw: drawMeadow, shadow: '#7fc268' },
  beach: { draw: drawBeach, shadow: '#e2c07a' },
  forest: { draw: drawForest, shadow: '#bb8344' },
  snow: { draw: drawSnow, shadow: '#89cddd' },
  night: { draw: drawNight, shadow: '#2f4863' },
}

const HORIZON_RATIO = 0.54

export function drawPlace(canvas: HTMLCanvasElement, place: Place): void {
  const context = canvas.getContext('2d')
  if (!context) return

  const { width, height } = canvas
  const horizon = Math.floor(height * HORIZON_RATIO)
  PLACE_STYLES[place].draw(createBrush(context), { width, height, horizon })
}

export function getShadowColor(place: Place): string {
  return PLACE_STYLES[place].shadow
}
