import type { ReactNode } from 'react'

interface SectionProps {
  title?: string
  hint?: string
  children: ReactNode
}

export function Section({ title, hint, children }: SectionProps) {
  return (
    <section className="mt-lg-section-gap">
      {(title || hint) && (
        <div className="mb-lg-section flex items-end justify-between">
          {title && <h2 className="text-lg-lg font-extrabold text-lg-ink-sub">{title}</h2>}
          {hint && <span className="text-lg-xs text-lg-ink-faint">{hint}</span>}
        </div>
      )}
      <div className="flex flex-col gap-lg-section">{children}</div>
    </section>
  )
}
