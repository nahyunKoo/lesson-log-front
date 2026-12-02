import { Link, useLocation } from 'react-router-dom'
import { DocumentIcon, UsersIcon } from './NavIcons'

const NAV_ITEMS: { to: string; label: string; paths: string[] }[] = [
  { to: '/home', label: '수업', paths: ['/', '/home'] },
  { to: '/journal', label: '일지', paths: ['/journal'] },
]

const TOP_LEVEL_PATHS = NAV_ITEMS.flatMap((item) => item.paths)

function BottomNav() {
  const { pathname } = useLocation()

  if (!TOP_LEVEL_PATHS.includes(pathname)) return null

  return (
    <nav className="fixed inset-x-0 bottom-0 z-20 grid grid-cols-2 border-t border-border bg-card px-6 pb-[calc(20px+env(safe-area-inset-bottom))] pt-2">
      {NAV_ITEMS.map((item) => {
        const selected = item.paths.includes(pathname)

        return (
          <Link
            key={item.to}
            to={item.to}
            aria-current={selected ? 'page' : undefined}
            className={`flex min-h-11 flex-col items-center gap-1 text-caption ${
              selected ? 'font-semibold text-accent-text' : 'font-medium text-text-muted'
            }`}
          >
            <span
              className={`flex h-[30px] w-14 items-center justify-center rounded-full ${
                selected ? 'bg-tint' : ''
              }`}
            >
              {item.to === '/home' ? (
                <UsersIcon className="h-5 w-5" />
              ) : (
                <DocumentIcon className="h-5 w-5" />
              )}
            </span>
            {item.label}
          </Link>
        )
      })}
    </nav>
  )
}

export default BottomNav
