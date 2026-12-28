import { useId } from 'react'

import { fieldClassName } from './fieldStyles'
import { ChevronRightIcon } from './icons'

interface SelectFieldProps {
  label: string
  value: string
  options: { value: string; label: string }[]
  isLabelHidden?: boolean
  onChange: (value: string) => void
}

export function SelectField({
  label,
  value,
  options,
  isLabelHidden = false,
  onChange,
}: SelectFieldProps) {
  const id = useId()

  return (
    <div>
      <label
        htmlFor={id}
        className={isLabelHidden ? 'sr-only' : 'mb-2 block text-ui-body font-semibold text-ui-ink'}
      >
        {label}
      </label>
      <div className="relative">
        <select
          id={id}
          value={value}
          onChange={(event) => onChange(event.target.value)}
          className={`${fieldClassName} appearance-none truncate pr-10 pl-3`}
        >
          {options.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
        <ChevronRightIcon className="pointer-events-none absolute top-3.5 right-3 h-5 w-5 rotate-90 text-ui-ink-sub" />
      </div>
    </div>
  )
}
