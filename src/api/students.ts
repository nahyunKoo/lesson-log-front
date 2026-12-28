import { z } from 'zod'

import { type NewStudent, type Student, type StudentInfo, studentSchema } from '../types/group'
import { type StudentLesson, studentLessonSchema } from '../types/lesson'
import { requestData, sendRequest } from './client'

function getStudentPath(studentId: string): string {
  return `/api/students/${encodeURIComponent(studentId)}`
}

export function fetchStudents(): Promise<Student[]> {
  return requestData(z.array(studentSchema), { method: 'GET', path: '/api/students' })
}

export function createStudent(student: NewStudent): Promise<Student> {
  return requestData(studentSchema, { method: 'POST', path: '/api/students', body: student })
}

export async function updateStudent(studentId: string, info: StudentInfo): Promise<void> {
  await sendRequest({ method: 'PUT', path: getStudentPath(studentId), body: info })
}

export async function deleteStudent(studentId: string): Promise<void> {
  await sendRequest({ method: 'DELETE', path: getStudentPath(studentId) })
}

export function fetchStudentLessons(studentId: string): Promise<StudentLesson[]> {
  const path = `${getStudentPath(studentId)}/lessons`
  return requestData(z.array(studentLessonSchema), { method: 'GET', path })
}
