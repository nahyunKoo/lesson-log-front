import type { Group } from '../../types/group'
import type { Journal } from '../../types/journal'
import { getDayFlowerColors } from '../../utils/flowerState'
import { WEEKDAY_OPTIONS } from '../../utils/scheduleOptions'
import { getMonthGridDays, isSameDay, startOfDay } from '../../utils/weekRange'
import { ChevronDownIcon, ChevronLeftIcon, ChevronRightIcon } from '../common/icons'
import { getFlowerPalette } from '../flower/palette'
import { MonthDayButton } from './MonthDayButton'

const OPEN_BUTTON_CLASS_NAME =
  'flex items-center gap-1 rounded-full border border-lg-pill-border bg-lg-glass-soft px-2.5 py-1 text-lg-sm font-bold text-lg-ink'

interface MonthCalendarProps {
  year: number
  month: number
  selectedDate: Date
  groups: Group[]
  journals: Journal[]
  onSelectDate: (date: Date) => void
  onMoveMonth: (amount: number) => void
  onOpenYears: () => void
  onOpenMonths: () => void
}

export function MonthCalendar({
  year,
  month,
  selectedDate,
  groups,
  journals,
  onSelectDate,
  onMoveMonth,
  onOpenYears,
  onOpenMonths,
}: MonthCalendarProps) {
  return (
    <>
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <button type="button" onClick={onOpenYears} className={OPEN_BUTTON_CLASS_NAME}>
            {year}년
            <ChevronDownIcon className="h-3.5 w-3.5 shrink-0 text-lg-ink-faint" strokeWidth={2.5} />
          </button>
          <button type="button" onClick={onOpenMonths} className={OPEN_BUTTON_CLASS_NAME}>
            {month + 1}월
            <ChevronDownIcon className="h-3.5 w-3.5 shrink-0 text-lg-ink-faint" strokeWidth={2.5} />
          </button>
        </div>

        <div className="flex items-center gap-1 text-lg-ink-disabled">
          <button
            type="button"
            onClick={() => onMoveMonth(-1)}
            aria-label="이전 달"
            className="flex h-7 w-7 items-center justify-center"
          >
            <ChevronLeftIcon className="h-4 w-4" strokeWidth={2.2} />
          </button>
          <button
            type="button"
            onClick={() => onMoveMonth(1)}
            aria-label="다음 달"
            className="flex h-7 w-7 items-center justify-center"
          >
            <ChevronRightIcon className="h-4 w-4" strokeWidth={2.2} />
          </button>
        </div>
      </div>

      <div className="mt-2 grid grid-cols-7">
        {WEEKDAY_OPTIONS.map(({ label }) => (
          <span
            key={label}
            className="flex h-7 items-center justify-center text-lg-xs font-semibold text-lg-ink-faint"
          >
            {label}
          </span>
        ))}
      </div>

      <div className="grid grid-cols-7 gap-y-1">
        {getMonthGridDays(year, month).map((day) => {
          const [firstColor] = getDayFlowerColors(day, groups, journals)

          return (
            <MonthDayButton
              key={day.toISOString()}
              day={day}
              isInMonth={day.getMonth() === month}
              isSelected={isSameDay(day, selectedDate)}
              dotColor={firstColor && getFlowerPalette(firstColor).base}
              onSelect={onSelectDate}
            />
          )
        })}
      </div>

      <div className="mt-2 flex items-center justify-between border-t border-lg-ink-faint/15 pt-2.5">
        <div className="flex items-center gap-1.5 text-lg-xs font-semibold text-lg-ink-faint">
          <span
            aria-hidden="true"
            className="h-[6px] w-[6px] rounded-full"
            style={{ background: getFlowerPalette('lav').base }}
          />
          일지 쓴 날
        </div>
        <button
          type="button"
          onClick={() => onSelectDate(startOfDay(new Date()))}
          className="rounded-full border border-lg-pill-border bg-lg-glass-soft px-3 py-1.5 text-lg-xs font-bold text-lg-ink"
        >
          오늘
        </button>
      </div>
    </>
  )
}
