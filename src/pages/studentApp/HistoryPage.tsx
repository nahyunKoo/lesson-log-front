import { useQuery } from '@tanstack/react-query'

import { fetchStudentHistory } from '../../api/studentApp'
import { CoinAmount } from '../../components/coin/CoinAmount'
import { StateMessage } from '../../components/common/StateMessage'
import { SceneScreen } from '../../components/layout/SceneScreen'
import { HistoryRow } from '../../components/studentApp/HistoryRow'
import { STUDENT_HOME } from '../../utils/backPath'
import { toHistoryItems } from '../../utils/studentHomework'
import { StudentFallback } from './StudentFallback'
import { STUDENT_APP_KEY } from './useStudentHome'

export function HistoryPage() {
  const query = useQuery({
    queryKey: [...STUDENT_APP_KEY, 'history'],
    queryFn: fetchStudentHistory,
  })
  const history = query.data
  const items = history && toHistoryItems(history)

  return (
    <SceneScreen
      title="지난 숙제"
      backTo={STUDENT_HOME}
      action={
        history && (
          <span className="pr-3">
            <CoinAmount size="large" amount={history.coins} />
          </span>
        )
      }
    >
      {!items && <StudentFallback errorMessage="지난 숙제를 불러오지 못했어요." query={query} />}
      {items?.length === 0 && <StateMessage message="지난 숙제가 없어요" />}
      <ul>
        {items?.map((item) => (
          <HistoryRow key={item.id} item={item} />
        ))}
      </ul>
    </SceneScreen>
  )
}
