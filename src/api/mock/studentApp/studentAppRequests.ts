import {
  homeworkCheckSchema,
  purchaseSchema,
  studentCodeSchema,
  studentLookSchema,
} from '../../../types/studentApp'
import type { ApiRequest } from '../../client'
import { connectByCode, findStudentIdByToken } from '../connectionService'
import { respond } from '../respond'
import {
  buyItems,
  listClasses,
  readShop,
  readStudentHistory,
  readStudentHome,
  saveHomeworkCheck,
  saveLook,
} from './studentAppService'

const CHECK_PATH = /^\/api\/student\/homework\/([^/]+)\/check$/

function connect(body: unknown): Response {
  const token = connectByCode(studentCodeSchema.parse(body).code)
  return token ? respond(200, { token }) : respond(404)
}

function handleRead(path: string, studentId: string): Response {
  switch (path) {
    case '/api/student/home':
      return respond(200, readStudentHome(studentId))
    case '/api/student/history':
      return respond(200, readStudentHistory(studentId))
    case '/api/student/class':
      return respond(200, listClasses(studentId))
    case '/api/student/shop': {
      const shop = readShop(studentId)
      return shop ? respond(200, shop) : respond(409)
    }
    default:
      return respond(404)
  }
}

function handleWrite({ method, path, body }: ApiRequest, studentId: string): Response {
  if (method === 'POST' && path === '/api/student/purchases') {
    const shop = buyItems(studentId, purchaseSchema.parse(body))
    return shop ? respond(200, shop) : respond(409)
  }
  if (method === 'PUT' && path === '/api/student/look') {
    return respond(saveLook(studentId, studentLookSchema.parse(body)) ? 204 : 409)
  }

  const [, itemId] = CHECK_PATH.exec(path) ?? []
  if (method !== 'PUT' || !itemId) return respond(404)
  const { isChecked } = homeworkCheckSchema.parse(body)
  return respond(saveHomeworkCheck(studentId, decodeURIComponent(itemId), isChecked) ? 204 : 404)
}

export function handleStudentAppRequest(request: ApiRequest, token: string | null): Response {
  const { method, path, body } = request
  if (method === 'POST' && path === '/api/student/session') return connect(body)

  const studentId = token === null ? undefined : findStudentIdByToken(token)
  if (!studentId) return respond(401)
  return method === 'GET' ? handleRead(path, studentId) : handleWrite(request, studentId)
}
