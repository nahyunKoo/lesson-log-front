import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'

import type { BackTarget } from '../../utils/backPath'
import { ChevronLeftIcon } from '../common/icons'

interface AppScreenProps {
  title: string
  subtitle?: string
  backTo: BackTarget
  action?: ReactNode
  footer?: ReactNode
  children: ReactNode
}

export function AppScreen({ title, subtitle, backTo, action, footer, children }: AppScreenProps) {
  return (
    <div className="min-h-dvh bg-white text-ui-ink">
      <div className="mx-auto flex min-h-dvh max-w-[480px] flex-col">
        <header className="sticky top-0 z-10 bg-white pt-[env(safe-area-inset-top)]">
          <div className="flex min-h-14 items-center gap-1 pr-2 pl-2">
            <Link
              to={backTo.path}
              state={backTo.state}
              replace
              aria-label="뒤로"
              className="flex h-11 w-11 shrink-0 items-center justify-center rounded-ui active:bg-ui-press"
            >
              <ChevronLeftIcon />
            </Link>
            <div className="min-w-0 flex-1">
              <h1 className="truncate text-ui-title font-bold">{title}</h1>
              {subtitle && <p className="truncate text-ui-note text-ui-ink-sub">{subtitle}</p>}
            </div>
            {action}
          </div>
        </header>
        <main className="flex-1 px-5 pt-3 pb-8">{children}</main>
        {footer && (
          <footer className="sticky bottom-0 flex flex-col gap-2 bg-white px-5 pt-2 pb-[max(16px,env(safe-area-inset-bottom))]">
            {footer}
          </footer>
        )}
      </div>
    </div>
  )
}
