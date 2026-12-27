import { getGroups } from '../../storage/groupStorage'
import { StoredDataError } from '../../storage/storedList'
import { lessonEntrySchema, lessonNoteSchema } from '../../types/lesson'
import type { ApiRequest } from '../client'
import { completeLesson, readLesson, saveEntry, saveNote } from './lessonService'

const LESSON_PATH = /^\/api\/groups\/([^/]+)\/lessons\/(\d{4}-\d{2}-\d{2})(\/.*)?$/

function respond(status: number, body?: unknown): Response {
  return body === undefined ? new Response(null, { status }) : Response.json(body, { status })
}

function handleLessonRequest({ method, path, body }: ApiRequest): Response {
  const [, groupId, classDate, action = ''] = LESSON_PATH.exec(path) ?? []
  if (!groupId || !classDate) return respond(404)

  const key = { groupId: decodeURIComponent(groupId), classDate }
  const lesson = readLesson(key)
  if (!lesson) return respond(404)

  if (method === 'GET' && action === '') return respond(200, lesson)
  if (method === 'POST' && action === '/complete') return respond(200, completeLesson(key))
  if (method === 'PUT' && action === '/note') {
    saveNote(key, lessonNoteSchema.parse(body).note)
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
    if (request.method === 'GET' && request.path === '/api/groups') return respond(200, getGroups())
    return handleLessonRequest(request)
  } catch (error) {
    if (error instanceof StoredDataError) throw error
    return respond(500)
  }
}
