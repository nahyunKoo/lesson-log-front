import { Link } from 'react-router-dom'
import Sprout from '../flower/Sprout'
import Card from '../layout/Card'
import type { Group } from '../../types/group'

interface WeekTileProps {
  group: Group
  dayLabel: string
  time: string
}

// design-spec.md 5-3 ②: 이번 주 카드 — 가로 배치(새싹 | 글자 두 줄), 항상
// 새싹, 카드 전체가 그룹 상세 링크.
function WeekTile({ group, dayLabel, time }: WeekTileProps) {
  const color = group.color ?? 'lav'

  return (
    <Link to={`/group/${group.id}`} className="block">
      <Card size="sm">
        <div className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 shrink-0 items-center justify-center">
            <Sprout color={color} size={30} />
          </div>
          <div className="flex min-w-0 flex-col">
            <span className="truncate text-lg-md font-extrabold tracking-tight text-lg-ink">
              {group.name}
            </span>
            <span className="text-lg-xs font-semibold text-lg-ink-sub">
              {dayLabel} {time}
            </span>
          </div>
        </div>
      </Card>
    </Link>
  )
}

export default WeekTile
