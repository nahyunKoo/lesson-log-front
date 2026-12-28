import type { Weekday } from '../../types/group'
import { WEEKDAY_FULL_LABEL_BY_VALUE, WEEKDAY_OPTIONS } from '../../utils/scheduleOptions'

interface WeekdayPickerProps {
  value: Weekday[]
  onChange: (days: Weekday[]) => void
}

export function WeekdayPicker({ value, onChange }: WeekdayPickerProps) {
  const toggle = (day: Weekday) =>
    onChange(value.includes(day) ? value.filter((item) => item !== day) : [...value, day])

  return (
    <fieldset>
      <legend className="mb-2 text-ui-body font-semibold">매주 수업하는 요일</legend>
      <div className="flex gap-1">
        {WEEKDAY_OPTIONS.map((day) => (
          <button
            key={day.value}
            type="button"
            aria-label={WEEKDAY_FULL_LABEL_BY_VALUE[day.value]}
            aria-pressed={value.includes(day.value)}
            onClick={() => toggle(day.value)}
            className="h-11 min-w-0 flex-1 rounded-[10px] border border-ui-border text-ui-control active:bg-ui-press aria-pressed:border-ui-accent aria-pressed:bg-ui-accent-wash aria-pressed:text-ui-accent-press aria-pressed:inset-ring aria-pressed:inset-ring-ui-accent"
          >
            {day.label}
          </button>
        ))}
      </div>
    </fieldset>
  )
}
