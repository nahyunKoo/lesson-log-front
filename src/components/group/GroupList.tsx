import { type ReactNode, useState } from 'react'
import { Link } from 'react-router-dom'

import type { Group } from '../../types/group'
import { searchGroups } from '../../utils/groupSearch'
import { SearchField } from '../common/SearchField'
import { StateMessage } from '../common/StateMessage'
import { GroupSummary } from './GroupSummary'

interface GroupListProps {
  groups: Group[]
  action: ReactNode
}

export function GroupList({ groups, action }: GroupListProps) {
  const [query, setQuery] = useState('')
  const found = searchGroups(groups, query)

  return (
    <>
      <div className="flex px-5 pt-3.5">
        <SearchField placeholder="반이나 학생 이름" value={query} onChange={setQuery} />
      </div>
      <div className="flex min-h-11 items-center justify-between pt-1.5 pr-2 pl-5">
        <h2 className="text-ui-body font-semibold">반 {found.length}개</h2>
        {action}
      </div>
      {found.length === 0 && <StateMessage message="찾는 반이 없어요." />}
      <ul>
        {found.map((group) => (
          <li key={group.id}>
            <Link
              to={`/group/${group.id}`}
              className="flex min-h-20 items-center gap-3 px-5 py-2 active:bg-ui-press"
            >
              <GroupSummary group={group} query={query} />
            </Link>
          </li>
        ))}
      </ul>
    </>
  )
}
