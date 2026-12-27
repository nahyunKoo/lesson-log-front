import { z } from 'zod'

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
import { addSampleJournals } from './journalStorage'
import { addSampleLessons } from './lessonStorage'
import { createSampleData } from './sample/sampleRecords'
import { readStoredList, writeStoredList } from './storedList'

const STORAGE_KEY = 'lesson-log:groups'

const storedStudentSchema = z.object({
  id: z.string(),
  name: z.string(),
  schoolLevel: schoolLevelSchema.optional(),
  grade: z.number().optional(),
  semester: semesterSchema.optional(),
  textbook: z.string().optional(),
  textbooks: z.array(z.string()).optional(),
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
  const stored = readStoredList(STORAGE_KEY, storedGroupSchema)
  if (stored) return stored.map(normalizeGroup)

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
