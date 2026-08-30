import { chipClassName, type ChipOption } from '../common/chipStyles'

interface MultiChipGroupProps<T extends string | number> {
  options: ChipOption<T>[]
  value: T[]
  onChange: (value: T[]) => void
}

function MultiChipGroup<T extends string | number>({
  options,
  value,
  onChange,
}: MultiChipGroupProps<T>) {
  const toggle = (optionValue: T) => {
    if (value.includes(optionValue)) {
      onChange(value.filter((v) => v !== optionValue))
    } else {
      onChange([...value, optionValue])
    }
  }

  return (
    <div className="flex flex-wrap gap-2">
      {options.map((option) => {
        const selected = value.includes(option.value)

        return (
          <button
            key={option.value}
            type="button"
            onClick={() => toggle(option.value)}
            className={chipClassName(selected)}
          >
            {option.label}
          </button>
        )
      })}
    </div>
  )
}

export default MultiChipGroup
