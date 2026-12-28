import { z } from 'zod'

import { teacherSchema } from '../types/teacher'
import { readStoredList, writeStoredList } from './storedList'

const TEACHERS_KEY = 'lesson-log:teachers'
const SESSION_KEY = 'lesson-log:teacher-session'

const storedTeacherSchema = teacherSchema.extend({
  loginId: z.string().optional(),
  code: z.string().optional(),
  codeExpiresAt: z.number().optional(),
})

export type StoredTeacher = z.infer<typeof storedTeacherSchema>

const SAMPLE_TEACHERS: StoredTeacher[] = [
  { id: 'teacher-1', name: '한지우', role: 'admin', isConnected: true, loginId: 'jiwoo' },
  { id: 'teacher-2', name: '문서연', role: 'member', isConnected: true, loginId: 'seoyeon' },
  { id: 'teacher-3', name: '오태경', role: 'member', isConnected: false },
]
const FIRST_GROUP_COUNT = 9

export function getTeacherIdByIndex(groupIndex: number): string {
  return groupIndex < FIRST_GROUP_COUNT ? 'teacher-1' : 'teacher-2'
}

export function getTeachers(): StoredTeacher[] {
  return readStoredList(TEACHERS_KEY, storedTeacherSchema) ?? SAMPLE_TEACHERS
}

export function saveTeachers(teachers: StoredTeacher[]): void {
  writeStoredList(TEACHERS_KEY, teachers)
}

// 가짜 서버는 처음부터 로그인된 상태로 시작한다. 로그아웃하면 빈 목록이 남는다.
export function getSessionTeacherId(): string | undefined {
  const session = readStoredList(SESSION_KEY, z.string())
  return session ? session[0] : 'teacher-1'
}

export function saveSessionTeacherId(teacherId: string | null): void {
  writeStoredList(SESSION_KEY, teacherId ? [teacherId] : [])
}
