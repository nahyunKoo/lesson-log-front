import type { GroupSchedule, Place, SchoolLevel } from '../../types/group'

export interface SampleClass extends GroupSchedule {
  id: string
  name: string
  place: Place
  schoolLevel: SchoolLevel
  grade: number
  textbook: string
  // 가장 최근 수업에서 낸 숙제의 시작 쪽
  lastPage: number
  // 첫 학생의 캐릭터가 sampleLooks에서 몇 번째인지
  firstLook: number
  // 최근 수업부터 적은 반 메모
  notes?: string[]
  latestMemo?: { studentIndex: number; memo: string }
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
    firstLook: 0,
    students: '고은결 남지호 도하윤 류시아',
  }),
  createClass('초5', {
    id: 'class-2',
    name: '사고력',
    days: ['tue', 'sat'],
    startTime: '16:00',
    endTime: '17:30',
    timesByDay: { sat: { startTime: '10:00', endTime: '11:30' } },
    textbook: '디딤돌 초5-1',
    lastPage: 42,
    firstLook: 5,
    notes: ['약수 구하기 연습함.'],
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
    firstLook: 10,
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
    firstLook: 15,
    notes: ['분수의 나눗셈 첫 시간. 다음 주 월요일 단원평가 안내함.', '분수의 곱셈 마무리함.'],
    latestMemo: { studentIndex: 1, memo: '통분에서 자주 틀림' },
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
    firstLook: 3,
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
    firstLook: 8,
    notes: ['일차방정식 활용 문제까지 풀이함.', '이항 연습함.', '등식의 성질 정리함.'],
    latestMemo: { studentIndex: 4, memo: '질문 많이 함' },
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
    firstLook: 13,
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
    firstLook: 1,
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
    firstLook: 6,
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
    firstLook: 11,
    notes: ['기울기 개념 다시 설명함.', '일차함수 뜻 설명함.'],
    latestMemo: { studentIndex: 2, memo: '86쪽 5번 다시 풀기로 함' },
    students: '김민준 이서연 남궁하늘별 박도윤 최지우 정하준 한소율 오은우',
  }),
  createClass('중3', {
    id: 'class-11',
    name: '내신',
    days: ['mon', 'thu', 'sat'],
    startTime: '20:30',
    endTime: '22:00',
    timesByDay: { sat: { startTime: '13:00', endTime: '14:30' } },
    textbook: 'RPM 중3-1',
    lastPage: 55,
    firstLook: 16,
    notes: ['단원 마무리 문제 풀이함.', '이차함수 그래프 복습함.'],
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
    firstLook: 4,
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
    firstLook: 9,
    students: '장하람 전서우 정다온 주예준',
  }),
]
