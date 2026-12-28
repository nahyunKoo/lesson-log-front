import { useLocation, useParams } from 'react-router-dom'

import { LinkButton } from '../../components/common/LinkButton'
import { ListFallback } from '../../components/common/ListFallback'
import { StateMessage } from '../../components/common/StateMessage'
import { AppScreen } from '../../components/layout/AppScreen'
import { readBack, STUDENT_LIST } from '../../utils/backPath'
import { useGroupList } from '../useGroupList'
import { useStudentList } from '../useStudentList'
import { StudentDetail } from './StudentDetail'

export function StudentDetailPage() {
  const { id } = useParams<{ id: string }>()
  const location = useLocation()
  const groupList = useGroupList()
  const studentList = useStudentList()
  const { groups } = groupList
  const { students } = studentList
  const student = students?.find((item) => item.id === id)
  const backTo = readBack(location.state, STUDENT_LIST)

  if (groups && student) return <StudentDetail student={student} groups={groups} backTo={backTo} />

  return (
    <AppScreen title="학생" backTo={backTo}>
      {groups && students ? (
        <StateMessage message="학생을 찾을 수 없어요.">
          <LinkButton to={STUDENT_LIST.path}>학생 목록으로</LinkButton>
        </StateMessage>
      ) : (
        <ListFallback
          errorMessage="학생 정보를 불러오지 못했어요."
          isError={groupList.isError || studentList.isError}
          onRetry={() => {
            groupList.reload()
            studentList.reload()
          }}
        />
      )}
    </AppScreen>
  )
}
