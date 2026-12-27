import type { Place } from '../types/group'

const PLACE_ORDER: Place[] = ['meadow', 'beach', 'forest', 'snow', 'night']

export function getPlaceByIndex(index: number): Place {
  return PLACE_ORDER[index % PLACE_ORDER.length] ?? 'meadow'
}
