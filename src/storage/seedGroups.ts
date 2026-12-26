import type { Group } from '../types/group'

export const seedGroups: Group[] = [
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
