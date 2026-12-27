import type { Place, SchoolLevel, Weekday } from '../../types/group'

export interface SampleClass {
  id: string
  name: string
  place: Place
  schoolLevel: SchoolLevel
  grade: number
  days: Weekday[]
  startTime: string
  endTime: string
  textbook: string
  // 가장 최근 수업에서 낸 숙제의 시작 쪽
  lastPage: number
  names: string[]
}

type YearInfo = Pick<SampleClass, 'place' | 'schoolLevel' | 'grade'>
type ClassInfo = Omit<SampleClass, keyof YearInfo | 'names'> & { students: string }

const YEARS = {
  초5: { place: 'meadow', schoolLevel: 'elementary', grade: 5 },
  초6: { place: 'beach', schoolLevel: 'elementary', grade: 6 },
  중1: { place: 'forest', schoolLevel: 'middle', grade: 1 },
  중2: { place: 'snow', schoolLevel: 'middle', grade: 2 },
  중3: { place: 'night', schoolLevel: 'middle', grade: 3 },
} satisfies Record<string, YearInfo>

function createClass(year: keyof typeof YEARS, { students, ...info }: ClassInfo): SampleClass {
  return { ...YEARS[year], ...info, name: `${year} ${info.name}`, names: students.split(' ') }
}

export const sampleClasses: SampleClass[] = [
  createClass('초5', {
    id: 'class-1',
    name: '기본',
    days: ['fri'],
    startTime: '15:00',
    endTime: '16:30',
    textbook: '디딤돌 초5-1',
    lastPage: 44,
    students: '고은결 남지호 도하윤 류시아',
  }),
  createClass('초5', {
    id: 'class-2',
    name: '사고력',
    days: ['tue', 'sat'],
    startTime: '16:00',
    endTime: '17:30',
    textbook: '디딤돌 초5-1',
    lastPage: 42,
    students: '안도윤 유나경 홍시윤 전가온',
  }),
  createClass('초6', {
    id: 'class-3',
    name: '사고력',
    days: ['sun'],
    startTime: '10:00',
    endTime: '11:30',
    textbook: '최상위 초6-1',
    lastPage: 50,
    students: '변지훈 봉서윤 성하율 송이준',
  }),
  createClass('초6', {
    id: 'class-4',
    name: '선행',
    days: ['mon', 'wed'],
    startTime: '16:00',
    endTime: '17:30',
    textbook: '최상위 초6-1',
    lastPage: 30,
    students: '강시우 임하은 조은서 윤도현 한지호 송예린',
  }),
  createClass('초6', {
    id: 'class-5',
    name: '심화',
    days: ['fri'],
    startTime: '16:30',
    endTime: '18:00',
    textbook: '최상위 초6-1',
    lastPage: 50,
    students: '마준서 민채아 박시온 방유리',
  }),
  createClass('중1', {
    id: 'class-6',
    name: '기본',
    days: ['mon', 'tue', 'thu'],
    startTime: '17:30',
    endTime: '19:00',
    textbook: '개념원리 중1-1',
    lastPage: 61,
    students: '백서진 문채원 신유준 오지안 권다은 배현우 류하린',
  }),
  createClass('중1', {
    id: 'class-7',
    name: '선행',
    days: ['fri'],
    startTime: '18:00',
    endTime: '19:30',
    textbook: '개념원리 중1-1',
    lastPage: 28,
    students: '신다온 심재윤 안서아 양지훈',
  }),
  createClass('중2', {
    id: 'class-8',
    name: '기본',
    days: ['fri'],
    startTime: '19:30',
    endTime: '21:00',
    textbook: '쎈 중2-1',
    lastPage: 28,
    students: '엄태오 여하진 오세린 우도경',
  }),
  createClass('중2', {
    id: 'class-9',
    name: '내신',
    days: ['sun'],
    startTime: '13:00',
    endTime: '14:30',
    textbook: '쎈 중2-1',
    lastPage: 28,
    students: '원지안 유태민 은소리 이로운',
  }),
  createClass('중2', {
    id: 'class-10',
    name: '심화',
    days: ['mon', 'wed'],
    startTime: '19:00',
    endTime: '20:30',
    textbook: '쎈 중2-1',
    lastPage: 80,
    students: '김민준 이서연 남궁하늘별 박도윤 최지우 정하준 한소율 오은우',
  }),
  createClass('중3', {
    id: 'class-11',
    name: '내신',
    days: ['mon', 'thu'],
    startTime: '20:30',
    endTime: '22:00',
    textbook: 'RPM 중3-1',
    lastPage: 55,
    students: '서지민 고은찬 장수아 양준서 노아린',
  }),
  createClass('중3', {
    id: 'class-12',
    name: '선행',
    days: ['sun'],
    startTime: '17:00',
    endTime: '18:30',
    textbook: '쎈 중3-1',
    lastPage: 28,
    students: '지유찬 차은결 천하린 추민서',
  }),
  createClass('중3', {
    id: 'class-13',
    name: '심화',
    days: ['sun'],
    startTime: '15:00',
    endTime: '16:30',
    textbook: 'RPM 중3-1',
    lastPage: 16,
    students: '장하람 전서우 정다온 주예준',
  }),
]
