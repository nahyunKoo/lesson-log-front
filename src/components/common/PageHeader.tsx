import type { ReactNode } from 'react'

// design-spec.md 3-1: shared header shape for both pages —
// eyebrow label / title + action button / optional subtitle.
interface PageHeaderProps {
  eyebrow: string
  title: string
  subtitle?: string
  action?: ReactNode
}

function PageHeader({ eyebrow, title, subtitle, action }: PageHeaderProps) {
  return (
    <header className="flex flex-col gap-1.5 bg-gradient-to-b from-tint to-bg px-6 pb-6 pt-8">
      <p className="text-footnote font-semibold text-accent-text">{eyebrow}</p>
      <div className="flex items-center justify-between gap-4">
        <h1 className="text-title font-bold tracking-tight text-text">{title}</h1>
        {action}
      </div>
      {subtitle && <p className="text-callout text-text-muted">{subtitle}</p>}
    </header>
  )
}

export default PageHeader
