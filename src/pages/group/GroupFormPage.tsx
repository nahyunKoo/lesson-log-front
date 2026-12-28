import { useLocation, useParams } from 'react-router-dom'

import { LinkButton } from '../../components/common/LinkButton'
import { StateMessage } from '../../components/common/StateMessage'
import { GroupListFallback } from '../../components/group/GroupListFallback'
import { AppScreen } from '../../components/layout/AppScreen'
import { GROUP_LIST, readBack } from '../../utils/backPath'
import { useGroupList } from '../useGroupList'
import { useMe } from '../useMe'
import { useStudentList } from '../useStudentList'
import { GroupForm } from './GroupForm'

export function GroupFormPage() {
  const { id } = useParams<{ id: string }>()
  const location = useLocation()
  const groupList = useGroupList()
  const studentList = useStudentList()
  const { me } = useMe()
  const { groups } = groupList
  const { students } = studentList
  const group = groups?.find((item) => item.id === id)
  const isMissing = groups !== undefined && id !== undefined && !group
  const backTo = group
    ? { path: `/group/${group.id}`, label: group.name }
    : readBack(location.state, GROUP_LIST)

  if (groups && students && me && !isMissing) {
    return (
      <GroupForm
        key={id ?? 'new'}
        group={group}
        groups={groups}
        myId={me.id}
        students={students}
        backTo={backTo}
      />
    )
  }

  const reload = () => {
    groupList.reload()
    studentList.reload()
  }

  return (
    <AppScreen title={id ? '반 수정' : '신규 반'} backTo={backTo}>
      {isMissing ? (
        <StateMessage message="반을 찾을 수 없어요.">
          <LinkButton to={GROUP_LIST.path}>반 목록으로</LinkButton>
        </StateMessage>
      ) : (
        <GroupListFallback
          isError={groupList.isError || studentList.isError}
          isEmpty={false}
          onRetry={reload}
        />
      )}
    </AppScreen>
  )
}
