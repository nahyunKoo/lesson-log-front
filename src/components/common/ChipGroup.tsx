import { chipClassName, type ChipOption } from './chipStyles'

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
            className={chipClassName(selected)}
          >
            {option.label}
          </button>
        )
      })}
    </div>
  )
}

export default ChipGroup
