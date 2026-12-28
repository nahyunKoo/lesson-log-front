import { z } from 'zod'

import {
  type NewStudent,
  type StudentInfo,
  type StudentProfile,
  studentProfileSchema,
} from '../types/group'
import { type StudentLesson, studentLessonSchema } from '../types/lesson'
import { requestData, sendRequest } from './client'

function getStudentPath(studentId: string): string {
  return `/api/students/${encodeURIComponent(studentId)}`
}

export function fetchStudents(): Promise<StudentProfile[]> {
  return requestData(z.array(studentProfileSchema), { method: 'GET', path: '/api/students' })
}

export function createStudent(student: NewStudent): Promise<StudentProfile> {
  return requestData(studentProfileSchema, { method: 'POST', path: '/api/students', body: student })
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
