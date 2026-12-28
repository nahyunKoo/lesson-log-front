import { z } from 'zod'

import { type NewStudent, type Student, type StudentInfo, studentSchema } from '../types/group'
import { requestData, sendRequest } from './client'

export function fetchStudents(): Promise<Student[]> {
  return requestData(z.array(studentSchema), { method: 'GET', path: '/api/students' })
}

export function createStudent(student: NewStudent): Promise<Student> {
  return requestData(studentSchema, { method: 'POST', path: '/api/students', body: student })
}

export async function updateStudent(studentId: string, info: StudentInfo): Promise<void> {
  const path = `/api/students/${encodeURIComponent(studentId)}`
  await sendRequest({ method: 'PUT', path, body: info })
}
