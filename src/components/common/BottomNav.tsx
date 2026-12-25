import { useLocation } from 'react-router-dom'
import { DocumentIcon, HomeIcon } from './NavIcons'
import FloatingNav from '../layout/FloatingNav'

const TOP_LEVEL_PATHS = ['/', '/home', '/journal']

function PlusIcon() {
  return (
    <svg
      className="h-[26px] w-[26px]"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M12 5v14M5 12h14" />
    </svg>
  )
}

// design-spec.md 5-2: 수업/일지 탭이 공유하는 하단 떠 있는 탭 + FAB. 탭에 따라
// FAB 목적지가 바뀐다(수업 → /group/new, 일지 → /write).
function BottomNav() {
  const { pathname } = useLocation()

  if (!TOP_LEVEL_PATHS.includes(pathname)) return null

  const isJournalTab = pathname === '/journal'

  return (
    <FloatingNav
      tabs={[
        {
          key: 'home',
          to: '/home',
          label: '수업',
          icon: <HomeIcon className="h-5 w-5" />,
          active: !isJournalTab,
        },
        {
          key: 'journal',
          to: '/journal',
          label: '일지',
          icon: <DocumentIcon className="h-5 w-5" />,
          active: isJournalTab,
        },
      ]}
      fab={{
        to: isJournalTab ? '/write' : '/group/new',
        label: isJournalTab ? '일지 작성' : '수업 그룹 추가',
        icon: <PlusIcon />,
      }}
    />
  )
}

export default BottomNav
