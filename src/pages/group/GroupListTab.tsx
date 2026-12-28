import { AddLink } from '../../components/common/AddLink'
import { GroupList } from '../../components/group/GroupList'
import { GroupListFallback } from '../../components/group/GroupListFallback'
import { useGroupList } from '../useGroupList'

export function GroupListTab() {
  const { groups, isError, reload } = useGroupList()

  return groups?.length ? (
    <GroupList groups={groups} action={<AddLink to="/group/new">신규 반</AddLink>} />
  ) : (
    <GroupListFallback isError={isError} isEmpty={groups?.length === 0} onRetry={reload} />
  )
}
