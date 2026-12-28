import { z } from 'zod'

import { characterLookSchema } from '../types/character'
import { schoolLevelSchema, semesterSchema, type Student } from '../types/group'
import { readStoredList, writeStoredList } from './storedList'

const STORAGE_KEY = 'lesson-log:students'

export const storedStudentSchema = z.object({
  id: z.string(),
  name: z.string(),
  schoolLevel: schoolLevelSchema.optional(),
  grade: z.number().optional(),
  semester: semesterSchema.optional(),
  textbook: z.string().optional(),
  textbooks: z.array(z.string()).optional(),
  look: characterLookSchema.optional().catch(undefined),
})

type StoredStudent = z.infer<typeof storedStudentSchema>

export function normalizeStudent(student: StoredStudent): Student {
  return {
    id: student.id,
    name: student.name,
    schoolLevel: student.schoolLevel ?? 'middle',
    grade: student.grade ?? 1,
    semester: student.semester ?? 'first',
    textbooks: student.textbooks ?? (student.textbook ? [student.textbook] : []),
    ...(student.look && { look: student.look }),
  }
}

// 반에 든 학생은 반과 함께 저장한다. 여기에는 등록했지만 반에서 빠진 학생도 남는다.
export function getRegisteredStudents(): Student[] {
  return (readStoredList(STORAGE_KEY, storedStudentSchema) ?? []).map(normalizeStudent)
}

export function registerStudents(students: Student[]): void {
  const ids = new Set(students.map(({ id }) => id))
  const others = getRegisteredStudents().filter(({ id }) => !ids.has(id))
  writeStoredList(STORAGE_KEY, [...others, ...students])
}

export function removeRegisteredStudent(studentId: string): void {
  writeStoredList(
    STORAGE_KEY,
    getRegisteredStudents().filter(({ id }) => id !== studentId),
  )
}
