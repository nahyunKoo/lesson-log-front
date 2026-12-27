import { z } from 'zod'

import { StoredDataError } from '../../storage/storedList'
import { lessonEntrySchema } from '../../types/lesson'
import type { ApiRequest } from '../client'
import { completeLesson, readLesson, saveEntry, saveNote } from './lessonService'

const LESSON_PATH = /^\/api\/groups\/([^/]+)\/lessons\/(\d{4}-\d{2}-\d{2})(\/.*)?$/

function respond(status: number, body?: unknown): Response {
  return body === undefined ? new Response(null, { status }) : Response.json(body, { status })
}

function handleLessonRequest({ method, path, body }: ApiRequest): Response {
  const match = LESSON_PATH.exec(path)
  if (!match) return respond(404)

  const key = { groupId: decodeURIComponent(match[1]), classDate: match[2] }
  const action = match[3] ?? ''
  const lesson = readLesson(key)
  if (!lesson) return respond(404)

  if (method === 'GET' && action === '') return respond(200, lesson)
  if (method === 'POST' && action === '/complete') return respond(200, completeLesson(key))
  if (method === 'PUT' && action === '/note') {
    saveNote(key, z.object({ note: z.string() }).parse(body).note)
    return respond(204)
  }
  if (method === 'PUT' && action.startsWith('/students/')) {
    saveEntry(key, lessonEntrySchema.parse(body))
    return respond(204)
  }
  return respond(404)
}

export function handleMockRequest(request: ApiRequest): Response {
  try {
    return handleLessonRequest(request)
  } catch (error) {
    if (error instanceof StoredDataError) throw error
    return respond(500)
  }
}
