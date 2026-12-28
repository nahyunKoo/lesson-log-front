import { StoredDataError } from '../../storage/storedList'
import { getStudentToken } from '../../storage/studentSession'
import {
  extraLessonSchema,
  lessonEntrySchema,
  lessonMoveSchema,
  lessonNoteSchema,
} from '../../types/lesson'
import type { ApiRequest } from '../client'
import type { LessonKey } from '../lessons'
import { handleCoinRequest } from './coinRequests'
import { addExtraLesson, removeExtraLesson } from './extraLessonService'
import { handleGroupRequest } from './groupRequests'
import { readJournal, removeJournal } from './journalService'
import { listMyLessons } from './lessonList'
import { completeLesson, readLesson, saveEntry, saveNote } from './lessonService'
import { respond } from './respond'
import { cancelLesson, moveLesson, resumeLesson } from './scheduleService'
import { handleStudentAppRequest } from './studentApp/studentAppRequests'
import { handleStudentRequest } from './studentRequests'
import { handleSessionRequest, handleTeacherRequest } from './teacherRequests'
import { getMe } from './teacherService'
import { handleTextbookRequest } from './textbookRequests'

const LESSON_PATH = /^\/api\/groups\/([^/]+)\/lessons\/(\d{4}-\d{2}-\d{2})(\/.*)?$/

const JOURNAL_PATH = /^\/api\/journals\/([^/]+)$/
const LESSONS_PATH = /^\/api\/lessons\?from=(\d{4}-\d{2}-\d{2})&to=(\d{4}-\d{2}-\d{2})$/

type LessonHandler = (key: LessonKey, body: unknown) => boolean

// 할 수 없는 일이면 false를 돌려주고, 그때는 409로 답한다.
const LESSON_HANDLERS: Record<string, LessonHandler> = {
  'PUT /note': (key, body) => {
    saveNote(key, lessonNoteSchema.parse(body).note)
    return true
  },
  'POST /extra': (key, body) => addExtraLesson(key, extraLessonSchema.parse(body)),
  'DELETE /extra': removeExtraLesson,
  'POST /move': (key, body) => moveLesson(key, lessonMoveSchema.parse(body)),
  'POST /off': cancelLesson,
  'DELETE /off': resumeLesson,
}

function handleLessonRequest({ method, path, body }: ApiRequest): Response {
  const [, groupId, classDate, action = ''] = LESSON_PATH.exec(path) ?? []
  if (!groupId || !classDate) return respond(404)

  const key = { groupId: decodeURIComponent(groupId), classDate }
  const lesson = readLesson(key)
  if (!lesson) return respond(404)

  const handler = LESSON_HANDLERS[`${method} ${action}`]
  if (handler) return respond(handler(key, body) ? 204 : 409)
  if (method === 'GET' && action === '') return respond(200, lesson)
  if (method === 'POST' && action === '/complete') return respond(200, completeLesson(key))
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
  if (path.startsWith('/api/student/')) return handleStudentAppRequest(request, getStudentToken())

  const session = handleSessionRequest(request)
  if (session) return session
  if (!getMe()) return respond(401)

  const [, from, to] = LESSONS_PATH.exec(path) ?? []
  if (method === 'GET' && from && to) return respond(200, listMyLessons({ from, to }))

  const [, journalId] = JOURNAL_PATH.exec(path) ?? []
  if (journalId) return handleJournalRequest(method, decodeURIComponent(journalId))

  return (
    handleGroupRequest(request) ??
    handleStudentRequest(request) ??
    handleTeacherRequest(request) ??
    handleCoinRequest(request) ??
    handleTextbookRequest(request) ??
    handleLessonRequest(request)
  )
}

export function handleMockRequest(request: ApiRequest): Response {
  try {
    return handleRequest(request)
  } catch (error) {
    if (error instanceof StoredDataError) throw error
    return respond(500)
  }
}
