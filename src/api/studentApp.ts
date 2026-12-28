import { z } from 'zod'

import { deleteStudentToken, getStudentToken, storeStudentToken } from '../storage/studentSession'
import {
  type Purchase,
  type StudentClass,
  studentClassSchema,
  type StudentHistory,
  studentHistorySchema,
  type StudentHome,
  studentHomeSchema,
  type StudentLook,
  studentSessionSchema,
  type StudentShop,
  studentShopSchema,
} from '../types/studentApp'
import { ApiError, type ApiRequest, requestData, sendRequest } from './client'
import { createSaveQueue } from './saveQueue'

export const studentSaveQueue = createSaveQueue()

export function isStudentConnected(): boolean {
  return getStudentToken() !== null
}

export async function connectStudent(code: string): Promise<'connected' | 'wrong-code'> {
  try {
    const path = '/api/student/session'
    const { token } = await requestData(studentSessionSchema, {
      method: 'POST',
      path,
      body: { code },
    })
    storeStudentToken(token)
    return 'connected'
  } catch (error) {
    if (error instanceof ApiError && error.status === 404) return 'wrong-code'
    throw error
  }
}

// 선생님이 코드를 재설정하면 예전 연결은 401로 막힌다.
function forgetBlockedToken(error: unknown): void {
  if (error instanceof ApiError && error.status === 401) deleteStudentToken()
}

// 아직 안 보낸 체크와 옷이 예전 값으로 돌아가지 않게, 먼저 보내고 읽는다.
async function read<T>(schema: z.ZodType<T>, path: string): Promise<T> {
  try {
    await studentSaveQueue.flush()
    return await requestData(schema, { method: 'GET', path })
  } catch (error) {
    forgetBlockedToken(error)
    throw error
  }
}

export function fetchStudentHome(): Promise<StudentHome> {
  return read(studentHomeSchema, '/api/student/home')
}

export function fetchStudentHistory(): Promise<StudentHistory> {
  return read(studentHistorySchema, '/api/student/history')
}

export function fetchStudentShop(): Promise<StudentShop> {
  return read(studentShopSchema, '/api/student/shop')
}

export function fetchStudentClasses(): Promise<StudentClass[]> {
  return read(z.array(studentClassSchema), '/api/student/class')
}

const REFUSED_STATUSES = [400, 404, 409]

// 서버가 거절한 저장은 다시 보내도 같다. 버리고, 다음에 읽은 값을 보여준다.
async function sendUnlessRefused(request: ApiRequest): Promise<void> {
  try {
    await sendRequest(request)
  } catch (error) {
    forgetBlockedToken(error)
    if (!(error instanceof ApiError) || !REFUSED_STATUSES.includes(error.status)) throw error
  }
}

export async function saveHomeworkCheck(itemId: string, isChecked: boolean): Promise<void> {
  const path = `/api/student/homework/${encodeURIComponent(itemId)}/check`
  await sendUnlessRefused({ method: 'PUT', path, body: { isChecked } })
}

export async function startWithLook(look: StudentLook): Promise<void> {
  await sendRequest({ method: 'PUT', path: '/api/student/look', body: look })
}

export async function saveStudentLook(look: StudentLook): Promise<void> {
  await sendUnlessRefused({ method: 'PUT', path: '/api/student/look', body: look })
}

export async function buyItems(purchase: Purchase): Promise<StudentShop> {
  await studentSaveQueue.flush()
  return requestData(studentShopSchema, {
    method: 'POST',
    path: '/api/student/purchases',
    body: purchase,
  })
}
