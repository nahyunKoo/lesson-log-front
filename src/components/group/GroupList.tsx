import { Link } from 'react-router-dom'

import type { Group } from '../../types/group'
import { formatSchedule } from '../../utils/formatSchedule'
import { Button } from '../common/Button'
import { ChevronRightIcon } from '../common/icons'
import { LinkButton } from '../common/LinkButton'
import { StateMessage } from '../common/StateMessage'

interface GroupListProps {
  groups: Group[] | undefined
  isError: boolean
  onRetry: () => void
  getPath: (group: Group) => string
  linkState?: { from: string }
}

export function GroupList({ groups, isError, onRetry, getPath, linkState }: GroupListProps) {
  if (isError) {
    return (
      <StateMessage message="반 목록을 불러오지 못했어요.">
        <Button variant="text" onClick={onRetry}>
          다시 시도
        </Button>
      </StateMessage>
    )
  }
  if (!groups) return <StateMessage message="불러오는 중" />
  if (groups.length === 0) {
    return (
      <StateMessage message="아직 만든 반이 없어요.">
        <LinkButton to="/group/new">신규 반 추가</LinkButton>
      </StateMessage>
    )
  }

  return (
    <ul>
      {groups.map((group) => (
        <li key={group.id} className="border-b border-ui-line">
          <Link
            to={getPath(group)}
            state={linkState}
            className="flex min-h-15 items-center gap-3 py-2 pr-4 pl-5 active:bg-ui-press"
          >
            <span className="min-w-0 flex-1">
              <span className="block truncate text-ui-control font-semibold">{group.name}</span>
              <span className="block text-ui-note text-ui-ink-sub">
                {formatSchedule(group.schedule)}, 학생 {group.students.length}명
              </span>
            </span>
            <ChevronRightIcon className="h-5 w-5 shrink-0 text-ui-ink-sub" />
          </Link>
        </li>
      ))}
    </ul>
  )
}
