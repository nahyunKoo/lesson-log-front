import type { FlowerState } from '../components/flower/ClassFlower'
import type { Group } from '../types/group'
import type { Journal } from '../types/journal'
import { isSameDay } from './weekRange'

function combineDateAndTime(date: Date, time: string): Date {
  const [hours, minutes] = time.split(':').map(Number)
  const result = new Date(date)
  result.setHours(hours, minutes, 0, 0)
  return result
}

// design-spec.md 4-2: written journals are matched to a class day by
// `createdAt`'s date (there's no `classDate` field yet — out of scope here,
// only needed once the 일지 tab's past-day calendar is redesigned).
export function getFlowerState(group: Group, date: Date, now: Date, journals: Journal[]): FlowerState {
  const written = journals.some(
    (journal) => journal.groupId === group.id && isSameDay(new Date(journal.createdAt), date),
  )
  if (written) return 'bloom'
  if (!group.schedule) return 'sprout'

  const end = combineDateAndTime(date, group.schedule.endTime)
  if (now < end) return 'sprout'
  if (isSameDay(date, now)) return 'bud'
  return 'missed'
}
