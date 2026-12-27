import { useState } from 'react'

import { JournalCard } from '../../components/journal/JournalCard'
import { RecentJournalRow } from '../../components/journal/RecentJournalRow'
import { UnwrittenClassCard } from '../../components/journal/UnwrittenClassCard'
import { WeekCalendar } from '../../components/journal/WeekCalendar'
import { Card } from '../../components/layout/Card'
import { Chip } from '../../components/layout/Chip'
import { Screen } from '../../components/layout/Screen'
import { ScreenHeader } from '../../components/layout/ScreenHeader'
import { Section } from '../../components/layout/Section'
import { getGroups } from '../../storage/groupStorage'
import { getJournals } from '../../storage/journalStorage'
import { getFlowerState } from '../../utils/flowerState'
import {
  countJournalsInWeekOf,
  getJournalsOn,
  getRecentJournalItems,
  getUnwrittenGroupsOn,
} from '../../utils/journalList'
import { getWeekdayOf, WEEKDAY_FULL_LABEL_BY_VALUE } from '../../utils/scheduleOptions'
import {
  addDays,
  formatMonthDay,
  getWeekStart,
  startOfDay,
  toDateParam,
} from '../../utils/weekRange'

function getDefaultSelectedDate(weekStart: Date): Date {
  const today = startOfDay(new Date())
  const isTodayInWeek = today >= weekStart && today < addDays(weekStart, 7)
  return isTodayInWeek ? today : weekStart
}

export function JournalListPage() {
  const [journals] = useState(getJournals)
  const [groups] = useState(getGroups)
  const [selectedDate, setSelectedDate] = useState(() => startOfDay(new Date()))
  const weekStart = getWeekStart(selectedDate)

  const now = new Date()
  const today = startOfDay(now)
  const todayWeekday = getWeekdayOf(today)
  const remainingCount = groups.filter(
    (group) =>
      group.schedule?.days.includes(todayWeekday) &&
      getFlowerState(group, today, now, journals) === 'bud',
  ).length
  const weekJournalCount = countJournalsInWeekOf(today, journals)

  const dayJournals = getJournalsOn(selectedDate, journals)
  const unwrittenGroups = getUnwrittenGroupsOn(selectedDate, groups, journals)
  const recentItems = getRecentJournalItems(groups, journals, today, selectedDate)

  const handleMoveWeek = (days: number) => {
    setSelectedDate(getDefaultSelectedDate(addDays(weekStart, days)))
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
          title={formatMonthDay(today)}
          subtitle={`${WEEKDAY_FULL_LABEL_BY_VALUE[todayWeekday]} · 남은 일지 ${remainingCount}개`}
        />
      </div>

      <div className="relative z-10 mt-lg-section-gap rise" style={{ animationDelay: '0.05s' }}>
        <WeekCalendar
          weekStart={weekStart}
          selectedDate={selectedDate}
          groups={groups}
          journals={journals}
          onSelectDate={setSelectedDate}
          onJumpToDate={setSelectedDate}
          onPrevWeek={() => handleMoveWeek(-7)}
          onNextWeek={() => handleMoveWeek(7)}
        />
      </div>

      {journals.length === 0 ? (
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
              {dayJournals.length === 0 && unwrittenGroups.length === 0 && (
                <Card size="sm">
                  <p className="text-lg-sm font-semibold text-lg-ink-faint">
                    이 날은 수업이 없어요
                  </p>
                </Card>
              )}
              {dayJournals.map((journal) => (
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
            </div>
          </Section>

          {recentItems.length > 0 && (
            <Section title="지난 기록" hint="전체 보기">
              <div
                className="lg-card rise flex flex-col rounded-lg-sm px-4 py-1"
                style={{ animationDelay: '0.16s' }}
              >
                {recentItems.map((item, index) => (
                  <RecentJournalRow
                    key={
                      item.kind === 'written'
                        ? item.journal.id
                        : `${item.group.id}-${toDateParam(item.date)}`
                    }
                    item={item}
                    isLast={index === recentItems.length - 1}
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
