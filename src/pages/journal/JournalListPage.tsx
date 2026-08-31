import { useState } from 'react'
import CircularAddButton from '../../components/common/CircularAddButton'
import { getJournals } from '../../storage/journalStorage'

function JournalListPage() {
  const [journals] = useState(() => getJournals())
  const hasJournals = journals.length > 0

  return (
    <div className="min-h-screen bg-background">
      <header className="bg-primary-wash px-4 pb-4 pt-6">
        <h1 className="text-title font-semibold text-foreground">업무일지</h1>
        {hasJournals && (
          <p className="mt-1 text-subhead text-foreground-secondary">최근 수업 기록</p>
        )}
      </header>

      <main className="px-4 pb-44 pt-4">
        <p className="text-body text-foreground-secondary">
          {hasJournals ? '준비 중입니다.' : '아직 작성된 일지가 없습니다.'}
        </p>
      </main>

      <CircularAddButton to="/write" ariaLabel="일지 추가" label="일지 추가" />
    </div>
  )
}

export default JournalListPage
