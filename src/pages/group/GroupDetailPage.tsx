import { useParams } from 'react-router-dom'

import { LinkButton } from '../../components/common/LinkButton'
import { StateMessage } from '../../components/common/StateMessage'
import { GroupListFallback } from '../../components/group/GroupListFallback'
import { AppScreen } from '../../components/layout/AppScreen'
import { GROUP_LIST } from '../../utils/backPath'
import { useGroupList } from '../useGroupList'
import { GroupDetail } from './GroupDetail'

export function GroupDetailPage() {
  const { id } = useParams<{ id: string }>()
  const { groups, isError, reload } = useGroupList()
  const group = groups?.find((item) => item.id === id)

  if (group) return <GroupDetail group={group} />

  return (
    <AppScreen title="반" backTo={GROUP_LIST}>
      {groups ? (
        <StateMessage message="반을 찾을 수 없어요.">
          <LinkButton to={GROUP_LIST.path}>반 목록으로</LinkButton>
        </StateMessage>
      ) : (
        <GroupListFallback isError={isError} isEmpty={false} onRetry={reload} />
      )}
    </AppScreen>
  )
}
