import { getGroup } from '../../storage/groupStorage'
import { groupFormSchema } from '../../types/group'
import type { ApiRequest } from '../client'
import { changeGroup, createGroup, removeGroup } from './groupService'
import { listPastLessons } from './lessonList'
import { respond } from './respond'
import { listVisibleGroups } from './teacherService'

const GROUP_PATH = /^\/api\/groups\/([^/]+)(\/lessons)?$/

function handleOneGroup({ method, body }: ApiRequest, groupId: string): Response {
  const group = getGroup(groupId)
  if (!group) return respond(404)
  if (method === 'PUT') return respond(changeGroup(group, groupFormSchema.parse(body)) ? 204 : 409)
  if (method === 'DELETE') return respond(removeGroup(groupId) ? 204 : 404)
  return respond(404)
}

function handleGroupList({ method, body }: ApiRequest): Response {
  if (method === 'GET') return respond(200, listVisibleGroups())

  const created = method === 'POST' && createGroup(groupFormSchema.parse(body))
  return created ? respond(200, created) : respond(409)
}

export function handleGroupRequest(request: ApiRequest): Response | null {
  const { path } = request
  if (path === '/api/groups') return handleGroupList(request)

  const [, groupId, lessons] = GROUP_PATH.exec(path) ?? []
  if (!groupId) return null
  const id = decodeURIComponent(groupId)
  return lessons ? respond(200, listPastLessons(id)) : handleOneGroup(request, id)
}
