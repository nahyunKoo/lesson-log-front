// design-spec.md 3-4: small status labels — distinct from chipStyles.ts
// (that one is for selection controls/tabs, this one for status display).
export type StatusChipVariant = 'accent' | 'neutral' | 'warn'

const VARIANT_CLASS_NAME: Record<StatusChipVariant, string> = {
  accent: 'bg-accent text-white',
  neutral: 'bg-chip text-text-muted',
  warn: 'bg-warn-bg text-warn-text',
}

export function statusChipClassName(variant: StatusChipVariant): string {
  return `inline-flex items-center whitespace-nowrap rounded-full px-2.5 py-1 text-caption font-semibold ${VARIANT_CLASS_NAME[variant]}`
}
