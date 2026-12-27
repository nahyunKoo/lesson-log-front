import type { ReactNode } from 'react'

interface ScreenHeaderProps {
  back?: ReactNode
  right?: ReactNode
  title: string
  subtitle?: string
  flower?: ReactNode
}

export function ScreenHeader({ back, right, title, subtitle, flower }: ScreenHeaderProps) {
  return (
    <header className="pt-lg-header-top">
      <div className="flex min-h-11 items-center justify-between">
        <div>{back}</div>
        <div>{right}</div>
      </div>
      <div className="mt-lg-header flex items-center gap-3">
        {flower}
        <div>
          <h1 className="text-lg-2xl font-extrabold tracking-tighter text-lg-ink">{title}</h1>
          {subtitle && <p className="mt-1 text-lg-lg font-semibold text-lg-ink-sub">{subtitle}</p>}
        </div>
      </div>
    </header>
  )
}
