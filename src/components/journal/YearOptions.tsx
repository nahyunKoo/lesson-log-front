import { useState } from 'react'

import { ChevronLeftIcon, ChevronRightIcon } from '../common/icons'
import { pickerOptionClassName } from './pickerOptionStyles'

const YEARS_PER_PAGE = 6
const MOVE_BUTTON_CLASS_NAME =
  'flex h-9 w-9 shrink-0 items-center justify-center text-lg-ink-disabled'

interface YearOptionsProps {
  selectedYear: number
  onSelect: (year: number) => void
}

export function YearOptions({ selectedYear, onSelect }: YearOptionsProps) {
  const [firstYear, setFirstYear] = useState(selectedYear - 1)
  const years = Array.from({ length: YEARS_PER_PAGE }, (_, index) => firstYear + index)

  return (
    <>
      <div className="flex items-center justify-between">
        <button
          type="button"
          onClick={() => setFirstYear((year) => year - YEARS_PER_PAGE)}
          aria-label="이전 연도"
          className={MOVE_BUTTON_CLASS_NAME}
        >
          <ChevronLeftIcon className="h-4 w-4" strokeWidth={2.2} />
        </button>
        <p className="text-lg-sm font-semibold text-lg-ink-faint">
          {years[0]}년 - {years[years.length - 1]}년
        </p>
        <button
          type="button"
          onClick={() => setFirstYear((year) => year + YEARS_PER_PAGE)}
          aria-label="다음 연도"
          className={MOVE_BUTTON_CLASS_NAME}
        >
          <ChevronRightIcon className="h-4 w-4" strokeWidth={2.2} />
        </button>
      </div>

      <div className="mt-2 grid grid-cols-3 gap-2">
        {years.map((year) => (
          <button
            key={year}
            type="button"
            onClick={() => onSelect(year)}
            className={pickerOptionClassName(year === selectedYear)}
          >
            {year}년
          </button>
        ))}
      </div>
    </>
  )
}
