import { type ReactNode, useState } from 'react'

import type { Group } from '../../types/group'
import { searchGroups } from '../../utils/groupSearch'
import { Button } from '../common/Button'
import { fieldClassName } from '../common/fieldStyles'
import { LinkButton } from '../common/LinkButton'
import { StateMessage } from '../common/StateMessage'
import { GroupRow } from './GroupRow'

interface GroupListProps {
  groups: Group[] | undefined
  isError: boolean
  onRetry: () => void
  getPath: (group: Group) => string
  linkState?: { from: string }
  action?: ReactNode
}

export function GroupList({
  groups,
  isError,
  onRetry,
  getPath,
  linkState,
  action,
}: GroupListProps) {
  const [query, setQuery] = useState('')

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

  const found = searchGroups(groups, query)

  return (
    <>
      <div className="px-5 pt-1">
        <input
          type="search"
          aria-label="반이나 학생 이름으로 찾기"
          placeholder="반이나 학생 이름"
          autoComplete="off"
          enterKeyHint="search"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          className={`${fieldClassName} px-3`}
        />
      </div>
      <div className="flex min-h-11 items-center justify-between pt-1.5 pr-2 pl-5">
        <h2 className="text-ui-body font-semibold">반 {found.length}개</h2>
        {action}
      </div>
      {found.length === 0 && <StateMessage message="찾는 반이 없어요." />}
      <ul>
        {found.map((group) => (
          <GroupRow
            key={group.id}
            group={group}
            query={query}
            to={getPath(group)}
            linkState={linkState}
          />
        ))}
      </ul>
    </>
  )
}
