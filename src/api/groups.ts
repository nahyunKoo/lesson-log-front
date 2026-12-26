import { z } from 'zod'

import { type Group, groupSchema } from '../types/group'
import { requestData } from './client'

export function fetchGroups(): Promise<Group[]> {
  return requestData(z.array(groupSchema), { method: 'GET', path: '/api/groups' })
}
