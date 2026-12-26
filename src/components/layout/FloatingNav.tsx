import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'

interface FloatingNavTab {
  key: string
  to: string
  label: string
  icon: ReactNode
  active: boolean
}

interface FloatingNavFab {
  to: string
  label: string
  icon: ReactNode
}

interface FloatingNavProps {
  tabs: FloatingNavTab[]
  fab: FloatingNavFab
}

export function FloatingNav({ tabs, fab }: FloatingNavProps) {
  return (
    <div className="fixed inset-x-0 bottom-0 z-20 flex items-center justify-between px-lg-screen-x pb-lg-nav-bottom">
      <nav className="lg-float flex w-[200px] gap-1 rounded-full p-[5px]">
        {tabs.map((tab) => (
          <Link
            key={tab.key}
            to={tab.to}
            aria-current={tab.active ? 'page' : undefined}
            className={`flex h-[52px] flex-1 flex-col items-center justify-center gap-0.5 rounded-full ${
              tab.active ? 'lg-solidpill text-lg-ink' : 'text-lg-ink-disabled'
            }`}
          >
            {tab.icon}
            {tab.active && <span className="text-lg-sm font-bold">{tab.label}</span>}
          </Link>
        ))}
      </nav>
      <Link
        to={fab.to}
        aria-label={fab.label}
        className="lg-glass-strong flex h-[62px] w-[62px] items-center justify-center rounded-full text-lg-action"
      >
        {fab.icon}
      </Link>
    </div>
  )
}
