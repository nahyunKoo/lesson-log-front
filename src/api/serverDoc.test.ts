import { describe, expect, it } from 'vitest'
import { z } from 'zod'

import serverDoc from '../../docs/server-api.md?raw'
import studentDoc from '../../docs/student-api.md?raw'
import { coinGiftIdsSchema, coinGiftSchema, coinRecordSchema } from '../types/coin'
import { codeRequestSchema, connectionCodeSchema } from '../types/connection'
import {
  groupFormSchema,
  groupSchema,
  newStudentSchema,
  studentInfoSchema,
  studentProfileSchema,
} from '../types/group'
import { journalDetailSchema } from '../types/journal'
import {
  completedLessonSchema,
  extraLessonSchema,
  lessonEntrySchema,
  lessonMoveSchema,
  lessonNoteSchema,
  lessonSchema,
  lessonSummarySchema,
  studentLessonSchema,
} from '../types/lesson'
import {
  homeworkCheckSchema,
  purchaseSchema,
  studentClassSchema,
  studentCodeSchema,
  studentHistorySchema,
  studentHomeSchema,
  studentLookSchema,
  studentShopSchema,
} from '../types/studentApp'
import {
  accountStartSchema,
  loginSchema,
  meSchema,
  newTeacherSchema,
  teacherCodeSchema,
  teacherSchema,
} from '../types/teacher'
import { textbookFormSchema, textbookSchema } from '../types/textbook'

const LESSON = '/api/groups/:groupId/lessons/:date'
const SCHEMA_BY_REQUEST: Record<string, z.ZodType> = {
  'GET /api/me': meSchema,
  'POST /api/login': loginSchema,
  'POST /api/teacher-codes/check': teacherCodeSchema,
  'POST /api/teacher-codes/use': accountStartSchema,
  'GET /api/teachers': z.array(teacherSchema),
  'POST /api/teachers': newTeacherSchema,
  'POST /api/teachers/:teacherId/code': teacherCodeSchema,
  'GET /api/groups': z.array(groupSchema),
  'POST /api/groups': groupFormSchema,
  'PUT /api/groups/:groupId': groupFormSchema,
  'GET /api/students': z.array(studentProfileSchema),
  'POST /api/students': newStudentSchema,
  'PUT /api/students/:studentId': studentInfoSchema,
  'GET /api/students/:studentId/lessons': z.array(studentLessonSchema),
  'GET /api/students/:studentId/coins': z.array(coinRecordSchema),
  'POST /api/coin-gifts': coinGiftSchema,
  'POST /api/coin-gifts/cancel': coinGiftIdsSchema,
  'POST /api/student-codes': codeRequestSchema,
  'POST /api/students/:studentId/reset-connection': connectionCodeSchema,
  'GET /api/textbooks': z.array(textbookSchema),
  'POST /api/textbooks': textbookFormSchema,
  'PUT /api/textbooks/:textbookId': textbookFormSchema,
  'GET /api/lessons?from=:date&to=:date': z.array(lessonSummarySchema),
  [`GET ${LESSON}`]: lessonSchema,
  [`PUT ${LESSON}/students/:studentId`]: lessonEntrySchema,
  [`PUT ${LESSON}/note`]: lessonNoteSchema,
  [`POST ${LESSON}/complete`]: completedLessonSchema,
  [`POST ${LESSON}/extra`]: extraLessonSchema,
  [`POST ${LESSON}/move`]: lessonMoveSchema,
  'GET /api/journals/:journalId': journalDetailSchema,
  'POST /api/student/session': studentCodeSchema,
  'GET /api/student/home': studentHomeSchema,
  'PUT /api/student/homework/:itemId/check': homeworkCheckSchema,
  'GET /api/student/history': studentHistorySchema,
  'GET /api/student/shop': studentShopSchema,
  'POST /api/student/purchases': purchaseSchema,
  'PUT /api/student/look': studentLookSchema,
  'GET /api/student/class': z.array(studentClassSchema),
}

const examples = [
  ...`${serverDoc}\n${studentDoc}`.matchAll(
    /^## `(.+)`$(?:(?!^## )[\s\S])*?```json\n([\s\S]*?)```/gm,
  ),
].map(([, request = '', json = '']) => ({ request, example: JSON.parse(json) as unknown }))

describe('서버 API 문서', () => {
  it('화면이 부르는 요청마다 예시가 하나씩 있다', () => {
    expect(examples.map(({ request }) => request)).toEqual(Object.keys(SCHEMA_BY_REQUEST))
  })

  it.each(examples)('$request 예시는 화면의 타입과 똑같다', ({ request, example }) => {
    expect(SCHEMA_BY_REQUEST[request]?.parse(example)).toEqual(example)
  })
})
