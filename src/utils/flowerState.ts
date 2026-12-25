import type { FlowerState } from '../components/flower/ClassFlower'
import type { Group, GroupColor } from '../types/group'
import type { Journal } from '../types/journal'
import { getWeekdayOf } from './scheduleOptions'
import { addDays, isSameDay, parseDateParam } from './weekRange'

function combineDateAndTime(date: Date, time: string): Date {
  const [hours, minutes] = time.split(':').map(Number)
  const result = new Date(date)
  result.setHours(hours, minutes, 0, 0)
  return result
}

// design-spec.md 4-2: a journal belongs to the class day its classDate says,
// not the moment it was actually saved (createdAt) — so writing the next day
// still lands the flower/calendar on the day the class happened.
function getJournalClassDate(journal: Journal): Date {
  return parseDateParam(journal.classDate) ?? new Date(journal.createdAt)
}

export function getFlowerState(group: Group, date: Date, now: Date, journals: Journal[]): FlowerState {
  const written = journals.some(
    (journal) => journal.groupId === group.id && isSameDay(getJournalClassDate(journal), date),
  )
  if (written) return 'bloom'
  if (!group.schedule) return 'sprout'

  const end = combineDateAndTime(date, group.schedule.endTime)
  if (now < end) return 'sprout'
  if (isSameDay(date, now)) return 'bud'
  return 'missed'
}

// "지난 기록" 목록이 과거를 훑는 범위(JournalListPage.RECENT_LOOKBACK_DAYS)와
// 맞춘, 남은 일지 집계가 거슬러 올라가는 한도.
const REMAINING_LOOKBACK_DAYS = 21

// design-spec.md 5-2: 수업 탭 "남은 일지 N" 칩 — 오늘 수업 중 아직 못 쓴 것(bud)과
// 지난 수업 중 놓친 것(missed)을 합친 수.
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

// 꽃병 영역: 처음 진입 시 기본 선택 — 일지 안 쓴 반(bud) > 다음 수업(가장 가까운
// sprout, 수업 중 포함) > 마지막 수업 순. `classes`는 시작 시간 오름차순이어야 한다.
export function pickDefaultSelectedGroupId(
  classes: { group: Group; state: FlowerState }[],
): string | null {
  if (classes.length === 0) return null

  const unwritten = classes.find((entry) => entry.state === 'bud')
  if (unwritten) return unwritten.group.id

  const upcoming = classes.find((entry) => entry.state === 'sprout')
  if (upcoming) return upcoming.group.id

  return classes[classes.length - 1].group.id
}

// design-spec.md 4-3: 그날 작성 완료된 일지들의 반 색을, 수업 시작 시간 순으로 모은 배열.
// 주간 띠(WeekCalendar)와 월 선택 팝오버(MonthPickerPopover) 양쪽의 날짜 꽃/점 표시가 같이 쓴다.
export function getDayFlowerColors(day: Date, groups: Group[], journals: Journal[]): GroupColor[] {
  return journals
    .filter((journal) => isSameDay(new Date(journal.createdAt), day))
    .map((journal) => ({ group: groups.find((group) => group.id === journal.groupId) }))
    .filter((entry): entry is { group: Group } => Boolean(entry.group))
    .sort((a, b) => (a.group.schedule?.startTime ?? '').localeCompare(b.group.schedule?.startTime ?? ''))
    .map((entry) => entry.group.color ?? 'lav')
}
