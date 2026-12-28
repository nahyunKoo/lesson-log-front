import { type UIEvent, useState } from 'react'
import { Outlet, useLocation } from 'react-router-dom'

import { TabBar } from './TabBar'
import type { Tab } from './tabs'

const SCROLL_STEP = 6
const TOP_AREA = 24

interface ScrollState {
  area: EventTarget | null
  top: number
  isBarSmall: boolean
}

const AT_TOP: ScrollState = { area: null, top: 0, isBarSmall: false }

interface TabScreenProps {
  tabs: Tab[]
}

export function TabScreen({ tabs }: TabScreenProps) {
  const { pathname } = useLocation()
  const [shownPath, setShownPath] = useState(pathname)
  const [scroll, setScroll] = useState(AT_TOP)

  if (shownPath !== pathname) {
    setShownPath(pathname)
    setScroll(AT_TOP)
  }

  const handleScroll = ({ target }: UIEvent) => {
    if (!(target instanceof HTMLElement) || target.scrollHeight <= target.clientHeight) return
    // iOS는 끝에서 튕기는 동안 범위를 벗어난 값을 준다.
    const top = Math.max(0, Math.min(target.scrollTop, target.scrollHeight - target.clientHeight))
    const previousTop = scroll.area === target ? scroll.top : 0
    if (Math.abs(top - previousTop) < SCROLL_STEP) return
    setScroll({ area: target, top, isBarSmall: top > previousTop && top > TOP_AREA })
  }

  return (
    <div className="bg-white text-ui-ink">
      <div
        onScrollCapture={handleScroll}
        className="relative mx-auto flex h-dvh max-w-[480px] flex-col overflow-hidden break-keep"
      >
        <main className="flex min-h-0 flex-1 flex-col pt-[env(safe-area-inset-top)]">
          <Outlet />
        </main>
        <TabBar tabs={tabs} isSmall={scroll.isBarSmall} />
      </div>
    </div>
  )
}
