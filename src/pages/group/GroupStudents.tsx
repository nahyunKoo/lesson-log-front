import { AddLink } from '../../components/common/AddLink'
import { StateMessage } from '../../components/common/StateMessage'
import { StudentLink } from '../../components/student/StudentLink'
import type { Group } from '../../types/group'
import { formatGrade } from '../../utils/studentGrade'

interface GroupStudentsProps {
  group: Group
}

export function GroupStudents({ group }: GroupStudentsProps) {
  const { id, name, students } = group

  return (
    <>
      <div className="flex items-center justify-between pt-1.5 pr-2 pl-5">
        <h2 className="text-ui-body font-semibold">학생 {students.length}명</h2>
        <AddLink to={`/group/${id}/edit?step=students`} replace>
          학생 추가
        </AddLink>
      </div>
      {students.length === 0 && <StateMessage message="아직 학생이 없어요." />}
      <ul>
        {students.map((student) => (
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
