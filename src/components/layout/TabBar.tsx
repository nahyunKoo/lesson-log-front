import { Link, useLocation, useNavigate } from 'react-router-dom'

import {
  DocumentIcon,
  DocumentSolidIcon,
  HomeIcon,
  HomeSolidIcon,
  PeopleIcon,
  PeopleSolidIcon,
} from '../common/icons'
import { useTabDrag } from './useTabDrag'

const TABS = [
  { to: '/home', label: '오늘', Icon: HomeIcon, SolidIcon: HomeSolidIcon },
  { to: '/journal', label: '일지', Icon: DocumentIcon, SolidIcon: DocumentSolidIcon },
  { to: '/group', label: '반', Icon: PeopleIcon, SolidIcon: PeopleSolidIcon },
]

interface TabBarProps {
  isSmall: boolean
}

export function TabBar({ isSmall }: TabBarProps) {
  const { pathname } = useLocation()
  const navigate = useNavigate()
  const currentIndex = Math.max(
    0,
    TABS.findIndex(({ to }) => to === pathname),
  )
  const { drag, handlers } = useTabDrag({
    count: TABS.length,
    onDrop: (index) => {
      const tab = TABS[index]
      if (tab && index !== currentIndex) navigate(tab.to)
    },
  })
  const markedIndex = drag?.index ?? currentIndex

  return (
    <nav
      aria-label="주요 화면"
      {...handlers}
      className={`ui-glass absolute bottom-ui-bar-gap left-1/2 z-10 flex -translate-x-1/2 touch-none rounded-full p-1 transition-[width,height] duration-[360ms] ease-out select-none motion-reduce:transition-none ${
        isSmall && !drag ? 'h-13 w-[196px]' : 'h-16 w-[min(100%-40px,380px)]'
      }`}
    >
      <span
        aria-hidden="true"
        style={{
          width: `calc((100% - 8px) / ${TABS.length})`,
          transform: drag ? `translateX(${drag.markLeft}px)` : `translateX(${currentIndex * 100}%)`,
        }}
        className={`absolute inset-y-1 left-1 rounded-full bg-ui-glass-mark motion-reduce:transition-none ${
          drag ? '' : 'transition-transform duration-[420ms] ease-[cubic-bezier(0.3,1.3,0.5,1)]'
        }`}
      />
      {TABS.map(({ to, label, Icon, SolidIcon }, index) => {
        const isMarked = index === markedIndex
        return (
          <Link
            key={to}
            to={to}
            draggable={false}
            aria-current={index === currentIndex ? 'page' : undefined}
            className={`relative flex flex-1 flex-col items-center justify-center rounded-full text-ui-note font-semibold transition-colors duration-200 ${
              isMarked ? 'text-ui-accent-press' : 'text-ui-glass-ink'
            }`}
          >
            <span className="grid *:col-start-1 *:row-start-1 *:h-[26px] *:w-[26px] *:transition-opacity *:duration-200">
              <Icon strokeWidth={1.7} className={isMarked ? 'opacity-0' : ''} />
              <SolidIcon className={isMarked ? '' : 'opacity-0'} />
            </span>
            <span
              className={`overflow-hidden leading-[18px] transition-[height,opacity] duration-300 motion-reduce:transition-none ${
                isSmall && !drag ? 'h-0 opacity-0' : 'h-[18px]'
              }`}
            >
              {label}
            </span>
          </Link>
        )
      })}
    </nav>
  )
}
