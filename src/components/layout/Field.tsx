import type { InputHTMLAttributes } from 'react'

type FieldProps = InputHTMLAttributes<HTMLInputElement>

export function Field({ className = '', ...rest }: FieldProps) {
  return (
    <input
      className={`lg-field h-[50px] rounded-lg-cell px-4 text-base text-lg-ink placeholder:text-lg-ink-disabled ${className}`}
      {...rest}
    />
  )
}
