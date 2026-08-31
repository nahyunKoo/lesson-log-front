export interface ChipOption<T> {
  value: T
  label: string
}

// Selection controls (chips/tabs) are a distinct role from action buttons:
// a softer primary-wash fill when selected, never a solid opaque primary block.
export function chipClassName(selected: boolean): string {
  return selected
    ? 'flex min-h-11 items-center justify-center rounded-control bg-primary-wash px-4 text-subhead font-medium text-primary'
    : 'flex min-h-11 items-center justify-center rounded-control border border-divider bg-white/40 px-4 text-subhead font-medium text-foreground-secondary'
}
