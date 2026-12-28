import { z } from 'zod'

import { type NewTeacher, type Teacher, teacherCodeSchema, teacherSchema } from '../types/teacher'
import { requestData, sendRequest } from './client'

function getTeacherPath(teacherId: string): string {
  return `/api/teachers/${encodeURIComponent(teacherId)}`
}

export function fetchTeachers(): Promise<Teacher[]> {
  return requestData(z.array(teacherSchema), { method: 'GET', path: '/api/teachers' })
}

export function inviteTeacher(teacher: NewTeacher): Promise<Teacher> {
  return requestData(teacherSchema, { method: 'POST', path: '/api/teachers', body: teacher })
}

export async function issueTeacherCode(teacherId: string): Promise<string> {
  const path = `${getTeacherPath(teacherId)}/code`
  return (await requestData(teacherCodeSchema, { method: 'POST', path })).code
}

export async function removeTeacher(teacherId: string): Promise<void> {
  await sendRequest({ method: 'DELETE', path: getTeacherPath(teacherId) })
}
