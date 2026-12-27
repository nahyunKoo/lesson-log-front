import { Link } from 'react-router-dom'

import type { Group } from '../../types/group'
import { formatSchedule } from '../../utils/formatSchedule'
import { formatMembers } from '../../utils/groupSearch'
import { CharacterFaces } from '../character/CharacterFaces'

const MAX_FACES = 5

interface GroupRowProps {
  group: Group
  query: string
  to: string
  linkState: { from: string } | undefined
}

export function GroupRow({ group, query, to, linkState }: GroupRowProps) {
  return (
    <li>
      <Link
        to={to}
        state={linkState}
        className="flex min-h-20 items-center gap-3 px-5 py-2 active:bg-ui-press"
      >
        <span className="min-w-0 flex-1">
          <span className="block truncate text-ui-control font-semibold">{group.name}</span>
          <span className="block text-ui-note text-ui-ink-sub">
            {formatSchedule(group.schedule)}
          </span>
          <span className="block truncate text-ui-note text-ui-ink-sub">
            {formatMembers(group, query)}
          </span>
        </span>
        <CharacterFaces studentIds={group.students.map(({ id }) => id)} max={MAX_FACES} />
      </Link>
    </li>
  )
}
