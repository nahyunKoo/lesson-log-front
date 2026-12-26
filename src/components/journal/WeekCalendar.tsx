import { createPortal } from 'react-dom'

import type { Group } from '../../types/group'
import type { Journal } from '../../types/journal'
import { getDayFlowerColors } from '../../utils/flowerState'
import { getWeekdayOf, WEEKDAY_LABEL_BY_VALUE } from '../../utils/scheduleOptions'
import { getWeekDays, isSameDay } from '../../utils/weekRange'
import { ChevronDownIcon, ChevronLeftIcon, ChevronRightIcon } from '../common/icons'
import { Card } from '../layout/Card'
import { MonthPickerPopover } from './MonthPickerPopover'
import { useAnchoredPopover } from './useAnchoredPopover'
import { WeekDayButton } from './WeekDayButton'

const MOVE_BUTTON_CLASS_NAME = 'flex h-9 w-9 shrink-0 items-center justify-center text-lg-ink-muted'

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

function hasScheduledClass(day: Date, groups: Group[]): boolean {
  const weekday = getWeekdayOf(day)
  return groups.some((group) => group.schedule?.days.includes(weekday))
}

export function WeekCalendar({
  weekStart,
  selectedDate,
  groups,
  journals,
  onSelectDate,
  onJumpToDate,
  onPrevWeek,
  onNextWeek,
}: WeekCalendarProps) {
  const { isOpen, top, anchorRef, popoverRef, toggle, close } = useAnchoredPopover()

  const handleJumpToDate = (date: Date) => {
    onJumpToDate(date)
    close()
  }

  return (
    <div>
      <div ref={anchorRef} className="relative mb-1.5">
        <div className="flex items-center justify-between px-3.5">
          <button
            type="button"
            onClick={onPrevWeek}
            aria-label="이전 주"
            className={MOVE_BUTTON_CLASS_NAME}
          >
            <ChevronLeftIcon className="h-3.5 w-3.5" strokeWidth={2.4} />
          </button>

          <button
            type="button"
            onClick={toggle}
            aria-expanded={isOpen}
            className={`flex items-center gap-1 rounded-full px-3 py-1.5 text-[14px] font-extrabold text-lg-ink-sub ${
              isOpen ? 'bg-lg-glass-soft' : ''
            }`}
          >
            {weekStart.getFullYear()}년 {weekStart.getMonth() + 1}월
            <ChevronDownIcon
              className={`h-3 w-3 text-lg-ink-muted transition-transform ${isOpen ? 'rotate-180' : ''}`}
              strokeWidth={2.6}
            />
          </button>

          <button
            type="button"
            onClick={onNextWeek}
            aria-label="다음 주"
            className={MOVE_BUTTON_CLASS_NAME}
          >
            <ChevronRightIcon className="h-3.5 w-3.5" strokeWidth={2.4} />
          </button>
        </div>
      </div>

      {isOpen &&
        createPortal(
          <>
            <div aria-hidden="true" onClick={close} className="fixed inset-0 z-40 bg-lg-scrim" />
            <MonthPickerPopover
              rootRef={popoverRef}
              style={{
                position: 'fixed',
                top,
                left: 'var(--spacing-lg-screen-x)',
                right: 'var(--spacing-lg-screen-x)',
                maxHeight: `calc(100vh - ${top}px - var(--spacing-lg-bottom-safe) - 16px)`,
                zIndex: 50,
              }}
              initialDate={selectedDate}
              groups={groups}
              journals={journals}
              onSelectDate={handleJumpToDate}
            />
          </>,
          document.body,
        )}

      <Card size="sm" className="!p-1.5">
        <div className="grid grid-cols-7">
          {getWeekDays(weekStart).map((day) => (
            <WeekDayButton
              key={day.toISOString()}
              day={day}
              weekdayLabel={WEEKDAY_LABEL_BY_VALUE[getWeekdayOf(day)]}
              isSelected={isSameDay(day, selectedDate)}
              flowerColors={getDayFlowerColors(day, groups, journals)}
              hasClass={hasScheduledClass(day, groups)}
              onSelect={onSelectDate}
            />
          ))}
        </div>
      </Card>
    </div>
  )
}
