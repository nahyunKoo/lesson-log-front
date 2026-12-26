import { pickerOptionClassName } from './pickerOptionStyles'

const MONTHS = Array.from({ length: 12 }, (_, index) => index)

interface MonthOptionsProps {
  selectedMonth: number
  onSelect: (month: number) => void
}

export function MonthOptions({ selectedMonth, onSelect }: MonthOptionsProps) {
  return (
    <div className="grid grid-cols-3 gap-2">
      {MONTHS.map((month) => (
        <button
          key={month}
          type="button"
          onClick={() => onSelect(month)}
          className={pickerOptionClassName(month === selectedMonth)}
        >
          {month + 1}월
        </button>
      ))}
    </div>
  )
}
