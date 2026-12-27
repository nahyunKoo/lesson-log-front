import { AddLink } from '../../components/common/AddLink'
import { GroupList } from '../../components/group/GroupList'
import { GroupListFallback } from '../../components/group/GroupListFallback'
import { TabScreen } from '../../components/layout/TabScreen'
import { useGroupList } from '../useGroupList'

export function GroupListPage() {
  const { groups, isError, reload } = useGroupList()

  return (
    <TabScreen>
      <header className="flex min-h-14 shrink-0 items-center px-5">
        <h1 className="text-ui-title font-bold">반</h1>
      </header>
      <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain">
        {groups?.length ? (
          <GroupList groups={groups} action={<AddLink to="/group/new">신규 반</AddLink>} />
        ) : (
          <GroupListFallback isError={isError} isEmpty={groups?.length === 0} onRetry={reload} />
        )}
      </div>
    </TabScreen>
  )
}
