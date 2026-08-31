import { Link } from 'react-router-dom'
import type { Journal } from '../../types/journal'
import { formatDateWithWeekday } from '../../utils/formatJournal'

interface JournalCardProps {
  journal: Journal
}

function getDateLabel(journal: Journal): string {
  const date = new Date(journal.createdAt)
  if (Number.isNaN(date.getTime())) return journal.title.trim() || '날짜 없음'
  return formatDateWithWeekday(date)
}

function getSubtitle(journal: Journal): string {
  const groupName = journal.groupName.trim()
  if (groupName) return `${groupName} 수업일지`
  return journal.title.trim() || '제목 없음'
}

function JournalCard({ journal }: JournalCardProps) {
  return (
    <Link
      to={`/journal/${journal.id}`}
      className="flex items-center gap-3 rounded-card border border-divider bg-surface px-4 py-4"
    >
      <div className="min-w-0 flex-1">
        <h2 className="truncate text-headline font-semibold text-foreground">
          {getDateLabel(journal)}
        </h2>
        <p className="mt-1 truncate text-footnote text-foreground-secondary">
          {getSubtitle(journal)}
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

export default JournalCard
