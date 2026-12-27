import type { ReactNode } from 'react'

import { TabBar } from './TabBar'

interface TabScreenProps {
  children: ReactNode
}

export function TabScreen({ children }: TabScreenProps) {
  return (
    <div className="bg-white text-ui-ink">
      <div className="mx-auto flex h-dvh max-w-[480px] flex-col overflow-hidden break-keep">
        <main className="flex min-h-0 flex-1 flex-col pt-[env(safe-area-inset-top)]">
          {children}
        </main>
        <TabBar />
      </div>
    </div>
  )
}
