import { useQuery } from '@tanstack/react-query'
import { useLocation, useParams } from 'react-router-dom'

import { fetchJournal } from '../../api/journals'
import { LinkButton } from '../../components/common/LinkButton'
import { StateMessage } from '../../components/common/StateMessage'
import { AppScreen } from '../../components/layout/AppScreen'
import { getCalendar, readBack } from '../../utils/backPath'
import { JournalDetail } from './JournalDetail'

export function JournalDetailPage() {
  const { journalId = '' } = useParams<{ journalId: string }>()
  const location = useLocation()
  const query = useQuery({
    queryKey: ['journals', journalId],
    queryFn: () => fetchJournal(journalId),
    gcTime: 0,
    retry: false,
  })
  const backTo = readBack(location.state, getCalendar())

  if (query.data) return <JournalDetail journal={query.data} backTo={backTo} />

  return (
    <AppScreen title="일지" backTo={backTo}>
      {query.isError ? (
        <StateMessage message="일지를 찾을 수 없어요.">
          <LinkButton to="/journal">일지 달력으로</LinkButton>
        </StateMessage>
      ) : (
        <StateMessage message="불러오는 중" />
      )}
    </AppScreen>
  )
}
