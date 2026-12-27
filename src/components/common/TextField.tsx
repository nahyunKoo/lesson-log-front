import type { InputHTMLAttributes } from 'react'

import { fieldClassName } from './fieldStyles'

interface TextFieldProps extends InputHTMLAttributes<HTMLInputElement> {
  label: string
}

export function TextField({ label, ...rest }: TextFieldProps) {
  return (
    <label className="block">
      <span className="mb-2 block text-ui-body font-semibold text-ui-ink">{label}</span>
      <input type="text" className={`${fieldClassName} px-3`} {...rest} />
    </label>
  )
}
