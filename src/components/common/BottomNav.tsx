import { useLocation } from 'react-router-dom'

import { FloatingNav } from '../layout/FloatingNav'
import { DocumentIcon, HomeIcon, PlusIcon } from './icons'

const TOP_LEVEL_PATHS = ['/', '/home', '/journal']

export function BottomNav() {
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
          icon: <HomeIcon />,
          active: !isJournalTab,
        },
        {
          key: 'journal',
          to: '/journal',
          label: '일지',
          icon: <DocumentIcon />,
          active: isJournalTab,
        },
      ]}
      fab={{
        to: isJournalTab ? '/write' : '/group/new',
        label: isJournalTab ? '일지 작성' : '수업 그룹 추가',
        icon: <PlusIcon className="h-[26px] w-[26px]" strokeWidth={1.6} />,
      }}
    />
  )
}
