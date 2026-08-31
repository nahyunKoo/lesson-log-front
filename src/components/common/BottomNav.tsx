import { Link, useLocation } from 'react-router-dom'

const NAV_ITEMS: { to: string; label: string; paths: string[] }[] = [
  { to: '/home', label: '수업 관리', paths: ['/', '/home'] },
  { to: '/journal', label: '업무일지', paths: ['/journal'] },
]

const TOP_LEVEL_PATHS = NAV_ITEMS.flatMap((item) => item.paths)

function BottomNav() {
  const { pathname } = useLocation()

  if (!TOP_LEVEL_PATHS.includes(pathname)) return null

  return (
    <nav className="fixed inset-x-0 bottom-0 z-20 border-t border-divider bg-background">
      <div className="flex h-14">
        {NAV_ITEMS.map((item) => {
          const selected = item.paths.includes(pathname)

          return (
            <Link
              key={item.to}
              to={item.to}
              className={`flex flex-1 items-center justify-center text-body font-medium ${
                selected ? 'bg-primary text-white' : 'bg-background text-foreground-secondary'
              }`}
            >
              {item.label}
            </Link>
          )
        })}
      </div>
      <div style={{ height: 'env(safe-area-inset-bottom)' }} />
    </nav>
  )
}

export default BottomNav
