import type { ReactNode } from 'react'

type CardSize = 'sm' | 'md' | 'lg'

const SIZE_CLASS: Record<CardSize, string> = {
  sm: 'rounded-lg-sm p-3.5',
  md: 'rounded-lg-md p-[18px]',
  lg: 'rounded-lg-lg p-5',
}

const GAP_CLASS: Record<CardSize, string> = {
  sm: 'gap-2.5',
  md: 'gap-4',
  lg: 'gap-3.5',
}

interface CardProps {
  size: CardSize
  className?: string
  children: ReactNode
}

export function Card({ size, className = '', children }: CardProps) {
  return (
    <div
      className={`lg-card relative flex flex-col overflow-hidden ${SIZE_CLASS[size]} ${className}`}
    >
      <div className={`relative z-[1] flex flex-col ${GAP_CLASS[size]}`}>{children}</div>
    </div>
  )
}
