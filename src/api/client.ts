import type { ZodType } from 'zod'

import { getStudentToken } from '../storage/studentSession'
import { handleMockRequest } from './mock/server'

const SERVER_URL = import.meta.env.VITE_API_URL

type HttpMethod = 'GET' | 'PUT' | 'POST' | 'DELETE'

export interface ApiRequest {
  method: HttpMethod
  path: string
  body?: unknown
}

export class ApiError extends Error {
  readonly status: number

  constructor(status: number) {
    super(`요청이 실패했습니다 (${status})`)
    this.status = status
  }
}

function createHeaders(path: string): HeadersInit {
  const token = path.startsWith('/api/student/') ? getStudentToken() : null
  return {
    'Content-Type': 'application/json',
    ...(token && { Authorization: `Bearer ${token}` }),
  }
}

function sendToServer({ method, path, body }: ApiRequest): Promise<Response> {
  return fetch(`${SERVER_URL}${path}`, {
    method,
    // 로그인 쿠키를 함께 보낸다.
    credentials: 'include',
    headers: createHeaders(path),
    body: body === undefined ? undefined : JSON.stringify(body),
    // 앱을 닫는 순간에 보낸 저장도 끝까지 가게 한다.
    keepalive: method === 'PUT',
  })
}

export async function sendRequest(request: ApiRequest): Promise<unknown> {
  const response = SERVER_URL ? await sendToServer(request) : handleMockRequest(request)
  if (!response.ok) throw new ApiError(response.status)
  return response.status === 204 ? undefined : response.json()
}

export async function requestData<T>(schema: ZodType<T>, request: ApiRequest): Promise<T> {
  return schema.parse(await sendRequest(request))
}
