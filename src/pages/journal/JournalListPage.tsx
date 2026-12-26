import { useState } from 'react'
import { Card } from '../../components/layout/Card'
import { Chip } from '../../components/layout/Chip'
import { Screen } from '../../components/layout/Screen'
import { ScreenHeader } from '../../components/layout/ScreenHeader'
import { Section } from '../../components/layout/Section'
import { JournalCard } from '../../components/journal/JournalCard'
import { RecentJournalRow, type RecentJournalItem } from '../../components/journal/RecentJournalRow'
import { UnwrittenClassCard } from '../../components/journal/UnwrittenClassCard'
import { WeekCalendar } from '../../components/journal/WeekCalendar'
import { getGroups } from '../../storage/groupStorage'
import { getJournals } from '../../storage/journalStorage'
import { getFlowerState } from '../../utils/flowerState'
import { getTodayWeekday, getWeekdayOf, WEEKDAY_FULL_LABEL_BY_VALUE } from '../../utils/scheduleOptions'
import { addDays, getWeekStart, isSameDay, startOfDay, toDateParam } from '../../utils/weekRange'

// "지난 기록"에 놓친(missed) 수업을 섞어 보여주기 위해 거슬러 올라가는 범위.
// 끝없이 과거를 훑지 않도록 적당히 넉넉한 한도만 둔다.
const RECENT_LOOKBACK_DAYS = 21
const RECENT_LIMIT = 3

function getTodayTitle(date: Date): string {
  return `${date.getMonth() + 1}월 ${date.getDate()}일`
}

interface JournalListState {
  weekStart: Date
  selectedDate: Date
}

// A date is always selected now (no more "whole week" view) — default to
// today when its week is in view, otherwise the first day of the week.
function getDefaultSelectedDate(weekStart: Date): Date {
  const today = startOfDay(new Date())
  const weekEnd = addDays(weekStart, 7)
  return today >= weekStart && today < weekEnd ? today : weekStart
}

function getInitialState(): JournalListState {
  const weekStart = getWeekStart(new Date())
  return { weekStart, selectedDate: getDefaultSelectedDate(weekStart) }
}

export function JournalListPage() {
  const [journals] = useState(() => getJournals())
  const [groups] = useState(() => getGroups())
  const [state, setState] = useState<JournalListState>(getInitialState)
  const { weekStart, selectedDate } = state

  const hasJournals = journals.length > 0

  const now = new Date()
  const today = startOfDay(now)
  const todayWeekday = getTodayWeekday()

  // design-spec.md 5-2/4-2: 칩·부제 둘 다 쓰는 "남은 일지" 수 — 오늘 수업 중 아직
  // 안 쓴(bud) 것. HomePage의 같은 계산을 그대로 따른다.
  const todayFlowerStates = groups
    .filter((group) => group.schedule?.days.includes(todayWeekday))
    .map((group) => getFlowerState(group, today, now, journals))
  const remainingCount = todayFlowerStates.filter((flowerState) => flowerState === 'bud').length

  // design-spec.md 5-2: "이번 주 기록 N" — 이번 주(오늘이 속한 주)에 작성 완료된 일지 수.
  const currentWeekStart = getWeekStart(today)
  const currentWeekEnd = addDays(currentWeekStart, 7)
  const weekJournalCount = journals.filter((journal) => {
    const date = startOfDay(new Date(journal.createdAt))
    return date >= currentWeekStart && date < currentWeekEnd
  }).length

  const selectedWeekday = getWeekdayOf(selectedDate)
  const journalsThisDay = journals.filter((journal) =>
    isSameDay(new Date(journal.createdAt), selectedDate),
  )
  const coveredGroupIds = new Set(journalsThisDay.map((journal) => journal.groupId))
  const unwrittenGroups = groups.filter(
    (group) => group.schedule?.days.includes(selectedWeekday) && !coveredGroupIds.has(group.id),
  )

  const recentItems: RecentJournalItem[] = []
  for (const journal of journals) {
    const date = startOfDay(new Date(journal.createdAt))
    if (date >= today || isSameDay(date, selectedDate)) continue
    recentItems.push({ kind: 'written', date, journal })
  }
  for (let offset = 1; offset <= RECENT_LOOKBACK_DAYS; offset += 1) {
    const date = addDays(today, -offset)
    if (isSameDay(date, selectedDate)) continue
    const weekday = getWeekdayOf(date)
    for (const group of groups) {
      if (!group.schedule?.days.includes(weekday)) continue
      const written = journals.some(
        (journal) => journal.groupId === group.id && isSameDay(new Date(journal.createdAt), date),
      )
      if (!written) recentItems.push({ kind: 'missed', date, group })
    }
  }
  recentItems.sort((a, b) => b.date.getTime() - a.date.getTime())
  const recentJournals = recentItems.slice(0, RECENT_LIMIT)

  const handlePrevWeek = () => {
    setState((current) => {
      const nextWeekStart = addDays(current.weekStart, -7)
      return { weekStart: nextWeekStart, selectedDate: getDefaultSelectedDate(nextWeekStart) }
    })
  }

  const handleNextWeek = () => {
    setState((current) => {
      const nextWeekStart = addDays(current.weekStart, 7)
      return { weekStart: nextWeekStart, selectedDate: getDefaultSelectedDate(nextWeekStart) }
    })
  }

  const handleSelectDate = (date: Date) => {
    setState((current) => ({ ...current, selectedDate: date }))
  }

  // From the month picker: the date may fall in a different week entirely.
  const handleJumpToDate = (date: Date) => {
    setState({ weekStart: getWeekStart(date), selectedDate: date })
  }

  return (
    <Screen bottom="tabs">
      <div className="rise">
        <ScreenHeader
          right={
            weekJournalCount > 0 && (
              <Chip dotColor="var(--color-lg-dot-week)">이번 주 기록 {weekJournalCount}</Chip>
            )
          }
          title={getTodayTitle(today)}
          subtitle={`${WEEKDAY_FULL_LABEL_BY_VALUE[todayWeekday]} · 남은 일지 ${remainingCount}개`}
        />
      </div>

      <div className="relative z-10 mt-lg-section-gap rise" style={{ animationDelay: '0.05s' }}>
        <WeekCalendar
          weekStart={weekStart}
          selectedDate={selectedDate}
          groups={groups}
          journals={journals}
          onSelectDate={handleSelectDate}
          onJumpToDate={handleJumpToDate}
          onPrevWeek={handlePrevWeek}
          onNextWeek={handleNextWeek}
        />
      </div>

      {!hasJournals ? (
        <div className="mt-lg-section-gap rise" style={{ animationDelay: '0.1s' }}>
          <Card size="sm">
            <p className="text-lg-sm font-semibold text-lg-ink-faint">아직 작성된 일지가 없어요</p>
            <p className="text-lg-xs text-lg-ink-faint">새로 작성해보세요</p>
          </Card>
        </div>
      ) : (
        <>
          <Section>
            <div className="rise flex flex-col gap-lg-section" style={{ animationDelay: '0.1s' }}>
              {journalsThisDay.length === 0 && unwrittenGroups.length === 0 ? (
                <Card size="sm">
                  <p className="text-lg-sm font-semibold text-lg-ink-faint">이 날은 수업이 없어요</p>
                </Card>
              ) : (
                <>
                  {journalsThisDay.map((journal) => (
                    <JournalCard key={journal.id} journal={journal} />
                  ))}
                  {unwrittenGroups.map((group) => (
                    <UnwrittenClassCard
                      key={group.id}
                      group={group}
                      date={selectedDate}
                      state={getFlowerState(group, selectedDate, now, journals)}
                    />
                  ))}
                </>
              )}
            </div>
          </Section>

          {recentJournals.length > 0 && (
            <Section title="지난 기록" hint="전체 보기">
              <div
                className="lg-card rise flex flex-col rounded-lg-sm px-4 py-1"
                style={{ animationDelay: '0.16s' }}
              >
                {recentJournals.map((item, index) => (
                  <RecentJournalRow
                    key={
                      item.kind === 'written'
                        ? item.journal.id
                        : `${item.group.id}-${toDateParam(item.date)}`
                    }
                    item={item}
                    isLast={index === recentJournals.length - 1}
                  />
                ))}
              </div>
            </Section>
          )}
        </>
      )}
    </Screen>
  )
}
