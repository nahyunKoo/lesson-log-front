import { useMemo, useState } from 'react'
import CircularAddButton from '../../components/common/CircularAddButton'
import EmptyState from '../../components/common/EmptyState'
import { DocumentIcon } from '../../components/common/NavIcons'
import JournalCard from '../../components/journal/JournalCard'
import WeekCalendar from '../../components/journal/WeekCalendar'
import { getJournals } from '../../storage/journalStorage'
import type { Journal } from '../../types/journal'
import { addDays, getWeekStart, isSameDay, startOfDay, toDateParam } from '../../utils/weekRange'

interface CalendarState {
  weekStart: Date
  // The explicit date filter applied to the list. null means "전체 일지 보기".
  filterDate: Date | null
}

// Today is shown highlighted whenever its week is in view, purely as a
// visual cue — independent of whether a date filter is active.
function getTodayIfInWeek(weekStart: Date): Date | null {
  const today = startOfDay(new Date())
  const weekEnd = addDays(weekStart, 7)
  return today >= weekStart && today < weekEnd ? today : null
}

function getInitialCalendarState(): CalendarState {
  return { weekStart: getWeekStart(new Date()), filterDate: null }
}

function JournalListPage() {
  const [journals] = useState(() =>
    [...getJournals()].sort((a, b) => b.createdAt.localeCompare(a.createdAt)),
  )
  const [calendar, setCalendar] = useState<CalendarState>(getInitialCalendarState)
  const { weekStart, filterDate } = calendar

  const hasJournals = journals.length > 0
  const isViewingAll = filterDate === null
  const highlightedDate = filterDate ?? getTodayIfInWeek(weekStart)

  const visibleJournals = useMemo(() => {
    const weekEnd = addDays(weekStart, 7)

    const inWeek = journals.filter((journal) => {
      const date = new Date(journal.createdAt)
      if (Number.isNaN(date.getTime())) return false
      return date >= weekStart && date < weekEnd
    })

    const filtered = filterDate
      ? inWeek.filter((journal) => isSameDay(new Date(journal.createdAt), filterDate))
      : inWeek

    // Stable sort: keeps each day's existing relative order (newest first)
    // while ordering days latest→earliest.
    return [...filtered].sort(
      (a: Journal, b: Journal) =>
        startOfDay(new Date(b.createdAt)).getTime() - startOfDay(new Date(a.createdAt)).getTime(),
    )
  }, [journals, weekStart, filterDate])

  const handlePrevWeek = () => {
    setCalendar((current) => ({ weekStart: addDays(current.weekStart, -7), filterDate: null }))
  }

  const handleNextWeek = () => {
    setCalendar((current) => ({ weekStart: addDays(current.weekStart, 7), filterDate: null }))
  }

  const handleSelectDate = (date: Date) => {
    setCalendar((current) => ({ weekStart: current.weekStart, filterDate: date }))
  }

  // From the month picker: the date may fall in a different week entirely,
  // so jump the week view there and filter to that date at the same time.
  const handleJumpToDate = (date: Date) => {
    setCalendar({ weekStart: getWeekStart(date), filterDate: date })
  }

  const handleViewAll = () => {
    setCalendar((current) => ({ weekStart: current.weekStart, filterDate: null }))
  }

  return (
    <div className="flex min-h-screen flex-col bg-background">
      <header className="bg-primary-wash px-4 pb-4 pt-6">
        <h1 className="flex items-center gap-2 text-title font-semibold text-heading">
          <DocumentIcon className="h-6 w-6" />
          업무일지
        </h1>
        <p className="mt-1 text-subhead text-foreground-secondary">최근 수업 기록</p>
      </header>

      <WeekCalendar
        weekStart={weekStart}
        selectedDate={highlightedDate}
        isViewingAll={isViewingAll}
        onSelectDate={handleSelectDate}
        onJumpToDate={handleJumpToDate}
        onViewAll={handleViewAll}
        onPrevWeek={handlePrevWeek}
        onNextWeek={handleNextWeek}
      />

      <main className="flex flex-1 flex-col gap-3 px-4 pb-44 pt-4">
        {!hasJournals ? (
          <EmptyState title="아직 작성된 일지가 없습니다" description="새로 작성해보세요" />
        ) : (
          visibleJournals.map((journal) => <JournalCard key={journal.id} journal={journal} />)
        )}
      </main>

      <CircularAddButton
        to={filterDate ? `/write?date=${toDateParam(filterDate)}` : '/write'}
        ariaLabel="일지 추가"
        label="일지 추가"
      />
    </div>
  )
}

export default JournalListPage
