import type { Group } from '../types/group'

function normalize(text: string): string {
  return text.replaceAll(' ', '').toLowerCase()
}

export function searchGroups(groups: Group[], query: string): Group[] {
  const keyword = normalize(query)
  return groups.filter(({ name, students }) =>
    [name, ...students.map((student) => student.name)].some((text) =>
      normalize(text).includes(keyword),
    ),
  )
}

export function formatMembers({ students }: Group, query: string): string {
  const keyword = normalize(query)
  const found = keyword && students.find(({ name }) => normalize(name).includes(keyword))
  const shown = found || students[0]
  if (!shown) return '학생 없음'
  return students.length > 1 ? `${shown.name} 외 ${students.length - 1}명` : shown.name
}
