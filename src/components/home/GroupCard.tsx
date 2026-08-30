import { Link } from 'react-router-dom'
import type { Group } from '../../types/group'

interface GroupCardProps {
  group: Group
}

function GroupCard({ group }: GroupCardProps) {
  return (
    <Link
      to={`/group/${group.id}`}
      className="flex items-center gap-3 rounded-card border border-divider bg-surface px-4 py-4"
    >
      <div className="min-w-0 flex-1">
        <div className="flex items-baseline justify-between gap-2">
          <h2 className="truncate text-headline font-semibold text-foreground">{group.name}</h2>
          <span className="shrink-0 text-subhead text-foreground-secondary">
            {group.students.length}명
          </span>
        </div>
        <p className="mt-1 truncate text-footnote text-foreground-secondary">
          {group.students.map((student) => student.name).join(', ')}
        </p>
      </div>
      <svg
        className="h-4 w-4 shrink-0 text-foreground-secondary"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M9 6l6 6-6 6" />
      </svg>
    </Link>
  )
}

export default GroupCard
