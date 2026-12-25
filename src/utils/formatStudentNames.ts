import type { Student } from '../types/group'

// design-spec.md 5-3/꽃병 선택한 반 정보: 학생 이름 줄이 한 줄을 넘지 않게 —
// 3명부터는 앞 2명만 쓰고 "외 N명"으로 줄인다.
export function formatStudentNames(students: Student[]): string {
  if (students.length <= 2) return students.map((student) => student.name).join(' · ')

  const [first, second] = students
  return `${first.name} · ${second.name} 외 ${students.length - 2}명`
}
