import type { FlowerState } from '../types/flower'
import type { Group, GroupColor } from '../types/group'
import type { Journal } from '../types/journal'
import { getJournalClassDate } from './journalDate'
import { getWeekdayOf } from './scheduleOptions'
import { addDays, combineDateAndTime, isSameDay, startOfDay } from './weekRange'

const REMAINING_LOOKBACK_DAYS = 21

export interface ClassWithState {
  group: Group
  state: FlowerState
}

function compareStartTime(a: Group, b: Group): number {
  return (a.schedule?.startTime ?? '').localeCompare(b.schedule?.startTime ?? '')
}

export function getFlowerState(
  group: Group,
  date: Date,
  now: Date,
  journals: Journal[],
): FlowerState {
  const isWritten = journals.some(
    (journal) => journal.groupId === group.id && isSameDay(getJournalClassDate(journal), date),
  )
  if (isWritten) return 'bloom'
  if (!group.schedule) return 'sprout'

  const end = combineDateAndTime(date, group.schedule.endTime)
  if (now < end) return 'sprout'
  if (isSameDay(date, now)) return 'bud'
  return 'missed'
}

export function getClassesToday(groups: Group[], journals: Journal[], now: Date): ClassWithState[] {
  const today = startOfDay(now)
  const weekday = getWeekdayOf(today)
  return groups
    .filter((group) => group.schedule?.days.includes(weekday))
    .sort(compareStartTime)
    .map((group) => ({ group, state: getFlowerState(group, today, now, journals) }))
}

export function countRemainingJournals(
  groups: Group[],
  journals: Journal[],
  today: Date,
  now: Date,
): number {
  let count = 0

  for (const group of groups) {
    if (!group.schedule) continue

    for (let offset = 0; offset <= REMAINING_LOOKBACK_DAYS; offset += 1) {
      const date = addDays(today, -offset)
      if (!group.schedule.days.includes(getWeekdayOf(date))) continue

      const state = getFlowerState(group, date, now, journals)
      if (state === 'bud' || state === 'missed') count += 1
    }
  }

  return count
}

export function pickDefaultSelectedGroupId(classesByStartTime: ClassWithState[]): string | null {
  const picked =
    classesByStartTime.find(({ state }) => state === 'bud') ??
    classesByStartTime.find(({ state }) => state === 'sprout') ??
    classesByStartTime.at(-1)
  return picked?.group.id ?? null
}

export function getDayFlowerColors(day: Date, groups: Group[], journals: Journal[]): GroupColor[] {
  return journals
    .filter((journal) => isSameDay(getJournalClassDate(journal), day))
    .flatMap((journal) => groups.find((group) => group.id === journal.groupId) ?? [])
    .sort(compareStartTime)
    .map((group) => group.color ?? 'lav')
}
