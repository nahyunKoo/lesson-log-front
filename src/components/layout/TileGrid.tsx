import type { ReactNode } from 'react'

interface TileGridProps {
  children: ReactNode
  className?: string
}

// design-spec.md 5-0: 2열 그리드(gap 10) — 이번 주 카드, 학생 카드.
function TileGrid({ children, className = '' }: TileGridProps) {
  return <div className={`grid grid-cols-2 gap-2.5 ${className}`}>{children}</div>
}

export default TileGrid
