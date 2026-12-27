import { NavLink } from 'react-router-dom'

import { DocumentIcon, HomeIcon, PeopleIcon } from '../common/icons'

const TABS = [
  {
    to: '/home',
    label: '오늘',
    Icon: HomeIcon,
    activeIconClass: 'group-aria-[current=page]:fill-current',
  },
  { to: '/journal', label: '일지', Icon: DocumentIcon, activeIconClass: '' },
  { to: '/group', label: '반', Icon: PeopleIcon, activeIconClass: '' },
]

export function TabBar() {
  return (
    <nav
      aria-label="주요 화면"
      className="flex shrink-0 border-t border-ui-line bg-white px-3 pb-[env(safe-area-inset-bottom)]"
    >
      {TABS.map(({ to, label, Icon, activeIconClass }) => (
        <NavLink
          key={to}
          to={to}
          className="group flex h-14 flex-1 flex-col items-center justify-center gap-0.5 text-ui-note text-ui-ink-sub aria-[current=page]:font-semibold aria-[current=page]:text-ui-accent"
        >
          <Icon className={`h-6 w-6 ${activeIconClass}`} strokeWidth={1.8} />
          {label}
        </NavLink>
      ))}
    </nav>
  )
}
