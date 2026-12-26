import { Link } from 'react-router-dom'
import Sprout from '../flower/Sprout'
import type { Group } from '../../types/group'

interface WeekPillProps {
  group: Group
  /** "내일 15:00 · 월·수"처럼 한 줄로 붙는 캡션. */
  caption: string
}

// docs/bouquet-spec.md 8: 이번 주 — 2열 카드 그리드 대신 가로 스크롤 알약.
// radius 999, padding 10/14/10/10, gap 8, 새싹 24px, 이름+캡션은 한 줄.
function WeekPill({ group, caption }: WeekPillProps) {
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

export default WeekPill
