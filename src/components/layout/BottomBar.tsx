import type { ReactNode } from 'react'

interface BottomBarProps {
  children: ReactNode
}

export function BottomBar({ children }: BottomBarProps) {
  return (
    <div
      className="fixed inset-x-0 bottom-0 z-20 pb-lg-nav-bottom pt-6"
      style={{ background: 'var(--lg-bottom-bar-fade)' }}
    >
      <div className="lg-float mx-lg-screen-x flex items-center gap-1 rounded-full p-1">
        {children}
      </div>
    </div>
  )
}
