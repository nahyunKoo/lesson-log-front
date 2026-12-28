import type { ReactNode } from 'react'

import type { Group } from '../../types/group'
import { SearchField } from '../common/SearchField'
import { StateMessage } from '../common/StateMessage'
import { GroupSummary } from '../group/GroupSummary'

interface GroupStepProps {
  groups: Group[]
  query: string
  selectedId: string | undefined
  action: ReactNode
  onSearch: (query: string) => void
  onSelect: (groupId: string) => void
}

export function GroupStep({
  groups,
  query,
  selectedId,
  action,
  onSearch,
  onSelect,
}: GroupStepProps) {
  return (
    <>
      <div className="flex items-center gap-1 pt-2.5 pr-2 pb-1 pl-5">
        <SearchField placeholder="반이나 학생 이름" value={query} onChange={onSearch} />
        {action}
      </div>
      {groups.length === 0 && <StateMessage message="찾는 반이 없어요." />}
      <ul>
        {groups.map((group) => (
          <li key={group.id}>
            <button
              type="button"
              aria-pressed={group.id === selectedId}
              onClick={() => onSelect(group.id)}
              className="flex min-h-20 w-full items-center gap-3 px-5 py-2 text-left active:bg-ui-press aria-pressed:bg-ui-accent-wash"
            >
              <GroupSummary group={group} query={query} />
            </button>
          </li>
        ))}
      </ul>
    </>
  )
}
