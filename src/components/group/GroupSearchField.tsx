import { fieldClassName } from '../common/fieldStyles'

interface GroupSearchFieldProps {
  value: string
  onChange: (query: string) => void
}

export function GroupSearchField({ value, onChange }: GroupSearchFieldProps) {
  return (
    <input
      type="search"
      aria-label="반이나 학생 이름으로 찾기"
      placeholder="반이나 학생 이름"
      autoComplete="off"
      enterKeyHint="search"
      value={value}
      onChange={(event) => onChange(event.target.value)}
      className={`${fieldClassName} px-3`}
    />
  )
}
