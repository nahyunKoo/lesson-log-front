import type { GroupColor } from '../../types/group'
import { formatFullDateWithWeekday } from '../../utils/weekRange'
import { CalendarFlower } from '../flower/CalendarFlower'

interface WeekDayButtonProps {
  day: Date
  weekdayLabel: string
  isSelected: boolean
  flowerColors: GroupColor[]
  hasClass: boolean
  onSelect: (day: Date) => void
}

export function WeekDayButton({
  day,
  weekdayLabel,
  isSelected,
  flowerColors,
  hasClass,
  onSelect,
}: WeekDayButtonProps) {
  return (
    <button
      type="button"
      onClick={() => onSelect(day)}
      aria-label={formatFullDateWithWeekday(day)}
      aria-pressed={isSelected}
      className={`flex flex-col items-center gap-1 rounded-lg-cell py-1.5 ${
        isSelected ? 'bg-white shadow-(--lg-day-selected-shadow)' : ''
      }`}
    >
      <span
        className={`text-lg-xs font-semibold ${isSelected ? 'text-lg-ink' : 'text-lg-ink-faint'}`}
      >
        {weekdayLabel}
      </span>
      <span className="flex h-7 w-7 items-center justify-center">
        {flowerColors.length > 0 && <CalendarFlower colors={flowerColors} size={28} />}
        {flowerColors.length === 0 && hasClass && (
          <span
            aria-hidden="true"
            className="h-[5px] w-[5px] rounded-full"
            style={{ background: 'var(--color-lg-dot-upcoming)' }}
          />
        )}
      </span>
      <span
        className={`text-lg-sm ${isSelected ? 'font-extrabold text-lg-ink' : 'font-medium text-lg-ink-faint'}`}
      >
        {day.getDate()}
      </span>
    </button>
  )
}
