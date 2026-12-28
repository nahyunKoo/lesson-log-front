import { getGroups, type GroupRecord } from '../../storage/groupStorage'
import {
  getSessionTeacherId,
  getTeachers,
  saveSessionTeacherId,
  saveTeachers,
  type StoredTeacher,
} from '../../storage/teacherStorage'
import type { AccountStart, NewTeacher } from '../../types/teacher'
import { generateId } from '../../utils/generateId'
import { CODE_LIFE_MS, createCode, isCodeAlive } from './randomCode'

// 0과 O, 1과 I처럼 헷갈리는 글자는 뺀다.
const CODE_CHARACTERS = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789'

export function getMe(): StoredTeacher | undefined {
  const id = getSessionTeacherId()
  return getTeachers().find((teacher) => teacher.id === id)
}

export function listVisibleGroups(): GroupRecord[] {
  const me = getMe()
  return getGroups().filter(({ teacherId }) => me?.role === 'admin' || teacherId === me?.id)
}

export function listVisibleTeachers(): StoredTeacher[] {
  const me = getMe()
  return me?.role === 'admin' ? getTeachers() : getTeachers().filter(({ id }) => id === me?.id)
}

function updateTeacher(teacher: StoredTeacher): void {
  saveTeachers(getTeachers().map((item) => (item.id === teacher.id ? teacher : item)))
}

// 가짜 서버는 비밀번호를 저장하지도 확인하지도 않는다. 진짜 서버는 꼭 확인해야 한다.
export function logIn(loginId: string): boolean {
  const teacher = getTeachers().find((item) => item.isConnected && item.loginId === loginId)
  if (teacher) saveSessionTeacherId(teacher.id)
  return teacher !== undefined
}

export function inviteTeacher(form: NewTeacher): StoredTeacher {
  const teacher = { id: generateId(), ...form, isConnected: false }
  saveTeachers([...getTeachers(), teacher])
  return teacher
}

export function issueTeacherCode(teacher: StoredTeacher): string {
  if (teacher.code && isCodeAlive(teacher)) return teacher.code

  const usedCodes = getTeachers().map((item) => item.code)
  const code = createCode(CODE_CHARACTERS, usedCodes)
  updateTeacher({ ...teacher, code, codeExpiresAt: Date.now() + CODE_LIFE_MS })
  return code
}

export function findCodeOwner(code: string): StoredTeacher | undefined {
  return getTeachers().find((teacher) => teacher.code === code && isCodeAlive(teacher))
}

export function startAccount(
  teacher: StoredTeacher,
  { loginId }: Pick<AccountStart, 'loginId'>,
): boolean {
  const { id, name, role } = teacher
  if (getTeachers().some((item) => item.loginId === loginId && item.id !== id)) return false

  updateTeacher({ id, name, role, loginId, isConnected: true })
  saveSessionTeacherId(id)
  return true
}

export function removeTeacher(teacherId: string): boolean {
  const hasGroup = getGroups().some((group) => group.teacherId === teacherId)
  if (hasGroup || teacherId === getSessionTeacherId()) return false

  saveTeachers(getTeachers().filter(({ id }) => id !== teacherId))
  return true
}
