import { useEffect, useRef, useState } from 'react'
import { getWeekdayOf } from '../../utils/scheduleOptions'
import {
  formatFullDateWithWeekday,
  formatWeekRangeLabel,
  getWeekDays,
  isSameDay,
  WEEKDAY_LABELS,
} from '../../utils/weekRange'
import type { Group } from '../../types/group'
import type { Journal } from '../../types/journal'
import MonthPickerPopover from './MonthPickerPopover'

interface WeekCalendarProps {
  weekStart: Date
  selectedDate: Date
  groups: Group[]
  journals: Journal[]
  onSelectDate: (date: Date) => void
  onJumpToDate: (date: Date) => void
  onPrevWeek: () => void
  onNextWeek: () => void
}

type DotStatus = 'written-or-today' | 'scheduled' | 'none'

// design-spec.md 5장 "점 표시": 일지 작성 완료 또는 오늘 → accent,
// 수업만 예정 → #b8d2c8(명세 원문 그대로, 토큰화되지 않은 값), 없음 → 표시 안 함.
function getDotStatus(day: Date, groups: Group[], journals: Journal[], today: Date): DotStatus {
  if (isSameDay(day, today)) return 'written-or-today'

  const hasJournal = journals.some((journal) => isSameDay(new Date(journal.createdAt), day))
  if (hasJournal) return 'written-or-today'

  const weekday = getWeekdayOf(day)
  const hasScheduledClass = groups.some((group) => group.schedule?.days.includes(weekday))
  return hasScheduledClass ? 'scheduled' : 'none'
}

function WeekCalendar({
  weekStart,
  selectedDate,
  groups,
  journals,
  onSelectDate,
  onJumpToDate,
  onPrevWeek,
  onNextWeek,
}: WeekCalendarProps) {
  const days = getWeekDays(weekStart)
  const today = new Date()

  const [isPickerOpen, setIsPickerOpen] = useState(false)
  const pickerContainerRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!isPickerOpen) return

    function handlePointerDown(event: MouseEvent) {
      if (
        pickerContainerRef.current &&
        !pickerContainerRef.current.contains(event.target as Node)
      ) {
        setIsPickerOpen(false)
      }
    }

    document.addEventListener('mousedown', handlePointerDown)
    return () => document.removeEventListener('mousedown', handlePointerDown)
  }, [isPickerOpen])

  return (
    <div className="flex flex-col gap-1.5 rounded-card-lg border border-border bg-card px-2.5 pb-3.5 pt-2">
      <div className="flex items-center justify-between">
        <button
          type="button"
          onClick={onPrevWeek}
          aria-label="이전 주"
          className="flex h-11 w-11 shrink-0 items-center justify-center text-text-muted"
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
            <path d="M15 6l-6 6 6 6" />
          </svg>
        </button>

        <div ref={pickerContainerRef} className="relative">
          <button
            type="button"
            onClick={() => setIsPickerOpen((open) => !open)}
            aria-expanded={isPickerOpen}
            className="rounded-button px-2 py-1 text-subhead font-semibold text-text"
          >
            {formatWeekRangeLabel(weekStart)}
          </button>

          {isPickerOpen && (
            <MonthPickerPopover
              initialDate={selectedDate}
              onSelectDate={(date) => {
                onJumpToDate(date)
                setIsPickerOpen(false)
              }}
            />
          )}
        </div>

        <button
          type="button"
          onClick={onNextWeek}
          aria-label="다음 주"
          className="flex h-11 w-11 shrink-0 items-center justify-center text-text-muted"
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
            <path d="M9 6l6 6-6 6" />
          </svg>
        </button>
      </div>

      <div className="grid grid-cols-7 text-center">
        {days.map((day) => {
          const selected = isSameDay(day, selectedDate)
          const isToday = isSameDay(day, today)
          const dotStatus = getDotStatus(day, groups, journals, today)

          return (
            <button
              key={day.toISOString()}
              type="button"
              onClick={() => onSelectDate(day)}
              aria-label={formatFullDateWithWeekday(day)}
              aria-pressed={selected}
              className="flex flex-col items-center gap-1.5 border-none bg-transparent py-1"
            >
              <span className={`text-caption ${selected ? 'text-accent-text' : 'text-text-muted'}`}>
                {WEEKDAY_LABELS[(day.getDay() + 6) % 7]}
              </span>
              <span
                className={`flex h-10 w-10 items-center justify-center rounded-full text-base ${
                  selected
                    ? 'bg-accent font-bold text-white'
                    : isToday
                      ? 'font-bold text-accent-text'
                      : 'font-medium text-text'
                }`}
              >
                {day.getDate()}
              </span>
              <span
                className={`h-[5px] w-[5px] rounded-full ${
                  dotStatus === 'written-or-today'
                    ? 'bg-accent'
                    : dotStatus === 'scheduled'
                      ? 'bg-[#b8d2c8]'
                      : 'bg-transparent'
                }`}
                aria-hidden="true"
              />
            </button>
          )
        })}
      </div>
    </div>
  )
}

export default WeekCalendar
