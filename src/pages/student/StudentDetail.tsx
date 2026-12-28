import { useState } from 'react'

import { Button } from '../../components/common/Button'
import { StepTabs } from '../../components/common/StepTabs'
import { SceneScreen } from '../../components/layout/SceneScreen'
import { StudentInfo } from '../../components/student/StudentInfo'
import type { Group, StudentProfile } from '../../types/group'
import type { BackTarget } from '../../utils/backPath'
import { formatGrade } from '../../utils/studentGrade'
import { findStudentGroups, formatGroupNames } from '../../utils/studentList'
import { GiveCoins } from '../coin/GiveCoins'
import { StudentCoins } from '../coin/StudentCoins'
import { ConnectionBanner } from '../connection/ConnectionBanner'
import { ConnectionStatus } from '../connection/ConnectionStatus'
import { NoticeToast } from '../NoticeToast'
import { useNotice } from '../useNotice'
import { EditStudent } from './EditStudent'
import { StudentLessons } from './StudentLessons'

type Tab = 'lessons' | 'coins' | 'info'

const TABS: { value: Tab; label: string }[] = [
  { value: 'lessons', label: '수업 기록' },
  { value: 'coins', label: '코인' },
  { value: 'info', label: '정보' },
]

interface StudentDetailProps {
  student: StudentProfile
  groups: Group[]
  backTo: BackTarget
}

export function StudentDetail({ student, groups, backTo }: StudentDetailProps) {
  const [tab, setTab] = useState<Tab>('lessons')
  const [openDialog, setOpenDialog] = useState<'edit' | 'coins' | null>(null)
  const showNotice = useNotice()
  const studentGroups = findStudentGroups(groups, student.id)
  const closeDialog = () => setOpenDialog(null)

  return (
    <SceneScreen
      title={student.name}
      subtitle={`${formatGrade(student)}, ${student.number}`}
      backTo={backTo}
      place={studentGroups[0]?.place ?? 'meadow'}
      students={[student]}
      contentKey={tab}
      action={
        <Button variant="text" onClick={() => setOpenDialog('edit')}>
          수정
        </Button>
      }
      steps={
        <StepTabs label="학생 내용" steps={TABS} value={tab} isOrdered={false} onChange={setTab} />
      }
      footer={<Button onClick={() => setOpenDialog('coins')}>코인 주기</Button>}
    >
      {!student.isConnected && (
        <ConnectionBanner message="아직 앱에 연결 안 했어요" students={[student]} isList={false} />
      )}
      {tab === 'lessons' && <StudentLessons studentId={student.id} />}
      {tab === 'coins' && <StudentCoins student={student} />}
      {tab === 'info' && (
        <StudentInfo
          student={student}
          groupNames={formatGroupNames(groups, student.id)}
          connection={<ConnectionStatus student={student} />}
        />
      )}
      {openDialog === 'edit' && (
        <EditStudent
          student={student}
          groups={studentGroups}
          backTo={backTo}
          onSaved={() => {
            closeDialog()
            showNotice({ message: '저장했어요' })
          }}
          onClose={closeDialog}
        />
      )}
      {openDialog === 'coins' && <GiveCoins students={[student]} isForOne onClose={closeDialog} />}
      <NoticeToast />
    </SceneScreen>
  )
}
