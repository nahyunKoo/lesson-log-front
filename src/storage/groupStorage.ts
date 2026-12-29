import { z } from 'zod'

import {
  coinsPerWeekSchema,
  DEFAULT_COINS_PER_WEEK,
  type Group,
  groupColorSchema,
  groupScheduleSchema,
  placeSchema,
} from '../types/group'
import { getGroupColorByIndex } from '../utils/groupColor'
import { getPlaceByIndex } from '../utils/place'
import { addSampleJournals, JOURNALS_KEY } from './journalStorage'
import { addSampleLessons, LESSONS_KEY } from './lessonStorage'
import { isOutdatedSample } from './sample/outdatedSample'
import { createSampleData } from './sample/sampleRecords'
import { moveStoredDataAside, readStoredList, writeStoredList } from './storedList'
import { normalizeStudent, storedStudentSchema } from './studentStorage'
import { getTeacherIdByIndex } from './teacherStorage'

const STORAGE_KEY = 'lesson-log:groups'
const SAMPLE_KEYS = [STORAGE_KEY, JOURNALS_KEY, LESSONS_KEY]

const storedGroupSchema = z.object({
  id: z.string(),
  name: z.string(),
  teacherId: z.string().optional(),
  students: z.array(storedStudentSchema),
  schedule: groupScheduleSchema.optional().catch(undefined),
  coinsPerWeek: coinsPerWeekSchema.optional(),
  color: groupColorSchema.optional(),
  place: placeSchema.optional(),
  // 시간표를 바꾸기 전 수업이 달력에서 바뀌지 않게, 언제까지 쓴 시간표인지 남긴다.
  pastSchedules: z
    .array(z.object({ until: z.string(), schedule: groupScheduleSchema.optional() }))
    .optional(),
})

type StoredGroup = z.infer<typeof storedGroupSchema>
export type GroupRecord = Group & Pick<StoredGroup, 'pastSchedules'>

function normalizeGroup(group: StoredGroup, index: number): GroupRecord {
  return {
    ...group,
    students: group.students.map(normalizeStudent),
    coinsPerWeek: group.coinsPerWeek ?? DEFAULT_COINS_PER_WEEK,
    color: group.color ?? getGroupColorByIndex(index),
    place: group.place ?? getPlaceByIndex(index),
    teacherId: group.teacherId ?? getTeacherIdByIndex(index),
  }
}

function writeGroups(groups: GroupRecord[]): void {
  writeStoredList(STORAGE_KEY, groups)
}

export function getGroups(): GroupRecord[] {
  const stored = readStoredList(STORAGE_KEY, storedGroupSchema)?.map(normalizeGroup)
  if (stored && !isOutdatedSample(stored)) return stored
  if (stored) SAMPLE_KEYS.forEach(moveStoredDataAside)

  const sample = createSampleData(new Date())
  const groups = sample.groups.map(normalizeGroup)
  writeGroups(groups)
  addSampleJournals(sample.journals)
  addSampleLessons(sample.lessons)
  return groups
}

export function addGroup(group: GroupRecord): void {
  writeGroups([...getGroups(), group])
}

export function getGroup(id: string): GroupRecord | undefined {
  return getGroups().find((group) => group.id === id)
}

export function updateGroup(group: GroupRecord): void {
  writeGroups(getGroups().map((existing) => (existing.id === group.id ? group : existing)))
}

export function deleteGroup(id: string): void {
  writeGroups(getGroups().filter((group) => group.id !== id))
}
