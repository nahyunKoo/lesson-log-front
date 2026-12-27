import { Link } from 'react-router-dom'

import type { Group } from '../../types/group'
import { Sprout } from '../flower/Sprout'
import { Card } from '../layout/Card'

interface WeekTileProps {
  group: Group
  caption: string
}

export function WeekTile({ group, caption }: WeekTileProps) {
  const color = group.color ?? 'lav'

  return (
    <Link to={`/group/${group.id}/edit`} className="block">
      <Card size="sm">
        <div className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 shrink-0 items-center justify-center">
            <Sprout color={color} size={30} />
          </div>
          <div className="flex min-w-0 flex-col">
            <span className="truncate text-lg-md font-extrabold tracking-tight text-lg-ink">
              {group.name}
            </span>
            <span className="truncate text-lg-xs font-semibold text-lg-ink-sub">{caption}</span>
          </div>
        </div>
      </Card>
    </Link>
  )
}
