import type { GroupSchedule } from '../types/group'

function combineDateAndTime(date: Date, time: string): Date {
  const [hours, minutes] = time.split(':').map(Number)
  const result = new Date(date)
  result.setHours(hours, minutes, 0, 0)
  return result
}

// 꽃병 영역의 새싹(sprout) 상태 — 남은 시간을 1분 단위로 보여준다.
// "곧 시작"은 시작 1분 미만, 수업 중엔 끝나기 전까지 "수업 중".
export function formatClassTimeStatus(now: Date, classDate: Date, schedule: GroupSchedule): string {
  const start = combineDateAndTime(classDate, schedule.startTime)
  const end = combineDateAndTime(classDate, schedule.endTime)

  if (now >= start && now < end) return '수업 중'

  const diffMin = Math.max(0, Math.ceil((start.getTime() - now.getTime()) / 60000))
  if (diffMin < 1) return '곧 시작'

  const hours = Math.floor(diffMin / 60)
  const minutes = diffMin % 60
  if (hours === 0) return `${minutes}분 뒤 시작`
  if (minutes === 0) return `${hours}시간 뒤 시작`
  return `${hours}시간 ${minutes}분 뒤 시작`
}
