import type { LessonSummary } from '../../types/lesson'
import { isOverdue } from '../../utils/lessonSummary'
import {
  formatFullDateWithWeekday,
  getMonthDays,
  isSameDay,
  toDateParam,
} from '../../utils/weekRange'

const WEEKDAYS = ['일', '월', '화', '수', '목', '금', '토']

interface MonthGridProps {
  selectedDate: Date
  lessons: LessonSummary[]
  now: Date
  onSelect: (date: Date) => void
}

function getDayColor(isToday: boolean, hasLesson: boolean): string {
  if (isToday) return 'font-bold text-ui-accent'
  return hasLesson ? 'font-medium' : 'text-ui-ink-faint'
}

export function MonthGrid({ selectedDate, lessons, now, onSelect }: MonthGridProps) {
  const days = getMonthDays(selectedDate)

  return (
    <div className="grid grid-cols-7 text-center">
      {WEEKDAYS.map((weekday) => (
        <span key={weekday} aria-hidden="true" className="text-ui-note leading-7 text-ui-ink-sub">
          {weekday}
        </span>
      ))}
      {days.map((date, index) => {
        const dayLessons = lessons.filter(
          ({ classDate, isOff }) => !isOff && classDate === toDateParam(date),
        )
        const hasOverdue = dayLessons.some((lesson) => isOverdue(lesson, now))
        const isSelected = isSameDay(date, selectedDate)
        const label = [
          formatFullDateWithWeekday(date),
          dayLessons.length > 0 ? `수업 ${dayLessons.length}개` : '수업 없음',
          hasOverdue && '밀린 일지 있음',
        ]

        return (
          <button
            key={toDateParam(date)}
            type="button"
            aria-current={isSelected ? 'date' : undefined}
            onClick={() => onSelect(date)}
            style={index === 0 ? { gridColumnStart: date.getDay() + 1 } : undefined}
            className="relative flex h-11 items-center justify-center"
          >
            <span className="sr-only">{label.filter(Boolean).join(', ')}</span>
            <span
              aria-hidden="true"
              className={`flex h-9 w-9 items-center justify-center rounded-full text-ui-control tabular-nums ${
                isSelected
                  ? 'bg-ui-accent font-semibold text-white'
                  : getDayColor(isSameDay(date, now), dayLessons.length > 0)
              }`}
            >
              {date.getDate()}
            </span>
            {hasOverdue && (
              <span className="absolute top-[3px] left-[calc(50%+10px)] h-[13px] w-[13px] rounded-full border-2 border-white bg-ui-late-dot" />
            )}
          </button>
        )
      })}
    </div>
  )
}
