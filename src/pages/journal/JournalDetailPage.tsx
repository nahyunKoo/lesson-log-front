import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { getJournal } from '../../storage/journalStorage'
import { formatDateWithWeekday } from '../../utils/formatJournal'

function getMetaLine(createdAt: string, groupName: string): string {
  const date = new Date(createdAt)
  const dateLabel = Number.isNaN(date.getTime()) ? null : formatDateWithWeekday(date)
  const trimmedGroupName = groupName.trim()

  return [dateLabel, trimmedGroupName].filter(Boolean).join(' · ')
}

function JournalDetailPage() {
  const { journalId } = useParams<{ journalId: string }>()
  const navigate = useNavigate()
  const [journal] = useState(() => (journalId ? getJournal(journalId) : undefined))

  if (!journal) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-3 bg-background px-4">
        <p className="text-body text-foreground-secondary">일지를 찾을 수 없습니다.</p>
        <Link to="/journal" className="text-body font-semibold text-primary">
          업무일지 목록으로 돌아가기
        </Link>
      </div>
    )
  }

  const metaLine = getMetaLine(journal.createdAt, journal.groupName)

  return (
    <div className="min-h-screen bg-background">
      <div className="flex items-center px-2 py-3">
        <button
          type="button"
          onClick={() => navigate('/journal')}
          aria-label="뒤로가기"
          className="flex h-11 w-11 shrink-0 items-center justify-center text-heading"
        >
          <svg
            className="h-5 w-5"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M15 6l-6 6 6 6" />
          </svg>
        </button>
      </div>

      <main className="flex flex-col gap-6 px-4 pb-10">
        <div>
          <h1 className="text-title font-semibold text-heading">
            {journal.title.trim() || '제목 없음'}
          </h1>
          {metaLine && (
            <p className="mt-1 text-subhead text-foreground-secondary">{metaLine}</p>
          )}
        </div>

        <div className="rounded-card border border-divider bg-surface px-4 py-4">
          <pre className="whitespace-pre-wrap break-words font-sans text-body text-heading">
            {journal.content.trim() || '내용이 없습니다.'}
          </pre>
        </div>
      </main>
    </div>
  )
}

export default JournalDetailPage
