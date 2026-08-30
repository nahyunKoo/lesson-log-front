export interface ChipOption<T> {
  value: T
  label: string
}

export function chipClassName(selected: boolean): string {
  return selected
    ? 'flex min-h-11 items-center justify-center rounded-control bg-primary px-4 text-subhead font-medium text-white'
    : 'flex min-h-11 items-center justify-center rounded-control border border-divider bg-surface px-4 text-subhead font-medium text-foreground-secondary'
}
