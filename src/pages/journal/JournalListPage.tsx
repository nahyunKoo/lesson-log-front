import { useState } from 'react'
import CircularAddButton from '../../components/common/CircularAddButton'
import EmptyState from '../../components/common/EmptyState'
import { DocumentIcon } from '../../components/common/NavIcons'
import JournalCard from '../../components/journal/JournalCard'
import { getJournals } from '../../storage/journalStorage'

function JournalListPage() {
  const [journals] = useState(() =>
    [...getJournals()].sort((a, b) => b.createdAt.localeCompare(a.createdAt)),
  )
  const hasJournals = journals.length > 0

  return (
    <div className="flex min-h-screen flex-col bg-background">
      <header className="bg-primary-wash px-4 pb-4 pt-6">
        <h1 className="flex items-center gap-2 text-title font-semibold text-heading">
          <DocumentIcon className="h-6 w-6" />
          업무일지
        </h1>
        <p className="mt-1 text-subhead text-foreground-secondary">최근 수업 기록</p>
      </header>

      <main className="flex flex-1 flex-col gap-3 px-4 pb-44 pt-4">
        {hasJournals ? (
          journals.map((journal) => <JournalCard key={journal.id} journal={journal} />)
        ) : (
          <EmptyState title="아직 작성된 일지가 없습니다" description="새로 작성해보세요" />
        )}
      </main>

      <CircularAddButton to="/write" ariaLabel="일지 추가" label="일지 추가" />
    </div>
  )
}

export default JournalListPage
