import { useState } from 'react'

import { Button } from '../../components/common/Button'
import { StepTabs } from '../../components/common/StepTabs'
import { Toast } from '../../components/common/Toast'
import { useToast } from '../../components/common/useToast'
import { SceneScreen } from '../../components/layout/SceneScreen'
import { StudentInfo } from '../../components/student/StudentInfo'
import type { Group, Student } from '../../types/group'
import type { BackTarget } from '../../utils/backPath'
import { formatGrade } from '../../utils/studentGrade'
import { findStudentGroups, formatGroupNames } from '../../utils/studentList'
import { EditStudent } from './EditStudent'
import { StudentLessons } from './StudentLessons'

type Tab = 'lessons' | 'info'

const TABS: { value: Tab; label: string }[] = [
  { value: 'lessons', label: '수업 기록' },
  { value: 'info', label: '정보' },
]

interface StudentDetailProps {
  student: Student
  groups: Group[]
  backTo: BackTarget
}

export function StudentDetail({ student, groups, backTo }: StudentDetailProps) {
  const [tab, setTab] = useState<Tab>('lessons')
  const [isEditing, setIsEditing] = useState(false)
  const { message, showToast } = useToast()
  const studentGroups = findStudentGroups(groups, student.id)

  return (
    <SceneScreen
      title={student.name}
      subtitle={formatGrade(student)}
      backTo={backTo}
      place={studentGroups[0]?.place ?? 'meadow'}
      students={[student]}
      contentKey={tab}
      action={
        <Button variant="text" onClick={() => setIsEditing(true)}>
          수정
        </Button>
      }
      steps={
        <StepTabs label="학생 내용" steps={TABS} value={tab} isOrdered={false} onChange={setTab} />
      }
    >
      {tab === 'lessons' ? (
        <StudentLessons studentId={student.id} />
      ) : (
        <StudentInfo student={student} groupNames={formatGroupNames(groups, student.id)} />
      )}
      {isEditing && (
        <EditStudent
          student={student}
          groups={studentGroups}
          backTo={backTo}
          onSaved={() => {
            setIsEditing(false)
            showToast('저장했어요')
          }}
          onClose={() => setIsEditing(false)}
        />
      )}
      <Toast message={message} />
    </SceneScreen>
  )
}
