import type { Student } from '../types/group'

const SHOWN_COUNT = 2

export function formatStudentNames(students: Student[]): string {
  const names = students
    .slice(0, SHOWN_COUNT)
    .map(({ name }) => name)
    .join(' · ')
  const hiddenCount = students.length - SHOWN_COUNT
  return hiddenCount > 0 ? `${names} 외 ${hiddenCount}명` : names
}
