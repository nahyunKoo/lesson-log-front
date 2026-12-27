import type { ReactNode } from 'react'

interface TileGridProps {
  children: ReactNode
  className?: string
}

export function TileGrid({ children, className = '' }: TileGridProps) {
  return <div className={`grid grid-cols-2 gap-2.5 ${className}`}>{children}</div>
}
