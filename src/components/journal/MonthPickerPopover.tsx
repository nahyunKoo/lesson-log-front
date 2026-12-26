import { useState } from 'react'
import type { CSSProperties, RefObject } from 'react'
import { getFlowerPalette } from '../flower/palette'
import { getDayFlowerColors } from '../../utils/flowerState'
import { getMonthGridDays, isSameDay, startOfDay, WEEKDAY_LABELS } from '../../utils/weekRange'
import type { Group } from '../../types/group'
import type { Journal } from '../../types/journal'

type PickerMode = 'calendar' | 'year' | 'month'

interface MonthPickerPopoverProps {
  initialDate: Date
  groups: Group[]
  journals: Journal[]
  onSelectDate: (date: Date) => void
  /** 바깥 클릭 감지(WeekCalendar)가 "팝오버 안"을 판별하는 데 쓰는, portal된 루트의 ref. */
  rootRef: RefObject<HTMLDivElement | null>
  /** WeekCalendar가 계산한 고정 위치(top/left/right)와 화면이 짧을 때의 max-height. */
  style: CSSProperties
}

const optionButtonClassName = (active: boolean): string =>
  `rounded-lg-cell py-2.5 text-lg-sm font-semibold ${
    active ? 'border border-lg-pill-border bg-lg-glass-soft text-lg-ink' : 'text-lg-ink-faint'
  }`

const yearMonthTriggerClassName =
  'flex items-center gap-1 rounded-full border border-lg-pill-border bg-lg-glass-soft px-2.5 py-1 text-lg-sm font-bold text-lg-ink'

const todayButtonClassName =
  'rounded-full border border-lg-pill-border bg-lg-glass-soft px-3 py-1.5 text-lg-xs font-bold text-lg-ink'

function ChevronDownIcon() {
  return (
    <svg
      className="h-3.5 w-3.5 shrink-0 text-lg-ink-faint"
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

function ChevronIcon({ direction }: { direction: 'left' | 'right' }) {
  return (
    <svg
      className="h-4 w-4"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d={direction === 'left' ? 'M15 6l-6 6 6 6' : 'M9 6l6 6-6 6'} />
    </svg>
  )
}

function MonthPickerPopover({
  initialDate,
  groups,
  journals,
  onSelectDate,
  rootRef,
  style,
}: MonthPickerPopoverProps) {
  const [mode, setMode] = useState<PickerMode>('calendar')
  const [viewYear, setViewYear] = useState(initialDate.getFullYear())
  const [viewMonth, setViewMonth] = useState(initialDate.getMonth())
  const [yearBlockStart, setYearBlockStart] = useState(initialDate.getFullYear() - 1)

  const today = startOfDay(new Date())
  const gridDays = getMonthGridDays(viewYear, viewMonth)

  const handlePrevMonth = () => {
    if (viewMonth === 0) {
      setViewYear((year) => year - 1)
      setViewMonth(11)
    } else {
      setViewMonth((month) => month - 1)
    }
  }

  const handleNextMonth = () => {
    if (viewMonth === 11) {
      setViewYear((year) => year + 1)
      setViewMonth(0)
    } else {
      setViewMonth((month) => month + 1)
    }
  }

  return (
    <div ref={rootRef} className="lg-calendar-glass overflow-y-auto rounded-[26px] p-3.5" style={style}>
      {mode === 'calendar' && (
        <>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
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

            <div className="flex items-center gap-1 text-lg-ink-disabled">
              <button type="button" onClick={handlePrevMonth} aria-label="이전 달" className="flex h-7 w-7 items-center justify-center">
                <ChevronIcon direction="left" />
              </button>
              <button type="button" onClick={handleNextMonth} aria-label="다음 달" className="flex h-7 w-7 items-center justify-center">
                <ChevronIcon direction="right" />
              </button>
            </div>
          </div>

          <div className="mt-2 grid grid-cols-7">
            {WEEKDAY_LABELS.map((label) => (
              <span
                key={label}
                className="flex h-7 items-center justify-center text-lg-xs font-semibold text-lg-ink-faint"
              >
                {label}
              </span>
            ))}
          </div>

          <div className="grid grid-cols-7 gap-y-1">
            {gridDays.map((day) => {
              const inMonth = day.getMonth() === viewMonth
              const selected = isSameDay(day, initialDate)
              const colors = getDayFlowerColors(day, groups, journals)
              const dotColor = colors.length > 0 ? getFlowerPalette(colors[0]).base : undefined

              return (
                <button
                  key={day.toISOString()}
                  type="button"
                  onClick={() => onSelectDate(day)}
                  aria-label={`${day.getFullYear()}년 ${day.getMonth() + 1}월 ${day.getDate()}일`}
                  aria-pressed={selected}
                  className="flex aspect-square w-full flex-col items-center justify-center gap-0.5 rounded-lg-cell"
                  style={selected ? { background: 'var(--color-lg-selected-tint)' } : undefined}
                >
                  <span
                    className={`text-lg-sm ${
                      !inMonth
                        ? 'text-lg-ink-disabled'
                        : selected
                          ? 'font-bold text-lg-ink'
                          : 'font-medium text-lg-ink'
                    }`}
                  >
                    {day.getDate()}
                  </span>
                  <span
                    aria-hidden="true"
                    className="h-[5px] w-[5px] rounded-full"
                    style={{ background: dotColor ?? 'transparent' }}
                  />
                </button>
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
            <button type="button" onClick={() => onSelectDate(today)} className={todayButtonClassName}>
              오늘
            </button>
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
              className="flex h-9 w-9 shrink-0 items-center justify-center text-lg-ink-disabled"
            >
              <ChevronIcon direction="left" />
            </button>
            <p className="text-lg-sm font-semibold text-lg-ink-faint">
              {yearBlockStart}년 - {yearBlockStart + 5}년
            </p>
            <button
              type="button"
              onClick={() => setYearBlockStart((start) => start + 6)}
              aria-label="다음 연도"
              className="flex h-9 w-9 shrink-0 items-center justify-center text-lg-ink-disabled"
            >
              <ChevronIcon direction="right" />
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
