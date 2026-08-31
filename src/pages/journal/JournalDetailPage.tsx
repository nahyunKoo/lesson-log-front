import { useNavigate, useParams } from 'react-router-dom'

function JournalDetailPage() {
  const { journalId } = useParams<{ journalId: string }>()
  const navigate = useNavigate()

  return (
    <div className="min-h-screen bg-background">
      <div className="flex items-center px-2 py-3">
        <button
          type="button"
          onClick={() => navigate('/journal')}
          aria-label="뒤로가기"
          className="flex h-11 w-11 shrink-0 items-center justify-center text-foreground"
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

      <main className="px-4">
        <p className="text-body text-foreground-secondary">준비 중입니다. (id: {journalId})</p>
      </main>
    </div>
  )
}

export default JournalDetailPage
