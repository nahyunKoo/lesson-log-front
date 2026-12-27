import { fieldClassName } from './fieldStyles'

const MAX_DIGITS = 4

interface PageFieldProps {
  label: string
  value: number | null
  isInvalid: boolean
  onChange: (page: number | null) => void
}

export function PageField({ label, value, isInvalid, onChange }: PageFieldProps) {
  const handleChange = (text: string) => {
    const digits = text.replace(/\D/g, '').slice(0, MAX_DIGITS)
    onChange(digits === '' ? null : Number(digits))
  }

  return (
    <input
      type="text"
      inputMode="numeric"
      aria-label={label}
      aria-invalid={isInvalid}
      value={value ?? ''}
      onChange={(event) => handleChange(event.target.value)}
      className={`${fieldClassName} px-1 text-center tabular-nums aria-invalid:border-ui-danger`}
    />
  )
}
