import { Link } from 'react-router-dom'
import { cardClassName } from '../common/cardStyles'
import type { Journal } from '../../types/journal'
import {
  getJournalDisplayTitle,
  getJournalEyebrow,
  getJournalStudentNames,
} from '../../utils/journalDisplay'

interface JournalCardProps {
  journal: Journal
}

function JournalCard({ journal }: JournalCardProps) {
  const eyebrow = getJournalEyebrow(journal)
  const studentNames = getJournalStudentNames(journal)

  return (
    <Link to={`/journal/${journal.id}`} className={cardClassName(false)}>
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0 flex-1">
          {eyebrow && (
            <p className="truncate text-footnote font-semibold text-accent-text">{eyebrow}</p>
          )}
          <h2 className="mt-0.5 truncate text-journal-title font-bold text-text">
            {getJournalDisplayTitle(journal)}
          </h2>
          {studentNames && (
            <p className="mt-0.5 truncate text-callout text-text-muted">{studentNames}</p>
          )}
        </div>
        <svg
          className="mt-1 h-4 w-4 shrink-0 text-text-faint"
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
      </div>
    </Link>
  )
}

export default JournalCard
