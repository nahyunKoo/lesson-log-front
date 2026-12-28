import {
  type AccountStart,
  codeOwnerSchema,
  type LoginForm,
  type Me,
  meSchema,
} from '../types/teacher'
import { ApiError, requestData, sendRequest } from './client'

function returnOn<T>(status: number, value: T) {
  return (error: unknown): T => {
    if (error instanceof ApiError && error.status === status) return value
    throw error
  }
}

export function fetchMe(): Promise<Me | null> {
  return requestData(meSchema, { method: 'GET', path: '/api/me' }).catch(returnOn(401, null))
}

export function logIn(form: LoginForm): Promise<boolean> {
  return sendRequest({ method: 'POST', path: '/api/login', body: form })
    .then(() => true)
    .catch(returnOn(401, false))
}

export async function logOut(): Promise<void> {
  await sendRequest({ method: 'POST', path: '/api/logout' })
}

export function findCodeOwner(code: string): Promise<string | null> {
  const request = { method: 'POST', path: '/api/teacher-codes/check', body: { code } } as const
  return requestData(codeOwnerSchema, request)
    .then(({ name }) => name)
    .catch(returnOn(404, null))
}

export function startAccount(form: AccountStart): Promise<boolean> {
  return sendRequest({ method: 'POST', path: '/api/teacher-codes/use', body: form })
    .then(() => true)
    .catch(returnOn(409, false))
}
