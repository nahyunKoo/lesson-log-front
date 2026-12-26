import type { ReactNode } from 'react'

interface HScrollProps {
  children: ReactNode
}

export function HScroll({ children }: HScrollProps) {
  return (
    <div
      className="lg-noscrollbar flex snap-x snap-mandatory gap-lg-section overflow-x-auto [&>*]:shrink-0 [&>*]:snap-start"
    >
      {children}
    </div>
  )
}
