import type { GroupSchedule } from '../types/group'
import { combineDateAndTime } from './weekRange'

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
