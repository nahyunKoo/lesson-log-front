export function pickerOptionClassName(selected: boolean): string {
  return `rounded-lg-cell py-2.5 text-lg-sm font-semibold ${
    selected ? 'border border-lg-pill-border bg-lg-glass-soft text-lg-ink' : 'text-lg-ink-faint'
  }`
}
