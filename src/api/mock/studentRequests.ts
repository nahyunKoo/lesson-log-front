import { newStudentSchema, studentInfoSchema } from '../../types/group'
import type { ApiRequest } from '../client'
import { listStudents } from './groupService'
import { respond } from './respond'
import { changeStudent, createStudent, listStudentLessons, removeStudent } from './studentService'

const STUDENT_PATH = /^\/api\/students\/([^/]+)(\/lessons)?$/

export function handleStudentRequest({ method, path, body }: ApiRequest): Response | null {
  if (path === '/api/students' && method === 'GET') return respond(200, listStudents())
  if (path === '/api/students' && method === 'POST') {
    return respond(200, createStudent(newStudentSchema.parse(body)))
  }

  const [, encodedId, lessons] = STUDENT_PATH.exec(path) ?? []
  if (!encodedId) return null

  const id = decodeURIComponent(encodedId)
  const student = listStudents().find((item) => item.id === id)
  if (!student) return respond(404)
  if (lessons) return respond(200, listStudentLessons(id))
  if (method === 'DELETE') return respond(removeStudent(id) ? 204 : 409)
  changeStudent(student, studentInfoSchema.parse(body))
  return respond(204)
}
