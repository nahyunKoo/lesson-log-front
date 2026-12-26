import { useQuery } from '@tanstack/react-query'
import { Link } from 'react-router-dom'

import { fetchGroups } from '../../api/groups'
import { Button } from '../../components/common/Button'
import { LinkButton } from '../../components/common/LinkButton'
import { StateMessage } from '../../components/common/StateMessage'
import { AppScreen } from '../../components/layout/AppScreen'

export function GroupPickerPage() {
  const {
    data: groups,
    isError,
    refetch,
  } = useQuery({
    queryKey: ['groups'],
    queryFn: fetchGroups,
    gcTime: 0,
  })

  const renderContent = () => {
    if (groups && groups.length > 0) {
      return (
        <ul>
          {groups.map(({ id, name, students }) => (
            <li key={id} className="border-b border-ui-line">
              <Link
                to={`/write/${id}`}
                className="-mx-2 flex min-h-14 items-center justify-between gap-3 rounded-ui px-2 active:bg-ui-press"
              >
                <span className="truncate text-ui-control font-semibold">{name}</span>
                <span className="shrink-0 text-ui-note text-ui-ink-sub">{students.length}명</span>
              </Link>
            </li>
          ))}
        </ul>
      )
    }
    if (groups) {
      return (
        <StateMessage message="아직 만든 반이 없어요.">
          <LinkButton to="/group/new">반 만들기</LinkButton>
        </StateMessage>
      )
    }
    if (isError) {
      return (
        <StateMessage message="반 목록을 불러오지 못했어요.">
          <Button variant="text" onClick={() => void refetch()}>
            다시 시도
          </Button>
        </StateMessage>
      )
    }
    return <StateMessage message="불러오는 중" />
  }

  return (
    <AppScreen title="어느 반인가요?" backTo="/journal">
      {renderContent()}
    </AppScreen>
  )
}
