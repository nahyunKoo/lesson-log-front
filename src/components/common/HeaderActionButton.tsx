import { Link } from 'react-router-dom'
import type { ReactNode } from 'react'

// design-spec.md 3-2: the single "+" button, now in the header — replaces
// the floating FAB and any stray text-only add buttons on each page.
interface HeaderActionButtonProps {
  to: string
  ariaLabel: string
  children: ReactNode
}

function HeaderActionButton({ to, ariaLabel, children }: HeaderActionButtonProps) {
  return (
    <Link
      to={to}
      aria-label={ariaLabel}
      className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-accent text-white shadow-fab active:bg-primary-pressed"
    >
      {children}
    </Link>
  )
}

export default HeaderActionButton
