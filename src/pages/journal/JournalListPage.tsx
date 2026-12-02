import { useMemo, useState } from 'react'
import { emptyDayCardClassName } from '../../components/common/cardStyles'
import EmptyState from '../../components/common/EmptyState'
import HeaderActionButton from '../../components/common/HeaderActionButton'
import PageHeader from '../../components/common/PageHeader'
import SectionHead from '../../components/common/SectionHead'
import JournalCard from '../../components/journal/JournalCard'
import RecentJournalRow from '../../components/journal/RecentJournalRow'
import UnwrittenClassCard from '../../components/journal/UnwrittenClassCard'
import WeekCalendar from '../../components/journal/WeekCalendar'
import { getGroups } from '../../storage/groupStorage'
import { getJournals } from '../../storage/journalStorage'
import { getWeekdayOf } from '../../utils/scheduleOptions'
import {
  addDays,
  formatFullDateWithWeekday,
  getWeekStart,
  isSameDay,
  startOfDay,
  toDateParam,
} from '../../utils/weekRange'

const RECENT_JOURNALS_LIMIT = 3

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

function JournalListPage() {
  const [journals] = useState(() =>
    [...getJournals()].sort((a, b) => b.createdAt.localeCompare(a.createdAt)),
  )
  const [groups] = useState(() => getGroups())
  const [state, setState] = useState<JournalListState>(getInitialState)
  const { weekStart, selectedDate } = state

  const hasJournals = journals.length > 0
  const isSelectedDateInFuture = selectedDate > startOfDay(new Date())

  const { journalsThisDay, unwrittenGroups } = useMemo(() => {
    const weekday = getWeekdayOf(selectedDate)
    const journalsThisDay = journals.filter((journal) =>
      isSameDay(new Date(journal.createdAt), selectedDate),
    )
    const coveredGroupIds = new Set(journalsThisDay.map((journal) => journal.groupId))
    const unwrittenGroups = groups.filter(
      (group) => group.schedule?.days.includes(weekday) && !coveredGroupIds.has(group.id),
    )

    return { journalsThisDay, unwrittenGroups }
  }, [groups, journals, selectedDate])

  const classCountForSelectedDate = journalsThisDay.length + unwrittenGroups.length

  const recentJournals = useMemo(
    () =>
      journals
        .filter((journal) => !isSameDay(new Date(journal.createdAt), selectedDate))
        .slice(0, RECENT_JOURNALS_LIMIT),
    [journals, selectedDate],
  )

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
    <div className="flex min-h-screen flex-col bg-bg">
      <PageHeader
        eyebrow={`${weekStart.getFullYear()}년 ${weekStart.getMonth() + 1}월`}
        title="업무일지"
        action={
          <HeaderActionButton
            to={`/write?date=${toDateParam(selectedDate)}`}
            ariaLabel="일지 작성"
          >
            <svg
              className="h-5 w-5"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M12 5v14M5 12h14" />
            </svg>
          </HeaderActionButton>
        }
      />

      <main className="flex flex-1 flex-col gap-3.5 px-5 pb-24 pt-0">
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

        {!hasJournals ? (
          <EmptyState title="아직 작성된 일지가 없습니다" description="새로 작성해보세요" />
        ) : (
          <>
            <SectionHead
              title={formatFullDateWithWeekday(selectedDate)}
              trailing={`수업 ${classCountForSelectedDate}개`}
            />

            {journalsThisDay.length === 0 && unwrittenGroups.length === 0 ? (
              <p className={emptyDayCardClassName}>이 날은 수업이 없어요</p>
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
                    isPast={!isSelectedDateInFuture}
                  />
                ))}
              </>
            )}

            {recentJournals.length > 0 && (
              <>
                <SectionHead title="지난 기록" trailing="전체 보기" />
                <div className="rounded-card-lg border border-border bg-card px-4">
                  {recentJournals.map((journal, index) => (
                    <RecentJournalRow
                      key={journal.id}
                      journal={journal}
                      isLast={index === recentJournals.length - 1}
                    />
                  ))}
                </div>
              </>
            )}
          </>
        )}
      </main>
    </div>
  )
}

export default JournalListPage
