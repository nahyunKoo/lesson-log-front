import type { Student } from '../types/group'

export function formatStudentNames(students: Student[]): string {
  if (students.length <= 2) return students.map((student) => student.name).join(' · ')

  const [first, second] = students
  return `${first.name} · ${second.name} 외 ${students.length - 2}명`
}
