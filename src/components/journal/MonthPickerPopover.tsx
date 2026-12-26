import type { CSSProperties, RefObject } from 'react'
import { useState } from 'react'

import type { Group } from '../../types/group'
import type { Journal } from '../../types/journal'
import { MonthCalendar } from './MonthCalendar'
import { MonthOptions } from './MonthOptions'
import { YearOptions } from './YearOptions'

interface MonthPickerPopoverProps {
  initialDate: Date
  groups: Group[]
  journals: Journal[]
  onSelectDate: (date: Date) => void
  rootRef: RefObject<HTMLDivElement | null>
  style: CSSProperties
}

export function MonthPickerPopover({
  initialDate,
  groups,
  journals,
  onSelectDate,
  rootRef,
  style,
}: MonthPickerPopoverProps) {
  const [mode, setMode] = useState<'calendar' | 'year' | 'month'>('calendar')
  const [viewYear, setViewYear] = useState(initialDate.getFullYear())
  const [viewMonth, setViewMonth] = useState(initialDate.getMonth())

  const handleMoveMonth = (amount: number) => {
    const moved = new Date(viewYear, viewMonth + amount, 1)
    setViewYear(moved.getFullYear())
    setViewMonth(moved.getMonth())
  }

  const handleSelectYear = (year: number) => {
    setViewYear(year)
    setMode('calendar')
  }

  const handleSelectMonth = (month: number) => {
    setViewMonth(month)
    setMode('calendar')
  }

  return (
    <div
      ref={rootRef}
      className="lg-calendar-glass overflow-y-auto rounded-[26px] p-3.5"
      style={style}
    >
      {mode === 'calendar' && (
        <MonthCalendar
          year={viewYear}
          month={viewMonth}
          selectedDate={initialDate}
          groups={groups}
          journals={journals}
          onSelectDate={onSelectDate}
          onMoveMonth={handleMoveMonth}
          onOpenYears={() => setMode('year')}
          onOpenMonths={() => setMode('month')}
        />
      )}
      {mode === 'year' && <YearOptions selectedYear={viewYear} onSelect={handleSelectYear} />}
      {mode === 'month' && <MonthOptions selectedMonth={viewMonth} onSelect={handleSelectMonth} />}
    </div>
  )
}
