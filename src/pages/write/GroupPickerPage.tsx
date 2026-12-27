import { useQuery } from '@tanstack/react-query'
import { useLocation, useSearchParams } from 'react-router-dom'

import { fetchGroups } from '../../api/groups'
import { TextField } from '../../components/common/TextField'
import { GroupList } from '../../components/group/GroupList'
import { AppScreen } from '../../components/layout/AppScreen'
import { readBackPath } from '../../utils/backPath'
import { getWritePath } from '../../utils/lessonPath'
import { parseDateParam, toDateParam } from '../../utils/weekRange'

export function GroupPickerPage() {
  const location = useLocation()
  const [searchParams, setSearchParams] = useSearchParams()
  const classDate = toDateParam(parseDateParam(searchParams.get('date')) ?? new Date())
  const query = useQuery({ queryKey: ['groups'], queryFn: fetchGroups, gcTime: 0 })
  const backTo = readBackPath(location.state)

  const handleDateChange = (date: string) => {
    if (date) setSearchParams({ date }, { replace: true, state: location.state as unknown })
  }

  return (
    <AppScreen title="보강 추가" backTo={backTo}>
      <TextField
        label="날짜"
        type="date"
        value={classDate}
        onChange={(event) => handleDateChange(event.target.value)}
      />
      <h2 className="mt-6 mb-1 text-ui-section font-bold">반</h2>
      <div className="-mx-5">
        <GroupList
          groups={query.data}
          isError={query.isError}
          onRetry={() => void query.refetch()}
          getPath={({ id }) => getWritePath(id, classDate)}
          linkState={{ from: backTo }}
        />
      </div>
    </AppScreen>
  )
}
