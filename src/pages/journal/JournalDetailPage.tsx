import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'

import { Screen } from '../../components/layout/Screen'
import { getJournal } from '../../storage/journalStorage'
import { JournalDetail } from './JournalDetail'

export function JournalDetailPage() {
  const { journalId } = useParams<{ journalId: string }>()
  const [journal] = useState(() => (journalId ? getJournal(journalId) : undefined))

  if (journal) return <JournalDetail journal={journal} />

  return (
    <Screen>
      <div className="flex min-h-screen flex-col items-center justify-center gap-3">
        <p className="text-lg-sm font-semibold text-lg-ink-faint">일지를 찾을 수 없어요</p>
        <Link to="/journal" className="text-lg-sm font-bold text-lg-action">
          일지 목록으로 돌아가기
        </Link>
      </div>
    </Screen>
  )
}
