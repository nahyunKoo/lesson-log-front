import type { SchoolLevel, Semester, Textbook } from '../types/group'
import { SCHOOL_LEVEL_OPTIONS, SEMESTER_OPTIONS } from './schoolLevelOptions'

interface SummarizableStudent {
  schoolLevel: SchoolLevel | null
  grade: number | null
  semester: Semester | null
  textbooks: Textbook[]
}

export function formatStudentSummary(student: SummarizableStudent): string {
  const schoolLevelLabel = SCHOOL_LEVEL_OPTIONS.find(
    (option) => option.value === student.schoolLevel,
  )?.label
  const semesterLabel = SEMESTER_OPTIONS.find((option) => option.value === student.semester)?.label

  const parts = [
    schoolLevelLabel && student.grade ? `${schoolLevelLabel} ${student.grade}학년` : null,
    semesterLabel ?? null,
    student.textbooks.length > 0 ? student.textbooks.join(', ') : null,
  ].filter((part): part is string => Boolean(part))

  return parts.length > 0 ? parts.join(' · ') : '정보 입력 필요'
}
