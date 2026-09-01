import { useState } from 'react'
import { getMonthGridDays, isSameDay, startOfDay, WEEKDAY_LABELS } from '../../utils/weekRange'

type PickerMode = 'calendar' | 'year' | 'month'

interface MonthPickerPopoverProps {
  initialDate: Date
  onSelectDate: (date: Date) => void
}

const optionButtonClassName = (active: boolean): string =>
  `rounded-control py-2.5 text-subhead font-medium ${
    active ? 'bg-primary-wash text-primary' : 'text-heading'
  }`

const yearMonthTriggerClassName =
  'flex items-center gap-1 rounded-control bg-primary-wash px-2 py-1 text-subhead font-semibold text-heading'

function ChevronDownIcon() {
  return (
    <svg
      className="h-3.5 w-3.5 shrink-0 text-primary"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M6 9l6 6 6-6" />
    </svg>
  )
}

function MonthPickerPopover({ initialDate, onSelectDate }: MonthPickerPopoverProps) {
  const [mode, setMode] = useState<PickerMode>('calendar')
  const [viewYear, setViewYear] = useState(initialDate.getFullYear())
  const [viewMonth, setViewMonth] = useState(initialDate.getMonth())
  const [yearBlockStart, setYearBlockStart] = useState(initialDate.getFullYear() - 1)

  const today = startOfDay(new Date())
  const gridDays = getMonthGridDays(viewYear, viewMonth)

  return (
    <div className="absolute left-1/2 top-full z-30 mt-2 w-[min(320px,calc(100vw-2rem))] -translate-x-1/2 rounded-card border border-divider bg-surface p-3 shadow-sm">
      {mode === 'calendar' && (
        <>
          <div className="flex items-center justify-center gap-2">
            <button
              type="button"
              onClick={() => {
                setYearBlockStart(viewYear - 1)
                setMode('year')
              }}
              className={yearMonthTriggerClassName}
            >
              {viewYear}년
              <ChevronDownIcon />
            </button>
            <button type="button" onClick={() => setMode('month')} className={yearMonthTriggerClassName}>
              {viewMonth + 1}월
              <ChevronDownIcon />
            </button>
          </div>

          <div className="mt-2 grid grid-cols-7">
            {WEEKDAY_LABELS.map((label) => (
              <span
                key={label}
                className="flex h-7 items-center justify-center text-caption text-foreground-secondary"
              >
                {label}
              </span>
            ))}
          </div>

          <div className="grid grid-cols-7 gap-y-1">
            {gridDays.map((day) => {
              const inMonth = day.getMonth() === viewMonth
              const isToday = isSameDay(day, today)

              return (
                <button
                  key={day.toISOString()}
                  type="button"
                  onClick={() => onSelectDate(day)}
                  aria-label={`${day.getFullYear()}년 ${day.getMonth() + 1}월 ${day.getDate()}일`}
                  className={`flex aspect-square w-full items-center justify-center rounded-full text-footnote ${
                    !inMonth
                      ? 'text-foreground-secondary/50'
                      : isToday
                        ? 'font-semibold text-primary'
                        : 'text-heading'
                  }`}
                >
                  {day.getDate()}
                </button>
              )
            })}
          </div>
        </>
      )}

      {mode === 'year' && (
        <>
          <div className="flex items-center justify-between">
            <button
              type="button"
              onClick={() => setYearBlockStart((start) => start - 6)}
              aria-label="이전 연도"
              className="flex h-9 w-9 shrink-0 items-center justify-center text-foreground-secondary"
            >
              <svg
                className="h-4 w-4"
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
            <p className="text-footnote font-medium text-foreground-secondary">
              {yearBlockStart}년 - {yearBlockStart + 5}년
            </p>
            <button
              type="button"
              onClick={() => setYearBlockStart((start) => start + 6)}
              aria-label="다음 연도"
              className="flex h-9 w-9 shrink-0 items-center justify-center text-foreground-secondary"
            >
              <svg
                className="h-4 w-4"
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

          <div className="mt-2 grid grid-cols-3 gap-2">
            {Array.from({ length: 6 }, (_, index) => yearBlockStart + index).map((year) => (
              <button
                key={year}
                type="button"
                onClick={() => {
                  setViewYear(year)
                  setMode('calendar')
                }}
                className={optionButtonClassName(year === viewYear)}
              >
                {year}년
              </button>
            ))}
          </div>
        </>
      )}

      {mode === 'month' && (
        <div className="grid grid-cols-3 gap-2">
          {Array.from({ length: 12 }, (_, index) => index).map((monthIndex) => (
            <button
              key={monthIndex}
              type="button"
              onClick={() => {
                setViewMonth(monthIndex)
                setMode('calendar')
              }}
              className={optionButtonClassName(monthIndex === viewMonth)}
            >
              {monthIndex + 1}월
            </button>
          ))}
        </div>
      )}
    </div>
  )
}

export default MonthPickerPopover
