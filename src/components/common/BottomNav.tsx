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
    <nav className="fixed inset-x-8 bottom-[calc(1.25rem+env(safe-area-inset-bottom))] z-20 flex gap-1 rounded-full border border-divider bg-surface p-2 shadow-sm">
      {NAV_ITEMS.map((item) => {
        const selected = item.paths.includes(pathname)

        return (
          <Link
            key={item.to}
            to={item.to}
            className={`flex flex-1 items-center justify-center gap-1.5 rounded-full py-2.5 text-body ${
              selected
                ? 'bg-primary-wash font-semibold text-primary'
                : 'font-medium text-foreground-secondary'
            }`}
          >
            {item.to === '/home' ? (
              <UsersIcon className="h-5 w-5" />
            ) : (
              <DocumentIcon className="h-5 w-5" />
            )}
            {item.label}
          </Link>
        )
      })}
    </nav>
  )
}

export default BottomNav
