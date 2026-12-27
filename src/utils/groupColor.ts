import type { GroupColor } from '../types/group'

export const GROUP_COLOR_ORDER: GroupColor[] = ['lav', 'pink', 'sky', 'peach']

export function getGroupColorByIndex(index: number): GroupColor {
  return GROUP_COLOR_ORDER[index % GROUP_COLOR_ORDER.length] ?? 'lav'
}
