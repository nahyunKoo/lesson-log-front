import { z } from 'zod'

import { type Group, type GroupForm, groupSchema } from '../types/group'
import { requestData, sendRequest } from './client'

function getGroupPath(groupId: string): string {
  return `/api/groups/${encodeURIComponent(groupId)}`
}

export function fetchGroups(): Promise<Group[]> {
  return requestData(z.array(groupSchema), { method: 'GET', path: '/api/groups' })
}

export function createGroup(form: GroupForm): Promise<Group> {
  return requestData(groupSchema, { method: 'POST', path: '/api/groups', body: form })
}

export async function updateGroup(groupId: string, form: GroupForm): Promise<void> {
  await sendRequest({ method: 'PUT', path: getGroupPath(groupId), body: form })
}

export async function deleteGroup(groupId: string): Promise<void> {
  await sendRequest({ method: 'DELETE', path: getGroupPath(groupId) })
}
