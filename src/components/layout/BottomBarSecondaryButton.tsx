import type { ButtonHTMLAttributes } from 'react'

interface BottomBarSecondaryButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  tone?: 'default' | 'danger'
}

export function BottomBarSecondaryButton({
  className = '',
  children,
  tone = 'default',
  ...rest
}: BottomBarSecondaryButtonProps) {
  return (
    <button
      type="button"
      className={`h-[52px] flex-1 rounded-full text-lg-md font-bold ${
        tone === 'danger' ? 'text-lg-danger' : 'text-lg-ink-faint'
      } ${className}`}
      {...rest}
    >
      {children}
    </button>
  )
}
