import type { GroupColor } from '../../types/group'

export interface FlowerPalette {
  name: string
  base: string
  tint: string
  shade: string
  line: string
}

// design-spec.md 2-2: the only place group color → palette values are
// defined. Everything else (flower components, group form, groupStorage's
// auto-assignment order) reads through this file.
export const GROUP_COLOR_PALETTE: Record<GroupColor, FlowerPalette> = {
  lav: { name: '라벤더', base: '#c4b0ef', tint: '#ebe3fb', shade: '#9f86dc', line: '#a08bd6' },
  pink: { name: '분홍', base: '#f4b6d3', tint: '#fde6f1', shade: '#df8db5', line: '#d68fb4' },
  sky: { name: '하늘', base: '#a9dbe3', tint: '#e3f5f8', shade: '#78bccb', line: '#80bdcb' },
  peach: { name: '복숭아', base: '#f6c3a1', tint: '#fdeee3', shade: '#e39d72', line: '#d99c77' },
}

// Not a selectable group color — used only by Bud's `faded` (missed
// journal) rendering, so it's kept out of the GroupColor type entirely.
export const FADED_PALETTE: FlowerPalette = {
  name: '바랜',
  base: '#e2dce5',
  tint: '#f5f2f6',
  shade: '#cbc2cf',
  line: '#c4bbc7',
}

export const LEAF_GRADIENT = { tint: '#cfe8c9', base: '#9ccc95' }
export const STEM_COLOR = '#7fb57c'
export const FADED_LEAF_GRADIENT = { tint: '#e8eee6', base: '#cfd8cc' }
export const FADED_STEM_COLOR = '#b9c2b7'
export const STAMEN_COLOR = '#f6c45a'

// Auto-assignment order for groups with no color yet: lav → pink → sky →
// peach → lav … by group array index (groupStorage reads through this).
export const GROUP_COLOR_ORDER: GroupColor[] = ['lav', 'pink', 'sky', 'peach']

export function getFlowerPalette(color: GroupColor): FlowerPalette {
  return GROUP_COLOR_PALETTE[color]
}

export function getGroupColorByIndex(index: number): GroupColor {
  return GROUP_COLOR_ORDER[index % GROUP_COLOR_ORDER.length]
}

// design-spec.md 5-3: 오늘 카드 orb의 "다음 색" — 팔레트 순서상 바로 다음 반 색.
export function getNextGroupColor(color: GroupColor): GroupColor {
  const index = GROUP_COLOR_ORDER.indexOf(color)
  return GROUP_COLOR_ORDER[(index + 1) % GROUP_COLOR_ORDER.length]
}

function hexToRgba(hex: string, alpha: number): string {
  const value = hex.replace('#', '')
  const r = parseInt(value.slice(0, 2), 16)
  const g = parseInt(value.slice(2, 4), 16)
  const b = parseInt(value.slice(4, 6), 16)
  return `rgba(${r}, ${g}, ${b}, ${alpha})`
}

// design-spec.md 5-3: 오늘 카드 오른쪽 위 모서리 그라데이션(.orb) — 반 색 90% →
// 다음 반 색 50%(55% 지점) → 투명(72% 지점).
export function getTodayOrbGradient(color: GroupColor): string {
  const base = getFlowerPalette(color)
  const next = getFlowerPalette(getNextGroupColor(color))
  return `radial-gradient(circle at 40% 40%, ${hexToRgba(base.base, 0.9)} 0%, ${hexToRgba(next.base, 0.5)} 55%, transparent 72%)`
}
