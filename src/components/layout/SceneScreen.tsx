import type { MouseEvent, ReactNode } from 'react'
import { Link } from 'react-router-dom'

import type { Character } from '../../types/character'
import type { Place } from '../../types/group'
import type { BackTarget } from '../../utils/backPath'
import { CharacterScene } from '../character/CharacterScene'
import { ChevronLeftIcon } from '../common/icons'

interface SceneScreenProps {
  title: string
  subtitle?: string
  backTo: BackTarget | null
  onBack?: (event: MouseEvent) => void
  place?: Place
  students?: Character[]
  action?: ReactNode
  steps?: ReactNode
  contentKey?: string
  footer?: ReactNode
  children: ReactNode
}

export function SceneScreen({
  title,
  subtitle,
  backTo,
  onBack,
  place,
  students = [],
  action,
  steps,
  contentKey,
  footer,
  children,
}: SceneScreenProps) {
  return (
    <div className="bg-white text-ui-ink">
      <div className="mx-auto flex h-dvh max-w-[480px] flex-col overflow-hidden break-keep">
        <header className="grid min-h-14 shrink-0 grid-cols-[1fr_auto_1fr] items-center px-2 pt-[env(safe-area-inset-top)]">
          {backTo ? (
            <Link
              to={backTo.path}
              state={backTo.state}
              replace
              onClick={onBack}
              className="flex min-h-11 items-center justify-self-start rounded-ui pr-2 text-ui-control font-semibold text-ui-accent active:bg-ui-press"
            >
              <ChevronLeftIcon className="h-6 w-6 shrink-0" />
              <span className="max-w-[24vw] truncate">{backTo.label}</span>
            </Link>
          ) : (
            <span />
          )}
          <div className="min-w-0 text-center">
            <h1 className="truncate text-ui-section font-bold">{title}</h1>
            {subtitle && <p className="text-ui-note text-ui-ink-sub">{subtitle}</p>}
          </div>
          <div className="justify-self-end">{action}</div>
        </header>
        {place && (
          <div className="relative h-[clamp(88px,15.5vh,136px)] shrink-0 [@media(max-height:440px)]:hidden">
            <CharacterScene place={place} students={students} />
          </div>
        )}
        {steps}
        <main
          key={contentKey}
          className="min-h-0 flex-1 overflow-x-hidden overflow-y-auto overscroll-contain pb-5"
        >
          {children}
        </main>
        {footer && (
          <footer className="flex shrink-0 flex-col gap-2 px-5 pt-2.5 pb-[max(12px,env(safe-area-inset-bottom))]">
            {footer}
          </footer>
        )}
      </div>
    </div>
  )
}
