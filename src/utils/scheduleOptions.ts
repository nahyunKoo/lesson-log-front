import type { Weekday } from '../types/group'

export const WEEKDAY_OPTIONS: { value: Weekday; label: string }[] = [
  { value: 'mon', label: '월' },
  { value: 'tue', label: '화' },
  { value: 'wed', label: '수' },
  { value: 'thu', label: '목' },
  { value: 'fri', label: '금' },
  { value: 'sat', label: '토' },
  { value: 'sun', label: '일' },
]

export const WEEKDAY_ORDER: Weekday[] = WEEKDAY_OPTIONS.map((option) => option.value)

export const WEEKDAY_LABEL_BY_VALUE: Record<Weekday, string> = Object.fromEntries(
  WEEKDAY_OPTIONS.map((option) => [option.value, option.label]),
) as Record<Weekday, string>
