import type { ReactNode } from 'react'

interface RoundIconButtonProps {
  label: string
  onClick: () => void
  tone?: 'default' | 'danger'
  children: ReactNode
}

export function RoundIconButton({
  label,
  onClick,
  tone = 'default',
  children,
}: RoundIconButtonProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      className={`lg-float flex h-11 w-11 items-center justify-center rounded-full ${
        tone === 'danger' ? 'text-lg-danger' : 'text-lg-ink-sub'
      }`}
    >
      {children}
    </button>
  )
}
