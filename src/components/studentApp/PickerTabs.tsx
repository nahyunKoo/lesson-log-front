interface PickerTabsProps<T extends string> {
  label: string
  options: { value: T; label: string }[]
  value: T
  onChange: (value: T) => void
}

export function PickerTabs<T extends string>({
  label,
  options,
  value,
  onChange,
}: PickerTabsProps<T>) {
  return (
    <div role="group" aria-label={label} className="flex shrink-0 border-b border-ui-line px-3">
      {options.map((option) => (
        <button
          key={option.value}
          type="button"
          aria-pressed={option.value === value}
          onClick={() => onChange(option.value)}
          className="min-h-[46px] min-w-0 flex-1 border-b-2 border-transparent text-ui-body font-semibold text-ui-ink-sub active:bg-ui-press aria-pressed:border-ui-accent aria-pressed:text-ui-accent"
        >
          {option.label}
        </button>
      ))}
    </div>
  )
}
