import type { LessonSummary } from '../../types/lesson'
import { ChevronLeftIcon, ChevronRightIcon } from '../common/icons'
import { MonthGrid } from '../journal/MonthGrid'

const ARROW_CLASS = 'flex h-11 w-11 items-center justify-center rounded-full active:bg-ui-press'

interface DayPickerProps {
  date: Date
  lessons: LessonSummary[]
  now: Date
  onChange: (date: Date) => void
}

export function DayPicker({ date, lessons, now, onChange }: DayPickerProps) {
  const moveMonth = (months: number) =>
    onChange(new Date(date.getFullYear(), date.getMonth() + months, 1))

  return (
    <div>
      <div className="flex items-center justify-between">
        <h3 className="text-ui-body font-semibold">
          {date.getFullYear()}년 {date.getMonth() + 1}월
        </h3>
        <div className="-mr-3 flex">
          <button
            type="button"
            aria-label="이전 달"
            onClick={() => moveMonth(-1)}
            className={ARROW_CLASS}
          >
            <ChevronLeftIcon className="h-5 w-5" />
          </button>
          <button
            type="button"
            aria-label="다음 달"
            onClick={() => moveMonth(1)}
            className={ARROW_CLASS}
          >
            <ChevronRightIcon className="h-5 w-5" />
          </button>
        </div>
      </div>
      <MonthGrid selectedDate={date} lessons={lessons} now={now} onSelect={onChange} />
    </div>
  )
}
