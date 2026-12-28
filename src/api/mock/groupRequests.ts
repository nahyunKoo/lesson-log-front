import { getGroup, getGroups } from '../../storage/groupStorage'
import { groupFormSchema, newStudentSchema, studentInfoSchema } from '../../types/group'
import type { ApiRequest } from '../client'
import { changeGroup, createGroup, listStudents, removeGroup } from './groupService'
import { listPastLessons } from './lessonList'
import { respond } from './respond'
import { changeStudent, createStudent } from './studentService'

const GROUP_PATH = /^\/api\/groups\/([^/]+)(\/lessons)?$/
const STUDENT_PATH = /^\/api\/students\/([^/]+)$/

function handleOneGroup({ method, body }: ApiRequest, groupId: string): Response {
  const group = getGroup(groupId)
  if (!group) return respond(404)
  if (method === 'PUT') return respond(changeGroup(group, groupFormSchema.parse(body)) ? 204 : 409)
  if (method === 'DELETE') return respond(removeGroup(groupId) ? 204 : 404)
  return respond(404)
}

function handleGroupList({ method, body }: ApiRequest): Response {
  if (method === 'GET') return respond(200, getGroups())

  const created = method === 'POST' && createGroup(groupFormSchema.parse(body))
  return created ? respond(200, created) : respond(409)
}

function handleStudentList({ method, body }: ApiRequest): Response {
  if (method === 'GET') return respond(200, listStudents())
  if (method === 'POST') return respond(200, createStudent(newStudentSchema.parse(body)))
  return respond(404)
}

export function handleGroupRequest(request: ApiRequest): Response | null {
  const { method, path, body } = request
  if (path === '/api/groups') return handleGroupList(request)
  if (path === '/api/students') return handleStudentList(request)

  const [, studentId] = STUDENT_PATH.exec(path) ?? []
  if (studentId && method === 'PUT') {
    const isChanged = changeStudent(decodeURIComponent(studentId), studentInfoSchema.parse(body))
    return respond(isChanged ? 204 : 404)
  }

  const [, groupId, lessons] = GROUP_PATH.exec(path) ?? []
  if (!groupId) return null
  const id = decodeURIComponent(groupId)
  return lessons ? respond(200, listPastLessons(id)) : handleOneGroup(request, id)
}
