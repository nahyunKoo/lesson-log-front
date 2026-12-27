import type { CSSProperties, ReactNode } from 'react'

interface ChipProps {
  dotColor: string
  dotShadow?: string
  children: ReactNode
}

export function Chip({ dotColor, dotShadow, children }: ChipProps) {
  const dotStyle: CSSProperties = { background: dotColor, boxShadow: dotShadow }

  return (
    <span className="lg-float inline-flex h-10 items-center gap-1.5 rounded-full px-3.5 text-lg-sm font-bold text-lg-ink">
      <span className="h-1.5 w-1.5 shrink-0 rounded-full" style={dotStyle} />
      {children}
    </span>
  )
}
