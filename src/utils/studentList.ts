import type { Group, StudentProfile } from '../types/group'
import { formatGrade, GRADE_OPTIONS } from './studentGrade'

export interface StudentSearch {
  query: string
  grade: string
}

interface StudentFilter extends StudentSearch {
  memberIds: string[]
}

export interface StudentSection {
  title: string
  students: StudentProfile[]
}

export const EMPTY_SEARCH: StudentSearch = { query: '', grade: '' }

export function listStudentSections(
  students: StudentProfile[],
  { query, grade, memberIds }: StudentFilter,
): StudentSection[] {
  const keyword = query.replaceAll(' ', '')
  const found = students.filter(
    (student) =>
      (student.name.includes(keyword) || student.number.includes(keyword)) &&
      (grade === '' || formatGrade(student) === grade),
  )
  const isMember = ({ id }: StudentProfile) => memberIds.includes(id)

  return [
    { title: '이 반 학생', students: found.filter(isMember) },
    ...GRADE_OPTIONS.map(({ value }) => ({
      title: value,
      students: found.filter((student) => !isMember(student) && formatGrade(student) === value),
    })),
  ].filter((section) => section.students.length > 0)
}

export function findStudentGroups(groups: Group[], studentId: string): Group[] {
  return groups.filter(({ students }) => students.some(({ id }) => id === studentId))
}

export function formatGroupNames(groups: Group[], studentId: string): string {
  const names = findStudentGroups(groups, studentId).map(({ name }) => name)
  return names.join(', ') || '반 없음'
}
