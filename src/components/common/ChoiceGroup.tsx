import { useId } from 'react'

interface ChoiceGroupProps<T extends string> {
  label: string
  options: { value: T; label: string }[]
  value: T | null
  onChange: (value: T) => void
}

export function ChoiceGroup<T extends string>({
  label,
  options,
  value,
  onChange,
}: ChoiceGroupProps<T>) {
  const name = useId()

  return (
    <div role="radiogroup" aria-label={label} className="flex gap-2">
      {options.map((option) => (
        <label
          key={option.value}
          className="flex min-h-12 flex-1 cursor-pointer items-center justify-center rounded-ui border border-ui-border text-ui-control font-semibold text-ui-ink has-checked:border-ui-accent has-checked:bg-ui-accent-wash has-checked:text-ui-accent-press has-focus-visible:outline-2 has-focus-visible:outline-ui-accent"
        >
          <input
            type="radio"
            name={name}
            checked={option.value === value}
            onChange={() => onChange(option.value)}
            className="sr-only"
          />
          {option.label}
        </label>
      ))}
    </div>
  )
}
