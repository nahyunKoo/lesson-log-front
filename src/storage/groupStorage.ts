import type {
  Group,
  GroupColor,
  GroupSchedule,
  SchoolLevel,
  Semester,
  Student,
  Textbook,
} from '../types/group'
import { getGroupColorByIndex } from '../utils/groupColor'

const STORAGE_KEY = 'lesson-log:groups'

interface StoredStudent {
  id: string
  name: string
  schoolLevel?: SchoolLevel
  grade?: number
  semester?: Semester
  textbook?: Textbook
  textbooks?: Textbook[]
}

interface StoredGroup {
  id: string
  name: string
  students: StoredStudent[]
  schedule?: GroupSchedule
  color?: GroupColor
}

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

function normalizeSchedule(schedule: StoredGroup['schedule']): GroupSchedule | undefined {
  if (!schedule) return undefined
  if (!Array.isArray(schedule.days)) return undefined
  if (!schedule.startTime || !schedule.endTime) return undefined

  return {
    days: schedule.days,
    startTime: schedule.startTime,
    endTime: schedule.endTime,
  }
}

function normalizeGroup(group: StoredGroup, index: number): Group {
  return {
    id: group.id,
    name: group.name,
    students: group.students.map(normalizeStudent),
    schedule: normalizeSchedule(group.schedule),
    color: group.color ?? getGroupColorByIndex(index),
  }
}

const seedGroups: Group[] = [
  {
    id: 'group-1',
    name: '고1',
    students: [
      {
        id: 'student-1',
        name: '김민준',
        schoolLevel: 'high',
        grade: 1,
        semester: 'second',
        textbooks: ['쎈'],
      },
      {
        id: 'student-2',
        name: '이서연',
        schoolLevel: 'high',
        grade: 1,
        semester: 'second',
        textbooks: ['개념원리'],
      },
      {
        id: 'student-3',
        name: '박도윤',
        schoolLevel: 'high',
        grade: 1,
        semester: 'second',
        textbooks: ['RPM'],
      },
      {
        id: 'student-4',
        name: '최지우',
        schoolLevel: 'high',
        grade: 1,
        semester: 'second',
        textbooks: ['쎈'],
      },
    ],
    schedule: { days: ['mon', 'wed'], startTime: '19:00', endTime: '20:30' },
    color: 'lav',
  },
  {
    id: 'group-2',
    name: '중2',
    students: [
      {
        id: 'student-5',
        name: '정하준',
        schoolLevel: 'middle',
        grade: 2,
        semester: 'second',
        textbooks: ['개념쎈'],
      },
      {
        id: 'student-6',
        name: '한소율',
        schoolLevel: 'middle',
        grade: 2,
        semester: 'second',
        textbooks: ['쎈'],
      },
      {
        id: 'student-7',
        name: '오은우',
        schoolLevel: 'middle',
        grade: 2,
        semester: 'second',
        textbooks: ['RPM'],
      },
      {
        id: 'student-8',
        name: '배지안',
        schoolLevel: 'middle',
        grade: 2,
        semester: 'second',
        textbooks: ['기타'],
      },
    ],
    schedule: { days: ['tue', 'fri'], startTime: '17:00', endTime: '18:30' },
    color: 'pink',
  },
]

function readGroups(): Group[] | null {
  const raw = localStorage.getItem(STORAGE_KEY)
  if (!raw) return null

  try {
    const parsed = JSON.parse(raw) as StoredGroup[]
    const hadMissingColor = parsed.some((group) => !group.color)
    const normalized = parsed.map(normalizeGroup)

    // 순서로 정한 색이라 저장해 두지 않으면 반을 지웠을 때 다른 반의 색이 바뀐다.
    if (hadMissingColor) writeGroups(normalized)

    return normalized
  } catch {
    return null
  }
}

function writeGroups(groups: Group[]): void {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(groups))
}

export function getGroups(): Group[] {
  const stored = readGroups()
  if (stored) return stored

  writeGroups(seedGroups)
  return seedGroups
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
