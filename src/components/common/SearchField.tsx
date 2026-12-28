import { fieldClassName } from './fieldStyles'

interface SearchFieldProps {
  placeholder: string
  value: string
  onChange: (query: string) => void
}

export function SearchField({ placeholder, value, onChange }: SearchFieldProps) {
  return (
    <input
      type="search"
      aria-label={`${placeholder}으로 찾기`}
      placeholder={placeholder}
      autoComplete="off"
      enterKeyHint="search"
      value={value}
      onChange={(event) => onChange(event.target.value)}
      className={`${fieldClassName} flex-1 px-3`}
    />
  )
}
