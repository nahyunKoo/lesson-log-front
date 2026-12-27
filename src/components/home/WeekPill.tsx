import { Link } from 'react-router-dom'

import type { Group } from '../../types/group'
import { Sprout } from '../flower/Sprout'

interface WeekPillProps {
  group: Group
  caption: string
}

export function WeekPill({ group, caption }: WeekPillProps) {
  const color = group.color ?? 'lav'

  return (
    <Link
      to={`/group/${group.id}/edit`}
      className="lg-card flex items-center gap-2 rounded-full"
      style={{ padding: '10px 14px 10px 10px' }}
    >
      <span className="flex h-6 w-6 shrink-0 items-center justify-center">
        <Sprout color={color} size={24} />
      </span>
      <span className="flex items-baseline gap-1 whitespace-nowrap">
        <span className="text-[14px] font-extrabold tracking-tight text-lg-ink">{group.name}</span>
        <span className="text-[12px] font-semibold text-lg-ink-faint">{caption}</span>
      </span>
    </Link>
  )
}
