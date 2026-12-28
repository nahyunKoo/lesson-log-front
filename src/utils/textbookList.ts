import type { Group } from '../types/group'
import type { Textbook } from '../types/textbook'
import { formatGrade, GRADE_OPTIONS } from './studentGrade'

interface TextbookSection {
  title: string
  textbooks: Textbook[]
}

export function listTextbookSections(textbooks: Textbook[], query: string): TextbookSection[] {
  const keyword = query.replaceAll(' ', '')
  const found = textbooks
    .filter(({ name }) => name.replaceAll(' ', '').includes(keyword))
    .sort((a, b) => a.name.localeCompare(b.name))
  return GRADE_OPTIONS.map(({ value }) => ({
    title: value,
    textbooks: found.filter((textbook) => formatGrade(textbook) === value),
  })).filter((section) => section.textbooks.length > 0)
}

export function formatGroupsUsing(groups: Group[], textbookName: string): string {
  const names = groups
    .filter(({ students }) => students.some(({ textbooks }) => textbooks.includes(textbookName)))
    .map(({ name }) => name)
  return names.join(', ') || '쓰는 반 없음'
}
