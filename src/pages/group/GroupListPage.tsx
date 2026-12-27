import { useQuery } from '@tanstack/react-query'

import { fetchGroups } from '../../api/groups'
import { AddLink } from '../../components/common/AddLink'
import { GroupList } from '../../components/group/GroupList'
import { TabScreen } from '../../components/layout/TabScreen'

export function GroupListPage() {
  const query = useQuery({ queryKey: ['groups'], queryFn: fetchGroups, gcTime: 0 })

  return (
    <TabScreen>
      <header className="flex min-h-14 shrink-0 items-center justify-between pr-2 pl-5">
        <h1 className="text-ui-title font-bold">반</h1>
        <AddLink to="/group/new">신규 반</AddLink>
      </header>
      <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain">
        <GroupList
          groups={query.data}
          isError={query.isError}
          onRetry={() => void query.refetch()}
          getPath={({ id }) => `/group/${id}`}
        />
      </div>
    </TabScreen>
  )
}
