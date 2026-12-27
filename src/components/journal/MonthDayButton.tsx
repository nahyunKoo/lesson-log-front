interface MonthDayButtonProps {
  day: Date
  isInMonth: boolean
  isSelected: boolean
  dotColor?: string
  onSelect: (day: Date) => void
}

function getTextClassName(isInMonth: boolean, isSelected: boolean): string {
  if (!isInMonth) return 'text-lg-ink-disabled'
  return isSelected ? 'font-bold text-lg-ink' : 'font-medium text-lg-ink'
}

export function MonthDayButton({
  day,
  isInMonth,
  isSelected,
  dotColor,
  onSelect,
}: MonthDayButtonProps) {
  return (
    <button
      type="button"
      onClick={() => onSelect(day)}
      aria-label={`${day.getFullYear()}년 ${day.getMonth() + 1}월 ${day.getDate()}일`}
      aria-pressed={isSelected}
      className="flex aspect-square w-full flex-col items-center justify-center gap-0.5 rounded-lg-cell"
      style={isSelected ? { background: 'var(--color-lg-selected-tint)' } : undefined}
    >
      <span className={`text-lg-sm ${getTextClassName(isInMonth, isSelected)}`}>
        {day.getDate()}
      </span>
      <span
        aria-hidden="true"
        className="h-[5px] w-[5px] rounded-full"
        style={{ background: dotColor ?? 'transparent' }}
      />
    </button>
  )
}
