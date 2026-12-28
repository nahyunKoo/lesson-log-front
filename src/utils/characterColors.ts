import type { Shape } from '../types/character'

export const CHARACTER_COLORS = [
  { value: '#2f8fff', name: '파랑' },
  { value: '#ff74b1', name: '분홍' },
  { value: '#ff6242', name: '주황' },
  { value: '#ffc02b', name: '노랑' },
  { value: '#14b887', name: '초록' },
  { value: '#8f7bff', name: '보라' },
  { value: '#5fd3e8', name: '하늘' },
  { value: '#c98b5b', name: '갈색' },
  { value: '#f1eee6', name: '흰색' },
  { value: '#7d8a99', name: '회색' },
]

// 모양을 처음 고르면 이 색으로 보여준다.
export const SHAPE_COLORS: Record<Shape, string> = {
  cat: '#ffc02b',
  dog: '#c98b5b',
  chick: '#ffd84a',
  bunny: '#ff74b1',
  bear: '#2f8fff',
  bean: '#14b887',
  star: '#ffc02b',
  drop: '#ff6242',
  frog: '#6cc04a',
  penguin: '#3f74b8',
  dino: '#14b887',
  axolotl: '#ff9dbb',
  ghost: '#f1eee6',
  octopus: '#ff6242',
  mushroom: '#ff5a4e',
  cloud: '#8fd4ff',
  cactus: '#2faa62',
}
