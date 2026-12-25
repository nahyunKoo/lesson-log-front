import { Link } from 'react-router-dom'
import type { ReactNode } from 'react'

export interface FloatingNavTab {
  key: string
  to: string
  label: string
  icon: ReactNode
  active: boolean
}

export interface FloatingNavFab {
  to: string
  label: string
  icon: ReactNode
}

interface FloatingNavProps {
  tabs: FloatingNavTab[]
  fab: FloatingNavFab
}

// design-spec.md 5-2: 떠 있는 탭(.lg-float, 폭 200, 안쪽 여백 5, 탭 사이 4, 탭 높이
// 52) + 오른쪽 + 버튼(.lg-glass-strong, 62×62 원). 기존 BottomNav를 대체한다.
// 시안대로 탭은 화면 왼쪽(--spacing-lg-screen-x 여백), + 버튼은 오른쪽 끝에 붙인다.
// 앱에 아직 최대 폭이 없어 지금은 뷰포트 전체 폭을 그대로 쓰지만, 나중에 하나
// 생기면 이 바도 그 폭 안에 머물러야 한다(같은 wrapper로 감싸면 됨).
function FloatingNav({ tabs, fab }: FloatingNavProps) {
  return (
    <div className="fixed inset-x-0 bottom-0 z-20 flex items-center justify-between px-lg-screen-x pb-[calc(22px+env(safe-area-inset-bottom))]">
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

export default FloatingNav
