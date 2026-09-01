import { useEffect, useRef, useState } from 'react'
import {
  formatWeekRangeLabel,
  getWeekDays,
  isSameDay,
  WEEKDAY_LABELS,
} from '../../utils/weekRange'
import MonthPickerPopover from './MonthPickerPopover'

interface WeekCalendarProps {
  weekStart: Date
  selectedDate: Date | null
  isViewingAll: boolean
  onSelectDate: (date: Date) => void
  onJumpToDate: (date: Date) => void
  onViewAll: () => void
  onPrevWeek: () => void
  onNextWeek: () => void
}

function WeekCalendar({
  weekStart,
  selectedDate,
  isViewingAll,
  onSelectDate,
  onJumpToDate,
  onViewAll,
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
    <div className="border-b border-divider bg-surface px-4 pb-3 pt-3">
      <div className="flex items-center justify-between">
        <button
          type="button"
          onClick={onPrevWeek}
          aria-label="이전 주"
          className="flex h-11 w-11 shrink-0 items-center justify-center text-foreground-secondary"
        >
          <svg
            className="h-5 w-5"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M15 6l-6 6 6 6" />
          </svg>
        </button>
        <div ref={pickerContainerRef} className="relative">
          <button
            type="button"
            onClick={() => setIsPickerOpen((open) => !open)}
            aria-expanded={isPickerOpen}
            className="rounded-control px-2 py-1 text-subhead font-medium text-heading"
          >
            {formatWeekRangeLabel(weekStart)}
          </button>

          {isPickerOpen && (
            <MonthPickerPopover
              initialDate={selectedDate ?? weekStart}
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
          className="flex h-11 w-11 shrink-0 items-center justify-center text-foreground-secondary"
        >
          <svg
            className="h-5 w-5"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M9 6l6 6-6 6" />
          </svg>
        </button>
      </div>

      <div className="grid grid-cols-7">
        {days.map((day) => {
          const selected = selectedDate !== null && isSameDay(day, selectedDate)
          const isToday = isSameDay(day, today)

          return (
            <button
              key={day.toISOString()}
              type="button"
              onClick={() => onSelectDate(day)}
              aria-label={`${day.getMonth() + 1}월 ${day.getDate()}일`}
              aria-pressed={selected}
              className="flex flex-col items-center gap-1 py-1"
            >
              <span className="text-caption text-foreground-secondary">
                {WEEKDAY_LABELS[(day.getDay() + 6) % 7]}
              </span>
              <span
                className={`flex h-8 w-8 items-center justify-center rounded-full text-footnote ${
                  selected
                    ? 'bg-primary font-semibold text-white'
                    : isToday
                      ? 'font-semibold text-primary'
                      : 'text-heading'
                }`}
              >
                {day.getDate()}
              </span>
            </button>
          )
        })}
      </div>

      <div className="mt-2 flex justify-end">
        <button
          type="button"
          onClick={onViewAll}
          aria-pressed={isViewingAll}
          className={`rounded-control px-3 py-1 text-footnote font-medium ${
            isViewingAll
              ? 'bg-primary-wash text-primary'
              : 'border border-divider text-foreground-secondary'
          }`}
        >
          주간 전체 보기
        </button>
      </div>
    </div>
  )
}

export default WeekCalendar
