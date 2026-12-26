interface SegmentedPillsOption<T extends string> {
  value: T
  label: string
}

interface SegmentedPillsProps<T extends string> {
  options: SegmentedPillsOption<T>[]
  value: T
  onChange: (value: T) => void
  className?: string
}

export function SegmentedPills<T extends string>({
  options,
  value,
  onChange,
  className = '',
}: SegmentedPillsProps<T>) {
  return (
    <div className={`lg-float flex gap-1 rounded-full p-1 ${className}`} role="tablist">
      {options.map((option) => {
        const selected = option.value === value
        return (
          <button
            key={option.value}
            type="button"
            role="tab"
            aria-selected={selected}
            onClick={() => onChange(option.value)}
            className={`h-10 flex-1 rounded-full text-lg-sm font-bold transition-colors ${
              selected ? 'lg-solidpill text-lg-ink' : 'text-lg-ink-muted'
            }`}
          >
            {option.label}
          </button>
        )
      })}
    </div>
  )
}
