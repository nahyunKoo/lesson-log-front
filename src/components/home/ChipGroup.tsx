interface ChipOption<T> {
  value: T
  label: string
}

interface ChipGroupProps<T extends string | number> {
  options: ChipOption<T>[]
  value: T | null
  onChange: (value: T) => void
}

function ChipGroup<T extends string | number>({ options, value, onChange }: ChipGroupProps<T>) {
  return (
    <div className="flex flex-wrap gap-2">
      {options.map((option) => {
        const selected = option.value === value

        return (
          <button
            key={option.value}
            type="button"
            onClick={() => onChange(option.value)}
            className={
              selected
                ? 'flex min-h-11 items-center justify-center rounded-control bg-primary px-4 text-subhead font-medium text-white'
                : 'flex min-h-11 items-center justify-center rounded-control border border-divider bg-surface px-4 text-subhead font-medium text-foreground-secondary'
            }
          >
            {option.label}
          </button>
        )
      })}
    </div>
  )
}

export default ChipGroup
