import { getGroups } from '../../storage/groupStorage'
import { sampleTextbooks } from '../../storage/sample/sampleTextbooks'
import { StoredDataError } from '../../storage/storedList'
import { extraLessonSchema, lessonEntrySchema, lessonNoteSchema } from '../../types/lesson'
import type { ApiRequest } from '../client'
import type { LessonKey } from '../lessons'
import { addExtraLesson, removeExtraLesson } from './extraLessonService'
import { readJournal, removeJournal } from './journalService'
import { listLessons } from './lessonList'
import { completeLesson, readLesson, saveEntry, saveNote } from './lessonService'

const LESSON_PATH = /^\/api\/groups\/([^/]+)\/lessons\/(\d{4}-\d{2}-\d{2})(\/.*)?$/

const JOURNAL_PATH = /^\/api\/journals\/([^/]+)$/
const LESSONS_PATH = /^\/api\/lessons\?from=(\d{4}-\d{2}-\d{2})&to=(\d{4}-\d{2}-\d{2})$/

function respond(status: number, body?: unknown): Response {
  return body === undefined ? new Response(null, { status }) : Response.json(body, { status })
}

function handleExtraRequest({ method, body }: ApiRequest, key: LessonKey): Response {
  if (method === 'POST') {
    return respond(addExtraLesson(key, extraLessonSchema.parse(body)) ? 204 : 409)
  }
  return respond(method === 'DELETE' && removeExtraLesson(key) ? 204 : 409)
}

function handleLessonRequest(request: ApiRequest): Response {
  const { method, path, body } = request
  const [, groupId, classDate, action = ''] = LESSON_PATH.exec(path) ?? []
  if (!groupId || !classDate) return respond(404)

  const key = { groupId: decodeURIComponent(groupId), classDate }
  const lesson = readLesson(key)
  if (!lesson) return respond(404)
  if (action === '/extra') return handleExtraRequest(request, key)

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

function handleJournalRequest(method: ApiRequest['method'], journalId: string): Response {
  if (method === 'DELETE') return respond(removeJournal(journalId) ? 204 : 404)

  const journal = method === 'GET' && readJournal(journalId)
  return journal ? respond(200, journal) : respond(404)
}

function handleRequest(request: ApiRequest): Response {
  const { method, path } = request
  if (method === 'GET' && path === '/api/groups') return respond(200, getGroups())
  if (method === 'GET' && path === '/api/textbooks') return respond(200, sampleTextbooks)

  const [, from, to] = LESSONS_PATH.exec(path) ?? []
  if (method === 'GET' && from && to) return respond(200, listLessons({ from, to }))

  const [, journalId] = JOURNAL_PATH.exec(path) ?? []
  if (journalId) return handleJournalRequest(method, decodeURIComponent(journalId))

  return handleLessonRequest(request)
}

export function handleMockRequest(request: ApiRequest): Response {
  try {
    return handleRequest(request)
  } catch (error) {
    if (error instanceof StoredDataError) throw error
    return respond(500)
  }
}
