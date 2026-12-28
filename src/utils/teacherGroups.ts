import type { Group } from '../types/group'

export function hasGroups(groups: Group[], teacherId: string): boolean {
  return groups.some((group) => group.teacherId === teacherId)
}

export function formatTeacherGroups(groups: Group[], teacherId: string): string {
  const names = groups.filter((group) => group.teacherId === teacherId).map(({ name }) => name)
  return names.join(', ') || '맡은 반 없음'
}
