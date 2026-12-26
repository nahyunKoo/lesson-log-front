import type { Group, Student } from './types/group'
import type { Journal } from './types/journal'

export function createStudent(changes: Partial<Student> = {}): Student {
  return {
    id: 'student-1',
    name: '김민준',
    schoolLevel: 'middle',
    grade: 2,
    semester: 'second',
    textbooks: ['쎈'],
    ...changes,
  }
}

export function createGroup(changes: Partial<Group> = {}): Group {
  return {
    id: 'group-1',
    name: '중2',
    students: [],
    schedule: { days: ['mon'], startTime: '19:00', endTime: '20:30' },
    ...changes,
  }
}

export function createJournal(changes: Partial<Journal> = {}): Journal {
  const createdAt = '2026-12-28T21:00:00+09:00'
  return {
    id: 'journal-1',
    createdAt,
    updatedAt: createdAt,
    groupId: 'group-1',
    groupName: '중2',
    title: '',
    content: '',
    entries: [],
    note: '',
    classDate: '2026-12-28',
    ...changes,
  }
}
