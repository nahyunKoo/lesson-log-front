import type { Group } from '../types/group'

const STORAGE_KEY = 'lesson-log:groups'

const seedGroups: Group[] = [
  {
    id: 'group-1',
    name: '고1 수요반',
    students: [
      { id: 'student-1', name: '김민준', schoolLevel: 'high', grade: 1, semester: 'second', textbooks: ['쎈'] },
      { id: 'student-2', name: '이서연', schoolLevel: 'high', grade: 1, semester: 'second', textbooks: ['개념원리'] },
      { id: 'student-3', name: '박도윤', schoolLevel: 'high', grade: 1, semester: 'second', textbooks: ['RPM'] },
      { id: 'student-4', name: '최지우', schoolLevel: 'high', grade: 1, semester: 'second', textbooks: ['쎈'] },
    ],
  },
  {
    id: 'group-2',
    name: '중2 금요반',
    students: [
      { id: 'student-5', name: '정하준', schoolLevel: 'middle', grade: 2, semester: 'second', textbooks: ['개념쎈'] },
      { id: 'student-6', name: '한소율', schoolLevel: 'middle', grade: 2, semester: 'second', textbooks: ['쎈'] },
      { id: 'student-7', name: '오은우', schoolLevel: 'middle', grade: 2, semester: 'second', textbooks: ['RPM'] },
      { id: 'student-8', name: '배지안', schoolLevel: 'middle', grade: 2, semester: 'second', textbooks: ['기타'] },
    ],
  },
]

function readGroups(): Group[] | null {
  const raw = localStorage.getItem(STORAGE_KEY)
  if (!raw) return null

  try {
    return JSON.parse(raw) as Group[]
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
