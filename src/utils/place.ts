import type { Place } from '../types/group'

export const PLACE_OPTIONS: { value: Place; label: string }[] = [
  { value: 'meadow', label: '들판' },
  { value: 'beach', label: '바다' },
  { value: 'forest', label: '숲' },
  { value: 'snow', label: '겨울' },
  { value: 'night', label: '밤' },
]

export function getPlaceByIndex(index: number): Place {
  return PLACE_OPTIONS[index % PLACE_OPTIONS.length]?.value ?? 'meadow'
}
