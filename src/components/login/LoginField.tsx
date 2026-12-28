import type { InputHTMLAttributes } from 'react'

import { TextField } from '../common/TextField'

interface LoginFieldProps extends InputHTMLAttributes<HTMLInputElement> {
  label: string
  onValue: (value: string) => void
}

export function LoginField({ onValue, ...rest }: LoginFieldProps) {
  return (
    <TextField
      autoCapitalize="none"
      autoCorrect="off"
      spellCheck={false}
      onChange={(event) => onValue(event.target.value)}
      {...rest}
    />
  )
}
