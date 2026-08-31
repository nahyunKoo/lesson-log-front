import { Link, useLocation } from 'react-router-dom'

const NAV_ITEMS: { to: string; label: string; paths: string[] }[] = [
  { to: '/home', label: '수업', paths: ['/', '/home'] },
  { to: '/journal', label: '일지', paths: ['/journal'] },
]

const TOP_LEVEL_PATHS = NAV_ITEMS.flatMap((item) => item.paths)

function UsersIcon({ className }: { className: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M16 21v-1a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v1" />
      <circle cx="9" cy="7" r="4" />
      <path d="M22 21v-1a4 4 0 0 0-3-3.87" />
      <path d="M16 3.13a4 4 0 0 1 0 7.75" />
    </svg>
  )
}

function DocumentIcon({ className }: { className: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M14 3v4a1 1 0 0 0 1 1h4" />
      <path d="M17 21H7a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h7l5 5v11a2 2 0 0 1-2 2Z" />
      <path d="M9 13h6" />
      <path d="M9 17h6" />
    </svg>
  )
}

function BottomNav() {
  const { pathname } = useLocation()

  if (!TOP_LEVEL_PATHS.includes(pathname)) return null

  return (
    <nav className="fixed inset-x-4 bottom-[calc(1rem+env(safe-area-inset-bottom))] z-20 flex gap-1 rounded-card border border-divider bg-surface p-2 shadow-sm">
      {NAV_ITEMS.map((item) => {
        const selected = item.paths.includes(pathname)

        return (
          <Link
            key={item.to}
            to={item.to}
            className={`flex flex-1 items-center justify-center gap-1.5 rounded-control py-2.5 text-body ${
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
