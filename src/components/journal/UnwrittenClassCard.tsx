import { Link } from 'react-router-dom'
import { cardClassName } from '../common/cardStyles'
import { statusChipClassName } from '../common/statusChipStyles'
import type { Group } from '../../types/group'
import { toDateParam } from '../../utils/weekRange'

interface UnwrittenClassCardProps {
  group: Group
  date: Date
  // today/past → "작성 전" + 일지 쓰기 button; future → "예정", no button.
  isPast: boolean
}

function UnwrittenClassCard({ group, date, isPast }: UnwrittenClassCardProps) {
  const timeLabel = group.schedule ? `${group.schedule.startTime} – ${group.schedule.endTime}` : ''
  const eyebrow = timeLabel ? `${group.name} · ${timeLabel}` : group.name
  const studentNames = group.students.map((student) => student.name).join(', ')

  return (
    <div className={cardClassName(false)}>
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0 flex-1">
          <p className="truncate text-footnote font-semibold text-accent-text">{eyebrow}</p>
          <h2 className="mt-0.5 truncate text-journal-title font-bold text-text">
            {group.name} 수업일지
          </h2>
          {studentNames && (
            <p className="mt-0.5 truncate text-callout text-text-muted">{studentNames}</p>
          )}
        </div>
        <span className={statusChipClassName(isPast ? 'warn' : 'neutral')}>
          {isPast ? '작성 전' : '예정'}
        </span>
      </div>

      {isPast && (
        <Link
          to={`/write/${group.id}?date=${toDateParam(date)}`}
          className="flex h-12 items-center justify-center gap-1.5 rounded-button bg-tint text-body font-semibold text-accent-text"
        >
          <svg
            className="h-4 w-4"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="M17 3a2.85 2.83 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5Z" />
          </svg>
          일지 쓰기
        </Link>
      )}
    </div>
  )
}

export default UnwrittenClassCard
