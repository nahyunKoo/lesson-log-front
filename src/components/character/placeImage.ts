import type { Place } from '../../types/group'
import { drawPlace } from './places/drawPlace'

const cachedUrls = new Map<Place, string>()

export function getPlaceUrl(place: Place): string {
  const cached = cachedUrls.get(place)
  if (cached) return cached

  const canvas = document.createElement('canvas')
  Object.assign(canvas, { width: 96, height: 64 })
  drawPlace(canvas, place)
  const url = canvas.toDataURL()
  cachedUrls.set(place, url)
  return url
}
