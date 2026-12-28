import { AddLink } from '../../components/common/AddLink'
import { ListFallback } from '../../components/common/ListFallback'
import { StateMessage } from '../../components/common/StateMessage'
import { StudentLink } from '../../components/student/StudentLink'
import type { Group } from '../../types/group'
import { formatGrade } from '../../utils/studentGrade'
import { ConnectionBanner } from '../connection/ConnectionBanner'
import { useStudentList } from '../useStudentList'

interface GroupStudentsProps {
  group: Group
}

export function GroupStudents({ group }: GroupStudentsProps) {
  const { students, isError, reload } = useStudentList()
  const { id, name } = group

  if (!students) {
    return (
      <ListFallback
        errorMessage="학생 목록을 불러오지 못했어요."
        isError={isError}
        onRetry={reload}
      />
    )
  }

  const members = group.students.flatMap(
    (member) => students.find((student) => student.id === member.id) ?? [],
  )
  const unconnected = members.filter(({ isConnected }) => !isConnected)

  return (
    <>
      {unconnected.length > 0 && (
        <ConnectionBanner
          message={`앱에 연결 안 한 학생 ${unconnected.length}명`}
          students={unconnected}
          isList
        />
      )}
      <div className="flex items-center justify-between pt-1.5 pr-2 pl-5">
        <h2 className="text-ui-body font-semibold">학생 {members.length}명</h2>
        <AddLink to={`/group/${id}/edit?step=students`} replace>
          학생 추가
        </AddLink>
      </div>
      {members.length === 0 && <StateMessage message="아직 학생이 없어요." />}
      <ul>
        {members.map((student) => (
          <li key={student.id}>
            <StudentLink
              student={student}
              note={student.textbooks.join(', ') || formatGrade(student)}
              backTo={{ path: `/group/${id}`, label: name }}
            />
          </li>
        ))}
      </ul>
    </>
  )
}
