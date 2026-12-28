import { saveSessionTeacherId } from '../../storage/teacherStorage'
import {
  accountStartSchema,
  loginSchema,
  newTeacherSchema,
  teacherCodeSchema,
} from '../../types/teacher'
import type { ApiRequest } from '../client'
import { respond } from './respond'
import {
  findCodeOwner,
  getMe,
  inviteTeacher,
  issueTeacherCode,
  listVisibleTeachers,
  logIn,
  removeTeacher,
  startAccount,
} from './teacherService'

const TEACHER_PATH = /^\/api\/teachers\/([^/]+)(\/code)?$/

const SESSION_HANDLERS: Record<string, (body: unknown) => Response> = {
  'POST /api/login': (body) => respond(logIn(loginSchema.parse(body).loginId) ? 204 : 401),
  'POST /api/logout': () => {
    saveSessionTeacherId(null)
    return respond(204)
  },
  'POST /api/teacher-codes/check': (body) => {
    const owner = findCodeOwner(teacherCodeSchema.parse(body).code)
    return owner ? respond(200, { name: owner.name }) : respond(404)
  },
  'POST /api/teacher-codes/use': (body) => {
    const form = accountStartSchema.parse(body)
    const owner = findCodeOwner(form.code)
    if (!owner) return respond(404)
    return respond(startAccount(owner, form) ? 204 : 409)
  },
}

// 로그인하기 전에도 부를 수 있는 요청이다.
export function handleSessionRequest({ method, path, body }: ApiRequest): Response | null {
  if (path === '/api/me') return getMe() ? respond(200, getMe()) : respond(401)
  return SESSION_HANDLERS[`${method} ${path}`]?.(body) ?? null
}

export function handleTeacherRequest({ method, path, body }: ApiRequest): Response | null {
  if (!path.startsWith('/api/teachers')) return null
  if (method === 'GET') return respond(200, listVisibleTeachers())
  if (getMe()?.role !== 'admin') return respond(403)
  if (method === 'POST' && path === '/api/teachers') {
    return respond(200, inviteTeacher(newTeacherSchema.parse(body)))
  }

  const [, encodedId = '', code] = TEACHER_PATH.exec(path) ?? []
  const teacher = listVisibleTeachers().find(({ id }) => id === decodeURIComponent(encodedId))
  if (teacher && method === 'POST' && code) {
    return respond(200, { code: issueTeacherCode(teacher) })
  }
  if (teacher && method === 'DELETE') return respond(removeTeacher(teacher.id) ? 204 : 409)
  return respond(404)
}
