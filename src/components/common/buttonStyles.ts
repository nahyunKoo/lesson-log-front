export type ButtonVariant = 'primary' | 'secondary' | 'text' | 'danger'

const BASE = 'flex items-center justify-center rounded-ui text-ui-control font-semibold'

const VARIANT_CLASS: Record<ButtonVariant, string> = {
  primary:
    'min-h-13 px-4 bg-ui-accent text-white active:bg-ui-accent-press disabled:bg-ui-accent-dim disabled:text-ui-ink-sub aria-disabled:bg-ui-accent-dim aria-disabled:text-ui-ink-sub',
  secondary: 'min-h-13 px-4 bg-ui-accent-wash text-ui-accent-press active:bg-ui-line',
  text: 'min-h-11 px-3 text-ui-accent active:bg-ui-press disabled:text-ui-border disabled:active:bg-transparent',
  danger: 'min-h-13 px-4 bg-ui-danger text-white',
}

export function buttonClassName(variant: ButtonVariant): string {
  return `${BASE} ${VARIANT_CLASS[variant]}`
}
