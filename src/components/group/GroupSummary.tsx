import type { Group } from '../../types/group'
import { formatSchedule } from '../../utils/formatSchedule'
import { formatMembers } from '../../utils/groupSearch'
import { CharacterFaces } from '../character/CharacterFaces'

const MAX_FACES = 5

interface GroupSummaryProps {
  group: Group
  query: string
}

export function GroupSummary({ group, query }: GroupSummaryProps) {
  return (
    <>
      <span className="min-w-0 flex-1">
        <span className="block truncate text-ui-control font-semibold">{group.name}</span>
        <span className="block text-ui-note text-ui-ink-sub">{formatSchedule(group.schedule)}</span>
        <span className="block truncate text-ui-note text-ui-ink-sub">
          {formatMembers(group, query)}
        </span>
      </span>
      <CharacterFaces students={group.students} max={MAX_FACES} />
    </>
  )
}
