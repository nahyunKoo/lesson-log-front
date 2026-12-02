import { Link } from 'react-router-dom'
import type { Journal } from '../../types/journal'
import { getJournalDisplayTitle, getJournalStudentNames } from '../../utils/journalDisplay'
import { formatHistoryDateParts } from '../../utils/weekRange'

interface RecentJournalRowProps {
  journal: Journal
  isLast: boolean
}

function RecentJournalRow({ journal, isLast }: RecentJournalRowProps) {
  const date = new Date(journal.createdAt)
  const { date: dateLabel, weekday } = formatHistoryDateParts(date)
  const studentNames = getJournalStudentNames(journal)

  return (
    <Link
      to={`/journal/${journal.id}`}
      className={`flex min-h-16 items-center gap-3 ${isLast ? '' : 'border-b border-hairline'}`}
    >
      <div className="w-10 shrink-0 text-center text-footnote leading-tight text-text-muted">
        <div>{dateLabel}</div>
        <div>{weekday}</div>
      </div>
      <div className="min-w-0 flex-1">
        <p className="truncate text-subhead font-semibold text-text">
          {getJournalDisplayTitle(journal)}
        </p>
        {studentNames && <p className="truncate text-footnote text-text-muted">{studentNames}</p>}
      </div>
      <svg
        className="h-4 w-4 shrink-0 text-text-faint"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <path d="M9 6l6 6-6 6" />
      </svg>
    </Link>
  )
}

export default RecentJournalRow
