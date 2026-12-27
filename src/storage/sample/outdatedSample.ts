import type { Group } from '../../types/group'
import { sampleClasses } from './sampleClasses'

interface Example {
  id: string
  name: string
  startTime: string | undefined
  names: string[]
}

const FIRST_EXAMPLES: Example[] = [
  {
    id: 'group-1',
    name: '고1',
    startTime: '19:00',
    names: ['김민준', '이서연', '박도윤', '최지우'],
  },
  {
    id: 'group-2',
    name: '중2',
    startTime: '17:00',
    names: ['정하준', '한소율', '오은우', '배지안'],
  },
]

function toKey(examples: Example[]): string {
  return JSON.stringify(
    examples.map(({ id, name, startTime, names }) => [id, name, startTime, names]),
  )
}

// 손대지 않은 옛 예시인지 본다. 지금 예시에는 모두 look이 있어 한 번만 바뀐다.
export function isOutdatedSample(groups: Group[]): boolean {
  if (groups.some(({ students }) => students.some(({ look }) => look))) return false

  const stored = toKey(
    groups.map(({ id, name, schedule, students }) => ({
      id,
      name,
      startTime: schedule?.startTime,
      names: students.map((student) => student.name),
    })),
  )
  return stored === toKey(FIRST_EXAMPLES) || stored === toKey(sampleClasses)
}
