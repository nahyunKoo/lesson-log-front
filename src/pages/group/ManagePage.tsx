import { useSearchParams } from 'react-router-dom'

import { StepTabs } from '../../components/common/StepTabs'
import { NoticeToast } from '../NoticeToast'
import { StudentListTab } from '../student/StudentListTab'
import { TeacherListTab } from '../teacher/TeacherListTab'
import { TextbookListTab } from '../textbook/TextbookListTab'
import { GroupListTab } from './GroupListTab'

type Tab = 'groups' | 'students' | 'textbooks' | 'teachers'

const TABS: { value: Tab; label: string }[] = [
  { value: 'groups', label: '반' },
  { value: 'students', label: '학생' },
  { value: 'textbooks', label: '교재' },
  { value: 'teachers', label: '선생님' },
]

export function ManagePage() {
  const [searchParams, setSearchParams] = useSearchParams()
  const tab = TABS.find(({ value }) => value === searchParams.get('tab'))?.value ?? 'groups'

  return (
    <>
      <h1 className="sr-only">반 관리</h1>
      <StepTabs
        label="볼 목록"
        steps={TABS}
        value={tab}
        isOrdered={false}
        onChange={(next) => setSearchParams({ tab: next }, { replace: true })}
      />
      <div key={tab} className="min-h-0 flex-1 overflow-y-auto overscroll-contain pb-ui-bar">
        {tab === 'groups' && <GroupListTab />}
        {tab === 'students' && <StudentListTab />}
        {tab === 'textbooks' && <TextbookListTab />}
        {tab === 'teachers' && <TeacherListTab />}
      </div>
      <NoticeToast />
    </>
  )
}
