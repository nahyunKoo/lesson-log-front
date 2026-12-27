import type { Group } from '../types/group'
import type { Journal } from '../types/journal'
import { getWeekdayOf } from './scheduleOptions'
import { addDays, getWeekStart, isSameDay, startOfDay } from './weekRange'

const RECENT_LOOKBACK_DAYS = 21
const RECENT_LIMIT = 3

export type RecentJournalItem =
  { kind: 'written'; date: Date; journal: Journal } | { kind: 'missed'; date: Date; group: Group }

function getCreatedDay(journal: Journal): Date {
  return startOfDay(new Date(journal.createdAt))
}

export function getJournalsOn(date: Date, journals: Journal[]): Journal[] {
  return journals.filter((journal) => isSameDay(getCreatedDay(journal), date))
}

export function getUnwrittenGroupsOn(date: Date, groups: Group[], journals: Journal[]): Group[] {
  const weekday = getWeekdayOf(date)
  const writtenGroupIds = new Set(getJournalsOn(date, journals).map((journal) => journal.groupId))
  return groups.filter(
    (group) => group.schedule?.days.includes(weekday) && !writtenGroupIds.has(group.id),
  )
}

export function countJournalsInWeekOf(date: Date, journals: Journal[]): number {
  const weekStart = getWeekStart(date)
  const weekEnd = addDays(weekStart, 7)
  return journals.filter((journal) => {
    const day = getCreatedDay(journal)
    return day >= weekStart && day < weekEnd
  }).length
}

export function getRecentJournalItems(
  groups: Group[],
  journals: Journal[],
  today: Date,
  excludedDate: Date,
): RecentJournalItem[] {
  const written = journals
    .map((journal): RecentJournalItem => ({
      kind: 'written',
      date: getCreatedDay(journal),
      journal,
    }))
    .filter(({ date }) => date < today)

  const pastDays = Array.from({ length: RECENT_LOOKBACK_DAYS }, (_, index) =>
    addDays(today, -index - 1),
  )
  const missed = pastDays.flatMap((date) =>
    getUnwrittenGroupsOn(date, groups, journals).map((group): RecentJournalItem => ({
      kind: 'missed',
      date,
      group,
    })),
  )

  return [...written, ...missed]
    .filter(({ date }) => !isSameDay(date, excludedDate))
    .sort((a, b) => b.date.getTime() - a.date.getTime())
    .slice(0, RECENT_LIMIT)
}
