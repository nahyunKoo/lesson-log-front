import type { Group, Student, StudentProfile } from './types/group'
import type { Lesson, LessonStudent, LessonSummary } from './types/lesson'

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

export function createStudentProfile(changes: Partial<StudentProfile> = {}): StudentProfile {
  return { ...createStudent(), number: '260001', isConnected: true, coins: 0, ...changes }
}

export function createGroup(changes: Partial<Group> = {}): Group {
  return {
    id: 'group-1',
    name: '중2',
    teacherId: 'teacher-1',
    students: [createStudent()],
    schedule: { days: ['mon', 'wed'], startTime: '19:00', endTime: '20:30' },
    coinsPerWeek: 60,
    ...changes,
  }
}

export function createLessonStudent(changes: Partial<LessonStudent> = {}): LessonStudent {
  return {
    id: 'student-1',
    name: '김민준',
    textbooks: ['쎈'],
    entry: { studentId: 'student-1', previousResult: null, progress: '일차함수', homework: [] },
    isSaved: false,
    previous: {
      classDate: '2026-12-21',
      homework: [{ id: 'book', kind: 'book', title: '쎈', startPage: 80, endPage: 83 }],
    },
    nextPageByBook: { 쎈: 84 },
    ...changes,
  }
}

export function createLesson(changes: Partial<Lesson> = {}): Lesson {
  return {
    groupId: 'group-1',
    groupName: '중2',
    place: 'meadow',
    classDate: '2026-12-28',
    startTime: '19:00',
    endTime: '20:30',
    isExtra: false,
    previousProgress: '',
    note: '',
    students: [],
    journalId: null,
    hasUnfinishedChanges: false,
    ...changes,
  }
}

export function createLessonSummary(changes: Partial<LessonSummary> = {}): LessonSummary {
  return {
    groupId: 'group-1',
    groupName: '중2',
    place: 'meadow',
    classDate: '2026-12-28',
    startTime: '19:00',
    endTime: '20:30',
    isExtra: false,
    isOff: false,
    progress: '',
    note: '',
    students: [],
    journalId: null,
    hasUnfinishedChanges: false,
    ...changes,
  }
}
