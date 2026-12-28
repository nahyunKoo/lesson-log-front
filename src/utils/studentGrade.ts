import type { NewStudent, SchoolLevel, Student } from '../types/group'
import { findMostCommon } from './findMostCommon'

type Grade = Pick<Student, 'schoolLevel' | 'grade'>

const LEVELS: { value: SchoolLevel; label: string; lastGrade: number }[] = [
  { value: 'elementary', label: '초', lastGrade: 6 },
  { value: 'middle', label: '중', lastGrade: 3 },
  { value: 'high', label: '고', lastGrade: 3 },
]

const GRADES = LEVELS.flatMap(({ value: schoolLevel, label, lastGrade }) =>
  Array.from({ length: lastGrade }, (_, index) => ({
    schoolLevel,
    grade: index + 1,
    label: `${label}${index + 1}`,
  })),
)
const FALLBACK: Grade = { schoolLevel: 'middle', grade: 1 }

function isSameGrade(a: Grade, b: Grade): boolean {
  return a.schoolLevel === b.schoolLevel && a.grade === b.grade
}

export const GRADE_OPTIONS = GRADES.map(({ label }) => ({ value: label, label }))

export function formatGrade(student: Grade): string {
  return GRADES.find((grade) => isSameGrade(grade, student))?.label ?? ''
}

export function parseGrade(label: string): Grade {
  const { schoolLevel, grade } = GRADES.find((option) => option.label === label) ?? FALLBACK
  return { schoolLevel, grade }
}

export function getCommonGrade(students: Pick<NewStudent, 'schoolLevel' | 'grade'>[]): string {
  return findMostCommon(students.map(formatGrade)) ?? formatGrade(FALLBACK)
}
