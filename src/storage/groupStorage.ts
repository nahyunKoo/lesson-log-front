import { z } from 'zod'

import { characterLookSchema } from '../types/character'
import {
  type Group,
  groupColorSchema,
  groupScheduleSchema,
  placeSchema,
  schoolLevelSchema,
  semesterSchema,
  type Student,
} from '../types/group'
import { getGroupColorByIndex } from '../utils/groupColor'
import { getPlaceByIndex } from '../utils/place'
import { addSampleJournals, JOURNALS_KEY } from './journalStorage'
import { addSampleLessons, LESSONS_KEY } from './lessonStorage'
import { isOutdatedSample } from './sample/outdatedSample'
import { createSampleData } from './sample/sampleRecords'
import { moveStoredDataAside, readStoredList, writeStoredList } from './storedList'

const STORAGE_KEY = 'lesson-log:groups'
const SAMPLE_KEYS = [STORAGE_KEY, JOURNALS_KEY, LESSONS_KEY]

const storedStudentSchema = z.object({
  id: z.string(),
  name: z.string(),
  schoolLevel: schoolLevelSchema.optional(),
  grade: z.number().optional(),
  semester: semesterSchema.optional(),
  textbook: z.string().optional(),
  textbooks: z.array(z.string()).optional(),
  look: characterLookSchema.optional().catch(undefined),
})

const storedGroupSchema = z.object({
  id: z.string(),
  name: z.string(),
  students: z.array(storedStudentSchema),
  schedule: groupScheduleSchema.optional().catch(undefined),
  color: groupColorSchema.optional(),
  place: placeSchema.optional(),
})

type StoredStudent = z.infer<typeof storedStudentSchema>
type StoredGroup = z.infer<typeof storedGroupSchema>

function normalizeStudent(student: StoredStudent): Student {
  return {
    id: student.id,
    name: student.name,
    schoolLevel: student.schoolLevel ?? 'middle',
    grade: student.grade ?? 1,
    semester: student.semester ?? 'first',
    textbooks: student.textbooks ?? (student.textbook ? [student.textbook] : []),
    ...(student.look && { look: student.look }),
  }
}

function normalizeGroup(group: StoredGroup, index: number): Group {
  return {
    ...group,
    students: group.students.map(normalizeStudent),
    color: group.color ?? getGroupColorByIndex(index),
    place: group.place ?? getPlaceByIndex(index),
  }
}

function writeGroups(groups: Group[]): void {
  writeStoredList(STORAGE_KEY, groups)
}

export function getGroups(): Group[] {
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

export function addGroup(group: Group): void {
  writeGroups([...getGroups(), group])
}

export function getGroup(id: string): Group | undefined {
  return getGroups().find((group) => group.id === id)
}

export function updateGroup(group: Group): void {
  writeGroups(getGroups().map((existing) => (existing.id === group.id ? group : existing)))
}

export function deleteGroup(id: string): void {
  writeGroups(getGroups().filter((group) => group.id !== id))
}
