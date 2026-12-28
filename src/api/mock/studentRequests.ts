import { codeRequestSchema } from '../../types/connection'
import { newStudentSchema, type Student, studentInfoSchema } from '../../types/group'
import type { ApiRequest } from '../client'
import { listCoins } from './coinService'
import { issueCodes, resetConnection } from './connectionService'
import { listStudents } from './groupService'
import { respond } from './respond'
import { listProfiles, toProfiles } from './studentProfiles'
import { changeStudent, createStudent, listStudentLessons, removeStudent } from './studentService'

const STUDENT_PATH = /^\/api\/students\/([^/]+)(\/[a-z-]+)?$/

type StudentHandler = (student: Student, body: unknown) => Response

const STUDENT_HANDLERS: Record<string, StudentHandler> = {
  'GET /lessons': ({ id }) => respond(200, listStudentLessons(id)),
  'GET /coins': ({ id }) => respond(200, listCoins(id)),
  'POST /reset-connection': ({ id }) => respond(200, resetConnection(id)),
  'DELETE ': ({ id }) => respond(removeStudent(id) ? 204 : 409),
  'PUT ': (student, body) => {
    changeStudent(student, studentInfoSchema.parse(body))
    return respond(204)
  },
}

export function handleStudentRequest({ method, path, body }: ApiRequest): Response | null {
  if (path === '/api/students' && method === 'GET') return respond(200, listProfiles())
  if (path === '/api/students' && method === 'POST') {
    return respond(200, toProfiles([createStudent(newStudentSchema.parse(body))])[0])
  }
  if (path === '/api/student-codes' && method === 'POST') {
    return respond(200, issueCodes(codeRequestSchema.parse(body).studentIds))
  }

  const [, encodedId, action = ''] = STUDENT_PATH.exec(path) ?? []
  if (!encodedId) return null

  const student = listStudents().find(({ id }) => id === decodeURIComponent(encodedId))
  const handler = STUDENT_HANDLERS[`${method} ${action}`]
  return student && handler ? handler(student, body) : respond(404)
}
